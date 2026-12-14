/* Admin panel data: /api/cms/*  (only for someone logged in at /rg-admin/login)

   GET    /api/cms/bootstrap           who is logged in, counts, unpublished changes (copies the content/ files into the database the first time)
   GET    /api/cms/items?c=blog        every item in a collection (blog, pages, settings)
   GET    /api/cms/item?c=blog&s=slug  one item
   PUT    /api/cms/item?c=blog&s=slug  save { data, oldSlug? }
   DELETE /api/cms/item?c=blog&s=slug  delete
   GET    /api/cms/media               uploaded pictures     POST { name, type, data(base64) }   DELETE ?name=
   GET    /api/cms/file?name=x.jpg     one uploaded picture (for previews before publishing)
   POST   /api/cms/publish             update the website (on your computer: runs tools/build.js; on Netlify: the build hook)
   GET    /api/cms/users               accounts              POST { action: add|password|active, ... }
   POST   /api/cms/profile             change your own name, email, photo or password */
import { readSession, json, hashPassword, checkPassword, makeSession, cookie, HOURS } from '../lib/auth.mjs';
import { query, yes, dialect } from '../lib/db.mjs';
import * as C from '../lib/content.mjs';

const IMG = /^image\/(jpeg|png|webp|gif|svg\+xml|avif)$/;

export default async (req) => {
  let s;
  try { s = readSession(req); } catch (e) { return json({ error: e.message }, 500); }
  if (!s) return json({ error: 'Please log in again.' }, 401);
  const u = new URL(req.url);
  const route = u.pathname.replace(/^\/api\/cms\/?/, '').replace(/\/+$/, '');
  const q = k => (u.searchParams.get(k) || '').trim();
  const by = s.name || s.email;
  try {
    /* ---------- start ---------- */
    if (route === 'bootstrap') {
      const [me] = await query('SELECT id, email, name, active, avatar FROM admin_users WHERE id = ?', [s.uid]);
      if (!me || !yes(me.active)) return json({ error: 'Please log in again.' }, 401);
      const imported = await C.seedIfEmpty();
      const rows = await query('SELECT collection, data FROM content_items');
      const blog = rows.filter(r => r.collection === 'blog').map(r => JSON.parse(r.data));
      const pages = rows.filter(r => r.collection === 'pages').map(r => JSON.parse(r.data));
      const last = await C.lastPublish();
      return json({
        me: { email: me.email, name: me.name, avatar: me.avatar || '' }, database: dialect, imported,
        counts: { posts: blog.length, live: blog.filter(p => p.published !== false).length, drafts: blog.filter(p => p.published === false).length, withPage: blog.filter(p => String(p.body || '').trim()).length, pagesEdited: pages.filter(p => (p.changes || []).length).length },
        pending: await C.pending(), lastPublish: last, publishMode: publishMode(),
        recent: (await query('SELECT collection, slug, updated_at, updated_by FROM content_items WHERE updated_by <> ? ORDER BY updated_at DESC LIMIT 8', ['import'])),
      });
    }

    /* ---------- content ---------- */
    if (route === 'items' && req.method === 'GET') {
      const c = q('c'); if (!C.COLLECTIONS.includes(c)) return json({ error: 'Unknown collection' }, 400);
      return json({ items: await C.list(c) });
    }
    if (route === 'item') {
      const c = q('c'), slug = q('s');
      if (!C.COLLECTIONS.includes(c) || !C.validSlug(c, slug)) return json({ error: 'Use lower-case letters, numbers and dashes for the address.' }, 400);
      if (req.method === 'GET') { const it = await C.get(c, slug); return it ? json(it) : json({ error: 'Not found' }, 404); }
      if (req.method === 'PUT') {
        const body = await req.json();
        if (!body || typeof body.data !== 'object') return json({ error: 'Nothing to save' }, 400);
        const data = clean(c, body.data);
        if (c === 'settings' && slug === 'redirects') { const err = checkRedirects(data.rules || []); if (err) return json({ error: err }, 400); }
        if (c === 'blog' && !data.title) return json({ error: 'Give the post a title.' }, 400);
        if (body.oldSlug && body.oldSlug !== slug) {
          if (await C.get(c, slug)) return json({ error: 'Another post already uses that address.' }, 409);
          await C.remove(c, body.oldSlug);
        } else if (body.create && await C.get(c, slug)) return json({ error: 'Another post already uses that address.' }, 409);
        await C.put(c, slug, data, by);
        let published = null;
        if (body.publish) {
          await C.markLive(c, slug);
          published = await publish(by, 'Saved ' + c + '/' + slug);
        }
        return json({ ok: true, item: await C.get(c, slug), published, pending: await C.pending() });
      }
      if (req.method === 'DELETE') {
        if (c === 'settings') return json({ error: 'The menu and footer can’t be deleted.' }, 400);
        const it = await C.get(c, slug);
        await C.remove(c, slug);
        // a page copy or a post that was on the website: take it off right away
        const wasLive = it && it.state !== 'draft';
        const pub = wasLive ? await publish(by, 'Deleted ' + c + '/' + slug) : null;
        return json({ ok: true, published: pub, pending: await C.pending() });
      }
    }

    /* ---------- pictures ---------- */
    if (route === 'media') {
      if (req.method === 'GET') return json({ items: await C.listMedia() });
      if (req.method === 'POST') {
        const b = await req.json();
        const type = String(b.type || ''), data = String(b.data || '').replace(/^data:[^,]+,/, '');
        if (!IMG.test(type)) return json({ error: 'Only pictures can be uploaded (JPG, PNG, WebP, GIF, SVG, AVIF).' }, 400);
        if (data.length > 4.5 * 1024 * 1024) return json({ error: 'That picture is too large (3 MB at most).' }, 413);
        const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif' }[type];
        const base = String(b.name || 'picture').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'picture';
        let name = base + '.' + ext, n = 1;
        while (await C.getMedia(name)) name = `${base}-${++n}.${ext}`;
        await C.putMedia(name, type, data, by);
        return json({ ok: true, name, path: 'assets/images/uploads/' + name });
      }
      if (req.method === 'DELETE') { await C.removeMedia(q('name')); return json({ ok: true }); }
      /* edit a picture's details: alt text, title, new file name, or a new picture under the same name */
      if (req.method === 'PUT') {
        const b = await req.json();
        const name = String(b.name || ''), m = await C.getMedia(name);
        if (!m) return json({ error: 'That picture no longer exists.' }, 404);
        let cur = name, changedFiles = false;
        if (b.data) {
          const type = String(b.type || ''), data = String(b.data).replace(/^data:[^,]+,/, '');
          if (type !== m.mime) return json({ error: 'The new picture must be the same file type (' + m.mime.replace('image/', '').toUpperCase() + ').' }, 400);
          if (data.length > 4.5 * 1024 * 1024) return json({ error: 'That picture is too large (3 MB at most).' }, 413);
          await C.putMedia(name, type, data, by); changedFiles = true;
        }
        const ext = name.split('.').pop();
        const base = String(b.newName || '').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
        if (base && base + '.' + ext !== name) {
          const to = base + '.' + ext;
          if (await C.getMedia(to)) return json({ error: 'Another picture is already called ' + to + '.' }, 409);
          await C.renameMedia(name, to); cur = to; changedFiles = true;
        }
        await C.setMediaMeta(cur, String(b.alt || '').slice(0, 300), String(b.title || '').slice(0, 200));
        const published = await publish(by, 'Picture details: ' + cur);
        return json({ ok: true, name: cur, path: 'assets/images/uploads/' + cur, published });
      }
    }
    if (route === 'media-usage') return json({ items: await C.mediaUsage(q('name')) });
    if (route === 'file') {
      const m = await C.getMedia(q('name'));
      if (!m) return new Response('Not found', { status: 404 });
      return new Response(Buffer.from(m.data, 'base64'), { headers: { 'Content-Type': m.mime, 'Cache-Control': 'private, max-age=300' } });
    }

    /* ---------- publish ---------- */
    if (route === 'publish' && req.method === 'POST') {
      const b = await req.json().catch(() => ({}));
      if (b && b.c) { // publish one item
        if (!C.COLLECTIONS.includes(b.c) || !(await C.get(b.c, b.s))) return json({ error: 'Not found' }, 404);
        await C.markLive(b.c, b.s);
        return json(await publish(by, 'Published ' + b.c + '/' + b.s));
      }
      await C.markLive();
      return json(await publish(by));
    }

    /* ---------- accounts ---------- */
    /* ---------- your own account ---------- */
    if (route === 'profile' && req.method === 'POST') {
      const b = await req.json();
      const [me] = await query('SELECT id, email, name, password_hash, avatar FROM admin_users WHERE id = ?', [s.uid]);
      if (!me) return json({ error: 'Please log in again.' }, 401);
      const name = String(b.name == null ? me.name : b.name).trim().slice(0, 80);
      const email = String(b.email == null ? me.email : b.email).trim().toLowerCase();
      const avatar = b.avatar == null ? (me.avatar || '') : String(b.avatar);
      if (!name) return json({ error: 'Give your name.' }, 400);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Give a valid email address.' }, 400);
      if (avatar && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(avatar) || avatar.length > 400000)) return json({ error: 'That photo can’t be used. Try a smaller JPG or PNG.' }, 400);
      const newPw = String(b.newPassword || '');
      if ((email !== me.email || newPw) && !checkPassword(String(b.currentPassword || ''), me.password_hash))
        return json({ error: 'Type your current password to change your email or password.' }, 400);
      if (newPw && newPw.length < 10) return json({ error: 'The new password needs at least 10 characters.' }, 400);
      if (email !== me.email) { const [x] = await query('SELECT id FROM admin_users WHERE email = ?', [email]); if (x) return json({ error: 'That email already has an account.' }, 409); }
      await query('UPDATE admin_users SET name = ?, email = ?, avatar = ?' + (newPw ? ', password_hash = ?' : '') + ' WHERE id = ?',
        newPw ? [name, email, avatar, hashPassword(newPw), me.id] : [name, email, avatar, me.id]);
      // the login cookie carries the name and email, so give a fresh one
      return json({ ok: true, me: { name, email, avatar } }, 200, { 'Set-Cookie': cookie(req, makeSession({ id: me.id, email, name }), HOURS * 3600) });
    }

    if (route === 'users') {
      if (req.method === 'GET') return json({ items: await query('SELECT email, name, active, avatar, created_at, last_login FROM admin_users ORDER BY email') });
      const b = await req.json();
      const email = String(b.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Give an email address.' }, 400);
      if (b.action === 'add' || b.action === 'password') {
        if (String(b.password || '').length < 10) return json({ error: 'Passwords need at least 10 characters.' }, 400);
        const h = hashPassword(b.password);
        if (b.action === 'add') {
          const [x] = await query('SELECT id FROM admin_users WHERE email = ?', [email]);
          if (x) return json({ error: 'That email already has an account.' }, 409);
          await query('INSERT INTO admin_users (email, name, password_hash) VALUES (?, ?, ?)', [email, String(b.name || '').slice(0, 80), h]);
        } else await query('UPDATE admin_users SET password_hash = ? WHERE email = ?', [h, email]);
        return json({ ok: true });
      }
      if (b.action === 'active') {
        if (email === s.email && !b.active) return json({ error: 'You can’t block your own account.' }, 400);
        await query('UPDATE admin_users SET active = ? WHERE email = ?', [!!b.active, email]);
        return json({ ok: true });
      }
    }
    return json({ error: 'Not found' }, 404);
  } catch (e) {
    console.error('admin-api:', e);
    return json({ error: 'Something went wrong on the server: ' + e.message }, 500);
  }
};

/* keep only the fields each kind of content uses */
function clean(c, d) {
  const str = (v, max = 400) => String(v == null ? '' : v).slice(0, max);
  if (c === 'blog') return {
    title: str(d.title, 200).trim(), date: /^\d{4}-\d{2}-\d{2}$/.test(d.date || '') ? d.date : '', ...(d.order ? { order: +d.order } : {}),
    author: str(d.author, 80), image: str(d.image, 600), ...(d.image_alt ? { image_alt: str(d.image_alt, 200) } : {}), excerpt: str(d.excerpt, 400),
    topic: ['', 'ai', 'seo', 'google-ads', 'meta-ads', 'web', 'strategy'].includes(d.topic) ? d.topic : '',
    link: str(d.link, 600), published: d.published !== false, body: str(d.body, 200000),
  };
  if (c === 'pages') return {
    name: str(d.name, 120), ...(d.order ? { order: +d.order } : {}), file: str(d.file, 200),
    ...(/^(?:[a-z0-9-]+\/)?[a-z0-9-]+\.html$/.test(d.copyOf || '') ? { copyOf: d.copyOf } : {}), title: str(d.title, 200), description: str(d.description, 400),
    changes: (Array.isArray(d.changes) ? d.changes : []).filter(x => x && x.find && x.replace != null && x.find !== x.replace).slice(0, 1000)
      .map(x => ({ find: str(x.find, 4000), replace: str(x.replace, 4000), ...(x.was && x.was !== x.find ? { was: str(x.was, 4000) } : {}) })),
  };
  if (Array.isArray(d.rules)) return { rules: d.rules.map(r => ({ from: str(r.from, 300).trim(), to: str(r.to, 600).trim(), code: +r.code === 302 ? 302 : 301 })) }; // redirects
  return d; // settings: the editor sends the full shape
}

/* Redirects: old address -> new address. Returns an error message, or '' when they are fine. */
function checkRedirects(rules) {
  const seen = new Set();
  for (const [i, r] of rules.entries()) {
    const n = `Redirect ${i + 1}: `;
    if (!/^\/[^\s?#]*$/.test(r.from)) return n + 'the old address must start with / (for example /old-page) and have no spaces.';
    if (r.from === '/') return n + 'the home page can’t be redirected.';
    if (/^\/(admin|api|assets|\.netlify)(\/|$)/i.test(r.from)) return n + r.from + ' is used by the website itself and can’t be redirected.';
    if (!/^(\/[^\s]*|https?:\/\/[^\s]+)$/.test(r.to)) return n + 'the new address must start with / or https://.';
    const f = r.from.replace(/\/+$/, '').toLowerCase();
    if (f === r.to.replace(/\/+$/, '').toLowerCase()) return n + 'the old and new address are the same.';
    if (seen.has(f)) return n + r.from + ' is listed twice.';
    seen.add(f);
  }
  return '';
}

function publishMode() {
  if (process.env.NETLIFY_DEV === 'true' || !process.env.AWS_LAMBDA_FUNCTION_NAME) return 'local'; // netlify dev on your computer
  return process.env.NETLIFY_BUILD_HOOK ? 'netlify' : 'missing-hook';
}
async function publish(by, what = '') {
  const mode = publishMode();
  if (mode === 'local') {
    const { execFile } = await import('node:child_process');
    const path = await import('node:path');
    const root = process.env.SITE_ROOT || process.cwd();
    const out = await new Promise(res => execFile(process.execPath, [path.join(root, 'tools', 'build.js')], { cwd: root, timeout: 60000 }, (err, stdout, stderr) => res({ ok: !err, text: (stdout || '') + (stderr || '') + (err ? '\n' + err.message : '') })));
    const note = ((what ? what + ' · ' : '') + out.text.split('\n').filter(l => /Blog:|Pages:|Menu|!|Error/.test(l)).join(' · ')).slice(0, 480);
    await C.logPublish(by, out.ok, note);
    return { ok: out.ok, mode, message: out.ok ? 'The website is updated.' : 'The update failed. ' + note, log: out.text.slice(-3000), pending: await C.pending() };
  }
  if (mode === 'missing-hook') return { ok: false, mode, message: 'Publishing needs a Netlify build hook: add its address as NETLIFY_BUILD_HOOK in the Netlify environment variables.' };
  const r = await fetch(process.env.NETLIFY_BUILD_HOOK + '?trigger_title=' + encodeURIComponent('Admin panel: published by ' + by), { method: 'POST' });
  await C.logPublish(by, r.ok, (what ? what + ' · ' : '') + (r.ok ? 'Netlify build started' : 'Build hook answered ' + r.status));
  return { ok: r.ok, mode, message: r.ok ? 'Publishing… the website updates in about a minute.' : 'Netlify didn’t accept the build (' + r.status + ').', pending: await C.pending() };
}

export const config = { path: '/api/cms/*' };
