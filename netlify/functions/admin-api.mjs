/* Admin panel data: /api/cms/*  (only for someone logged in at /rg-admin/login)

   GET    /api/cms/bootstrap           who is logged in, counts, unpublished changes (copies the content/ files into the database the first time)
   GET    /api/cms/items?c=blog        every item in a collection (blog, pages, settings)
   GET    /api/cms/item?c=blog&s=slug  one item
   PUT    /api/cms/item?c=blog&s=slug  save { data, oldSlug? }
   DELETE /api/cms/item?c=blog&s=slug  delete
   GET    /api/cms/media               uploaded pictures     POST { name, type, data(base64) }   DELETE ?name=
   GET    /api/cms/file?name=x.jpg     one uploaded picture (for previews before publishing)
   POST   /api/cms/publish             update the website (on your computer: runs tools/build.js; on Netlify: the build hook)
   GET    /api/cms/users               accounts              POST { action: add|password|active|role|delete, ... }
   POST   /api/cms/profile             change your own name, email, photo or password
   GET    /api/cms/forms               contact form messages  POST { action: status|delete, ids, status }
   GET    /api/cms/mcp                 MCP screen: address, access tokens, tools   POST { action: create|revoke, name | id }   (admins, logged in only)

   Besides the login cookie, a request may carry "Authorization: Bearer rgmcp_..." (an MCP access token, see netlify/functions/mcp.mjs).
   It then acts as the account that made the token, with that account's role. Tokens cannot reach accounts, profile, email settings or tokens.

   Roles (checked here on every request, read fresh from the database):
     admin   everything, including accounts, the menu and footer, and redirects
     editor  blog posts, all pages and pictures, publishing, and form entries
     author  blog posts and pictures only; saves wait for an admin or editor to publish, no deleting */
import { readSession, json, hashPassword, checkPassword, makeSession, cookie, HOURS } from '../lib/auth.mjs';
import { query, yes, dialect } from '../lib/db.mjs';
import { bearer, checkToken, createToken, listTokens, revokeToken, revealToken, moveTokens } from '../lib/tokens.mjs';
import { TOOLS, publicOrigin } from '../lib/mcp-tools.mjs';
import * as C from '../lib/content.mjs';
import { mailConfig, readSaved, saveSettings, seal, send, testMail } from '../lib/mail.mjs';

/* every kind of file the media library takes, by type -> file extension. No web pages or scripts. */
const MEDIA_TYPES = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif', 'image/x-icon': 'ico', 'image/vnd.microsoft.icon': 'ico', 'image/bmp': 'bmp', 'image/tiff': 'tiff', 'image/heic': 'heic',
  'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'video/ogg': 'ogv', 'video/x-m4v': 'm4v', 'video/mpeg': 'mpeg', 'video/x-msvideo': 'avi',
  'audio/mpeg': 'mp3', 'audio/mp3': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/x-m4a': 'm4a', 'audio/aac': 'aac', 'audio/webm': 'weba', 'audio/flac': 'flac',
  'application/pdf': 'pdf', 'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.ms-excel': 'xls', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.ms-powerpoint': 'ppt', 'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
  'application/vnd.oasis.opendocument.text': 'odt', 'application/vnd.oasis.opendocument.spreadsheet': 'ods', 'application/vnd.oasis.opendocument.presentation': 'odp',
  'application/rtf': 'rtf', 'text/plain': 'txt', 'text/csv': 'csv', 'application/json': 'json', 'application/zip': 'zip', 'application/x-zip-compressed': 'zip', 'application/epub+zip': 'epub',
  'font/woff2': 'woff2', 'font/woff': 'woff', 'font/ttf': 'ttf', 'font/otf': 'otf',
};
const EXT_TYPES = Object.fromEntries(Object.entries(MEDIA_TYPES).reverse().map(([t, e]) => [e, t]));
const MEDIA_MAX = 50 * 1024 * 1024;           // one file, after joining its parts
const PART_MAX = 4.5 * 1024 * 1024;           // one request, as base64 (Netlify takes 6 MB a request)
/* the file's real type: from what the browser said, or from its extension when the browser said nothing useful */
const mediaType = (type, name) => {
  type = String(type || '').toLowerCase();
  if (MEDIA_TYPES[type]) return type;
  const ext = String(name || '').toLowerCase().split('.').pop();
  return EXT_TYPES[ext] || '';
};
const ROLES = ['admin', 'editor', 'author'];
// 400, not 403: Netlify replaces a function's 403 answer with its own 'Not found', which would hide the reason
const deny = msg => json({ error: msg || 'Your account doesn’t have access to this. Ask an admin.', denied: true }, 400);
/* the role of the logged-in account; before the role column exists every account is an admin, as before */
async function roleOf(uid) {
  try { const [r] = await query('SELECT role, active FROM admin_users WHERE id = ?', [uid]); if (!r || !yes(r.active)) return null; return ROLES.includes(r.role) ? r.role : 'admin'; }
  catch (e) { const [r] = await query('SELECT active FROM admin_users WHERE id = ?', [uid]); return r && yes(r.active) ? 'admin' : null; }
}

export default async (req) => {
  let s;
  try {
    s = readSession(req);
    if (!s && bearer(req)) s = await checkToken(bearer(req)); // an MCP access token: acts as the account that made it
  } catch (e) { return json({ error: e.message }, 500); }
  if (!s) return json({ error: 'Please log in again.' }, 401);
  const u = new URL(req.url);
  const route = u.pathname.replace(/^\/api\/cms\/?/, '').replace(/\/+$/, '');
  const q = k => (u.searchParams.get(k) || '').trim();
  const viaToken = s.via === 'token';
  const by = (s.name || s.email) + (viaToken ? ' (MCP: ' + s.tokenName + ')' : '');
  try {
    const role = await roleOf(s.uid);
    if (!role) return json({ error: 'Please log in again.' }, 401);
    const isAdmin = role === 'admin', isAuthor = role === 'author';
    // accounts, passwords, email settings and tokens need a "full access" MCP token (and an admin account behind it)
    if (viaToken && s.scope !== 'full' && ['users', 'profile', 'mail-settings', 'mcp'].includes(route)) return deny('This token has content access only. Make a full-access token on the MCP screen to manage accounts, email settings and tokens.');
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
        me: { email: me.email, name: me.name, avatar: me.avatar || '', role }, database: dialect, imported,
        counts: { posts: blog.length, live: blog.filter(p => p.published !== false).length, drafts: blog.filter(p => p.published === false).length, withPage: blog.filter(p => String(p.body || '').trim()).length, pagesEdited: pages.filter(p => (p.changes || []).length).length },
        forms: isAuthor ? null : await newForms(),
        pending: await C.pending(), lastPublish: last, publishMode: publishMode(),
        recent: (await query('SELECT collection, slug, updated_at, updated_by FROM content_items WHERE updated_by <> ? ORDER BY updated_at DESC LIMIT 8', ['import'])),
      });
    }

    /* ---------- content ---------- */
    if (route === 'items' && req.method === 'GET') {
      const c = q('c'); if (!C.COLLECTIONS.includes(c)) return json({ error: 'Unknown collection' }, 400);
      let items = await C.list(c);
      // lite=1: the lists only need to know whether a post has its own article, not the whole text
      if (q('lite') === '1') items = items.map(x => ({ ...x, data: { ...x.data, body: String((x.data && x.data.body) || '').trim() ? '1' : '' } }));
      return json({ items });
    }
    if (route === 'item') {
      const c = q('c'), slug = q('s');
      if (!C.COLLECTIONS.includes(c) || !C.validSlug(c, slug)) return json({ error: 'Use lower-case letters, numbers and dashes for the address.' }, 400);
      if (req.method !== 'GET') {
        if (c === 'settings' && !isAdmin) return deny('Only admins can change the menu, footer and redirects.');
        if (c === 'pages' && isAuthor) return deny('Authors can work on blog posts only.');
        if (req.method === 'DELETE' && isAuthor) return deny('Authors can’t delete posts. Ask an admin or editor.');
      }
      if (req.method === 'GET') { const it = await C.get(c, slug); return it ? json(it) : json({ error: 'Not found' }, 404); }
      if (req.method === 'PUT') {
        const body = await req.json();
        if (!body || typeof body.data !== 'object') return json({ error: 'Nothing to save' }, 400);
        if (isAuthor) body.publish = false; // an author's changes wait for an admin or editor
        const data = clean(c, body.data);
        if (c === 'settings' && slug === 'redirects') { const err = checkRedirects(data.rules || []); if (err) return json({ error: err }, 400); }
        if (c === 'blog' && !data.title) return json({ error: 'Give the post a title.' }, 400);
        const before = await C.get(c, body.oldSlug && body.oldSlug !== slug ? body.oldSlug : slug);
        let moved = null; // [old address, new address]
        if (c === 'pages') {
          const stem = f => String(f || '').replace(/\.html$/, '');
          const fileStem = stem(data.file), dir = fileStem.includes('/') ? fileStem.replace(/\/[^/]*$/, '/') : '';
          if (data.path === fileStem) delete data.path;
          if (data.path) {
            if (['index', '404'].includes(fileStem)) return json({ error: 'The address of this page can’t be changed.' }, 400);
            if ((data.path.includes('/') ? data.path.replace(/\/[^/]*$/, '/') : '') !== dir) return json({ error: 'A page keeps its folder: only the last part of the address can change.' }, 400);
            const taken = await takenAddresses(req, c, slug);
            if (taken.has(data.path)) return json({ error: 'Another page already uses /' + data.path + '.' }, 409);
          }
          const was = before ? (before.data.path || stem(before.data.file)) : fileStem, now = data.path || fileStem;
          if (was !== now && !(before && before.state === 'draft')) moved = ['/' + was, '/' + now];
        }
        if (c === 'blog' && before && body.oldSlug && body.oldSlug !== slug && String(before.data.body || '').trim() && before.state !== 'draft')
          moved = ['/blog-post/' + body.oldSlug, '/blog-post/' + slug];
        if (body.oldSlug && body.oldSlug !== slug) {
          if (await C.get(c, slug)) return json({ error: 'Another post already uses that address.' }, 409);
          await C.remove(c, body.oldSlug);
        } else if (body.create && await C.get(c, slug)) return json({ error: 'Another post already uses that address.' }, 409);
        await C.put(c, slug, data, by);
        let published = null;
        if (body.publish) {
          await C.markLive(c, slug);
          if (moved) await addRedirect(moved[0], moved[1], by);
          published = await publish(by, 'Saved ' + c + '/' + slug, scopeOf(c, slug) + (moved ? ',redirects' : ''));
        } else if (moved) await addRedirect(moved[0], moved[1], by, false);
        return json({ ok: true, item: await C.get(c, slug), published, moved, pending: await C.pending() });
      }
      if (req.method === 'DELETE') {
        if (c === 'settings') return json({ error: 'The menu and footer can’t be deleted.' }, 400);
        const it = await C.get(c, slug);
        await C.remove(c, slug);
        // a page copy or a post that was on the website: take it off right away
        const wasLive = it && it.state !== 'draft';
        const pub = wasLive ? await publish(by, 'Deleted ' + c + '/' + slug, scopeOf(c, slug)) : null;
        return json({ ok: true, published: pub, pending: await C.pending() });
      }
    }

    /* ---------- form entries ---------- */
    if (route === 'forms-count') {
      if (isAuthor) return json({ new: 0, latest: null });
      let latest = null;
      try { const [r] = await query("SELECT id, name, created_at FROM form_submissions ORDER BY created_at DESC LIMIT 1"); if (r) latest = { id: r.id, name: r.name, at: r.created_at }; } catch (e) {}
      return json({ ...(await newForms()), latest });
    }
    if (route === 'forms') {
      if (isAuthor) return deny('Form entries are for admins and editors.');
      if (req.method === 'GET') {
        const items = await query('SELECT id, created_at, form, name, email, company, budget, interests, message, page, status, mail_admin, mail_user FROM form_submissions ORDER BY created_at DESC LIMIT 2000');
        const mc = await mailConfig();
        return json({ items, mail: { ready: mc.ready, to: mc.to, source: mc.source } });
      }
      if (req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        const ids = [].concat(b.ids || []).map(String).filter(x => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 500);
        if (!ids.length) return json({ error: 'Pick a message first.' }, 400);
        const marks = ids.map(() => '?').join(', ');
        if (b.action === 'status') {
          const st = ['new', 'read', 'replied'].includes(b.status) ? b.status : 'read';
          await query(`UPDATE form_submissions SET status = ? WHERE id IN (${marks})`, [st, ...ids]);
          return json({ ok: true, forms: await newForms() });
        }
        if (b.action === 'delete') {
          await query(`DELETE FROM form_submissions WHERE id IN (${marks})`, ids);
          return json({ ok: true, forms: await newForms() });
        }
      }
      return json({ error: 'Unknown action' }, 400);
    }

    /* ---------- email settings (SMTP) for the form emails: admins only ---------- */
    if (route === 'mail-settings') {
      if (!isAdmin) return deny('Only admins can change the email settings.');
      if (req.method === 'GET') {
        const sv = await readSaved(), mc = await mailConfig();
        return json({ host: sv.host || '', port: +sv.port || 465, user: sv.user || '', passSet: !!sv.pass, fromName: sv.fromName || 'ReachGiant', fromEmail: sv.fromEmail || '',
          to: sv.to || mc.to.join(', '), confirm: sv.confirm !== false, ready: mc.ready, source: mc.source, updatedAt: sv._at || '', updatedBy: sv._by || '' });
      }
      const b = await req.json().catch(() => ({}));
      const EM = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[a-z]{2,}$/i;
      if (b.action === 'test') {
        const mc = await mailConfig();
        if (!mc.ready) return json({ error: 'Save the server, user name and password first.' }, 400);
        const to = String(b.to || s.email).trim();
        if (!EM.test(to)) return json({ error: 'Enter a valid email address for the test.' }, 400);
        const m = testMail(s.name);
        const r = await send(mc, { to, subject: m.subject, html: m.html, text: m.text, tag: 'test' });
        return r === 'sent' ? json({ ok: true, to }) : json({ error: 'The email could not be sent: ' + r.replace(/^failed: /, '') }, 400);
      }
      if (b.action === 'clear') { await query("DELETE FROM admin_settings WHERE key = 'smtp'"); return json({ ok: true }); }
      const old = await readSaved();
      const host = String(b.host || '').trim().toLowerCase(), port = +b.port || 465, user = String(b.user || '').trim();
      if (host && !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(host)) return json({ error: 'The server name looks wrong (for example smtp.gmail.com).' }, 400);
      if (![25, 465, 587, 2525].includes(port)) return json({ error: 'Use port 465 (SSL) or 587 (STARTTLS).' }, 400);
      const fromEmail = String(b.fromEmail || '').trim(); if (fromEmail && !EM.test(fromEmail)) return json({ error: 'The “From” email address looks wrong.' }, 400);
      const to = String(b.to || '').split(/[,;\s]+/).map(x => x.trim()).filter(Boolean);
      if (!to.length) return json({ error: 'Add at least one address that gets the new-message emails.' }, 400);
      const badTo = to.find(x => !EM.test(x)); if (badTo) return json({ error: badTo + ' is not a valid email address.' }, 400);
      const v = { host, port, user: user.slice(0, 200), fromName: String(b.fromName || 'ReachGiant').replace(/[\r\n<>"]/g, '').trim().slice(0, 80) || 'ReachGiant',
        fromEmail, to: to.slice(0, 10).join(', '), confirm: b.confirm !== false,
        pass: b.pass ? seal(String(b.pass).slice(0, 500)) : (host && user && old.pass && old.host === host && old.user === user ? old.pass : (b.keepPass ? old.pass || '' : '')) };
      await saveSettings(v, by);
      const mc = await mailConfig();
      return json({ ok: true, ready: mc.ready });
    }

    /* ---------- pictures ---------- */
    if (route === 'media') {
      if (req.method === 'GET') { await C.fillMediaMetaFromFile().catch(() => 0); return json({ items: await C.listMedia() }); }
      if (req.method === 'POST') {
        const b = await req.json();
        const type = mediaType(b.type, b.name), data = String(b.data || '').replace(/^data:[^,]+,/, '');
        if (!type) return json({ error: 'That kind of file can’t be uploaded. Pictures, videos, audio, PDFs, Office documents, text files, ZIPs and fonts can.' }, 400);
        if (data.length > PART_MAX) return json({ error: 'That part of the file is too large. Reload the admin and try again.' }, 413);
        const ext = MEDIA_TYPES[type];
        const base = String(b.name || 'file').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'file';
        const parts = Math.max(1, Math.min(20, Number(b.parts) || 1));
        if (parts > 1) {   // a big file, sent in parts: keep each part, join them when the last one arrives
          const id = String(b.upload || '').replace(/[^a-z0-9]/gi, '').slice(0, 24), i = Number(b.part);
          if (!id || !(i >= 0 && i < parts)) return json({ error: 'Upload part is missing its number.' }, 400);
          if (i === 0) await C.dropStaleParts().catch(() => 0);
          await C.putMediaPart(id, i, data, by);
          if (i < parts - 1) return json({ ok: true, part: i });
          let name = base + '.' + ext, n = 1;
          while (await C.getMedia(name)) name = `${base}-${++n}.${ext}`;
          const size = await C.joinMediaParts(id, parts, name, type, by);
          if (!size) return json({ error: 'Some parts of the file went missing. Please upload it again.' }, 400);
          if (size > MEDIA_MAX) { await C.removeMedia(name); return json({ error: 'That file is too large (50 MB at most).' }, 413); }
          return json({ ok: true, name, path: 'assets/images/uploads/' + name });
        }
        let name = base + '.' + ext, n = 1;
        while (await C.getMedia(name)) name = `${base}-${++n}.${ext}`;
        await C.putMedia(name, type, data, by);
        return json({ ok: true, name, path: 'assets/images/uploads/' + name });
      }
      if (req.method === 'DELETE') { if (isAuthor) return deny('Authors can’t delete pictures.'); await C.removeMedia(q('name')); return json({ ok: true }); }
      /* edit a picture's details: alt text, title, new file name, or a new picture under the same name */
      if (req.method === 'PUT') {
        if (isAuthor) return deny('Authors can’t change picture details.');
        const b = await req.json();
        const name = String(b.name || ''), m = await C.getMedia(name);
        if (!m) return json({ error: 'That picture no longer exists.' }, 404);
        let cur = name, changedFiles = false;
        if (b.data) {
          const type = mediaType(b.type, name), data = String(b.data).replace(/^data:[^,]+,/, '');
          if (type !== m.mime) return json({ error: 'The new file must be the same type (' + (MEDIA_TYPES[m.mime] || m.mime).toUpperCase() + ').' }, 400);
          if (data.length > PART_MAX) return json({ error: 'That file is too large to replace here (3 MB at most). Upload it as a new file instead.' }, 413);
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
      if (isAuthor) return deny('Authors can’t publish. An admin or editor puts your changes live.');
      const b = await req.json().catch(() => ({}));
      if (b && b.c) { // publish one item
        if (!C.COLLECTIONS.includes(b.c) || !(await C.get(b.c, b.s))) return json({ error: 'Not found' }, 404);
        await C.markLive(b.c, b.s);
        return json(await publish(by, 'Published ' + b.c + '/' + b.s, scopeOf(b.c, b.s)));
      }
      await C.markLive();
      return json(await publish(by));
    }

    /* ---------- MCP screen: address, access tokens, tools ---------- */
    if (route === 'mcp') {
      if (!isAdmin) return deny('Only admins can manage MCP access.');
      if (req.method === 'GET') {
        return json({ url: publicOrigin(req) + '/mcp', tokens: await listTokens(), me: s.email,
          tools: TOOLS.map(t => ({ name: t.name, description: t.description, write: !!t.write, scope: t.scope || 'content' })) });
      }
      const b = await req.json().catch(() => ({}));
      if (b.action === 'create') {
        const name = String(b.name || '').trim();
        if (!name) return json({ error: 'Give the token a name, for example the app that will use it.' }, 400);
        if ((await listTokens()).length >= 50) return json({ error: 'There are 50 tokens already. Revoke some you no longer use.' }, 400);
        const t = await createToken(s.email, name, by, b.scope === 'content' ? 'content' : 'full');
        return json({ ok: true, id: t.id, token: t.token, scope: b.scope === 'content' ? 'content' : 'full' });
      }
      if (b.action === 'revoke') { await revokeToken(b.id); return json({ ok: true }); }
      if (b.action === 'reveal') {   // the Copy button in the token list
        if (s.via === 'token') return deny('Tokens can’t be copied through MCP.');
        const t = await revealToken(b.id);
        return t ? json({ ok: true, token: t }) : json({ error: 'This token was made before tokens could be copied again. Create a new one and revoke this one.' }, 400);
      }
      return json({ error: 'Unknown action' }, 400);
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
      if (email !== me.email) await moveTokens(me.email, email); // its MCP tokens follow the new email
      // the login cookie carries the name and email, so give a fresh one
      return json({ ok: true, me: { name, email, avatar } }, 200, { 'Set-Cookie': cookie(req, makeSession({ id: me.id, email, name }), HOURS * 3600) });
    }

    if (route === 'users') {
      if (!isAdmin) return deny('Only admins can see and manage accounts.');
      if (req.method === 'GET') return json({ items: await query('SELECT email, name, active, avatar, role, created_at, last_login FROM admin_users ORDER BY email') });
      const b = await req.json();
      const email = String(b.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Give an email address.' }, 400);
      if (b.action === 'add' || b.action === 'password') {
        if (String(b.password || '').length < 10) return json({ error: 'Passwords need at least 10 characters.' }, 400);
        const h = hashPassword(b.password);
        if (b.action === 'add') {
          const [x] = await query('SELECT id FROM admin_users WHERE email = ?', [email]);
          if (x) return json({ error: 'That email already has an account.' }, 409);
          const newRole = ROLES.includes(b.role) ? b.role : 'editor';
          await query('INSERT INTO admin_users (email, name, password_hash, role) VALUES (?, ?, ?, ?)', [email, String(b.name || '').slice(0, 80), h, newRole]);
        } else await query('UPDATE admin_users SET password_hash = ? WHERE email = ?', [h, email]);
        return json({ ok: true });
      }
      if (b.action === 'role') {
        if (!ROLES.includes(b.role)) return json({ error: 'Choose Admin, Editor or Author.' }, 400);
        if (email === s.email) return json({ error: 'You can’t change your own role. Ask another admin.' }, 400);
        if (b.role !== 'admin') { const [t] = await query('SELECT role FROM admin_users WHERE email = ?', [email]); const left = await query("SELECT email FROM admin_users WHERE role = 'admin' AND email <> ?", [email]); if (t && t.role === 'admin' && !left.length) return json({ error: 'Keep at least one admin.' }, 400); }
        await query('UPDATE admin_users SET role = ? WHERE email = ?', [b.role, email]);
        return json({ ok: true });
      }
      if (b.action === 'delete') {
        if (email === s.email) return json({ error: 'You can’t delete your own account.' }, 400);
        const [t] = await query('SELECT role FROM admin_users WHERE email = ?', [email]);
        if (!t) return json({ error: 'That account no longer exists.' }, 404);
        if ((t.role || 'admin') === 'admin') { const left = await query("SELECT email FROM admin_users WHERE role = 'admin' AND email <> ?", [email]); if (!left.length) return json({ error: 'Keep at least one admin.' }, 400); }
        await query('DELETE FROM admin_users WHERE email = ?', [email]); // their login stops working on the next click
        await moveTokens(email, null);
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
/* a picture's address as kept in the alt-text list (same rule as tools/lib/image-alts.js): "assets/..." without domain, ../ or ?query */
const altSrc = s => {
  let v = String(s == null ? '' : s).trim().split(/[?#]/)[0];
  v = v.replace(/^https?:\/\/[^/]+/i, '').replace(/^(?:\.{1,2}\/)+/, '').replace(/^\/+/, '');
  try { v = decodeURIComponent(v); } catch (e) { /* keep it as written */ }
  return /^assets\/[A-Za-z0-9._~\/ +%()\-]+$/.test(v) && !/\.\./.test(v) ? v : '';
};
function clean(c, d) {
  const str = (v, max = 400) => String(v == null ? '' : v).slice(0, max);
  if (c === 'blog') return {
    title: str(d.title, 200).trim(), date: /^\d{4}-\d{2}-\d{2}$/.test(d.date || '') ? d.date : '', ...(d.order ? { order: +d.order } : {}),
    author: str(d.author, 80), image: str(d.image, 600), ...(d.image_alt ? { image_alt: str(d.image_alt, 200) } : {}), excerpt: str(d.excerpt, 400),
    topic: ['', 'ai', 'seo', 'google-ads', 'meta-ads', 'web', 'strategy'].includes(d.topic) ? d.topic : '',
    link: str(d.link, 600), published: d.published !== false, body: str(d.body, 200000),
    ...(d.published !== false && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?Z$/.test(d.publish_at || '') ? { publish_at: d.publish_at } : {}),
    ...(String(d.seo_title || '').trim() ? { seo_title: str(d.seo_title, 120).trim() } : {}),
    ...(String(d.seo_description || '').trim() ? { seo_description: str(d.seo_description, 300).trim() } : {}),
  };
  if (c === 'pages') return {
    name: str(d.name, 120), ...(d.order ? { order: +d.order } : {}), file: str(d.file, 200),
    ...(/^(?:[a-z0-9-]+\/)?[a-z0-9-]+\.html$/.test(d.copyOf || '') ? { copyOf: d.copyOf } : {}), title: str(d.title, 200), description: str(d.description, 400),
    ...(/^(?:[a-z0-9-]+\/)?[a-z0-9-]+$/.test(d.path || '') ? { path: d.path } : {}),
    ...(d.hidden ? { hidden: true } : {}), ...(d.hidden && d.removed ? { removed: true } : {}),   // draft / deleted: off the website ("Page not found")
    changes: (Array.isArray(d.changes) ? d.changes : []).filter(x => x && x.find && x.replace != null && x.find !== x.replace).slice(0, 1000)
      .map(x => ({ find: str(x.find, 4000), replace: str(x.replace, 4000), ...(x.was && x.was !== x.find ? { was: str(x.was, 4000) } : {}) })),
  };
  if (Array.isArray(d.rules)) return { rules: d.rules.map(r => ({ from: str(r.from, 300).trim(), to: str(r.to, 600).trim(), code: +r.code === 302 ? 302 : 301 })) }; // redirects
  if (Array.isArray(d.alts)) {   // alt text for pictures in the site's own files: "assets/..." addresses only, one text per picture
    const seen = new Set();
    return { alts: d.alts.map(a => ({ src: altSrc(a && a.src), alt: str(a && a.alt, 300).trim() })).filter(a => a.src && a.alt && !seen.has(a.src) && seen.add(a.src)).slice(0, 2000) };
  }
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
  // On Netlify a published change is shown by netlify/functions/live.mjs straight from the database, so no build is needed
  // (and none is paid for). Set RG_REBUILD_ON_PUBLISH=1 together with NETLIFY_BUILD_HOOK to also start a full deploy on Publish.
  return process.env.RG_REBUILD_ON_PUBLISH === '1' && process.env.NETLIFY_BUILD_HOOK ? 'netlify' : 'live';
}
/* which parts of the site a change needs rebuilt on your computer (on Netlify the whole site is built) */
function scopeOf(c, slug) {
  if (c === 'blog') return 'blog';
  if (c === 'pages') return 'pages';
  if (c === 'settings') return slug === 'redirects' ? 'redirects' : slug === 'site' ? 'site' : slug === 'image-alts' ? 'imagealts' : '';
  return '';
}
async function publish(by, what = '', only = '') {
  const mode = publishMode();
  if (mode === 'local') {
    const { execFile } = await import('node:child_process');
    const path = await import('node:path');
    const root = process.env.SITE_ROOT || process.cwd();
    const out = await new Promise(res => execFile(process.execPath, [path.join(root, 'tools', 'build.js')], { cwd: root, timeout: 60000, env: { ...process.env, BUILD_ONLY: only } }, (err, stdout, stderr) => res({ ok: !err, text: (stdout || '') + (stderr || '') + (err ? '\n' + err.message : '') })));
    const note = ((what ? what + ' · ' : '') + out.text.split('\n').filter(l => /Blog:|Pages:|Menu|!|Error/.test(l)).join(' · ')).slice(0, 480);
    await C.logPublish(by, out.ok, note);
    return { ok: out.ok, mode, message: out.ok ? 'The website is updated.' : 'The update failed. ' + note, log: out.text.slice(-3000), pending: await C.pending() };
  }
  if (mode === 'live') {
    await C.logPublish(by, true, (what ? what + ' · ' : '') + 'Published, live without a deploy');
    return { ok: true, mode, message: 'Published. The website shows it within about a minute, no deploy needed.', pending: await C.pending() };
  }
  const r = await fetch(process.env.NETLIFY_BUILD_HOOK + '?trigger_title=' + encodeURIComponent('Admin panel: published by ' + by), { method: 'POST' });
  await C.logPublish(by, r.ok, (what ? what + ' · ' : '') + (r.ok ? 'Netlify build started' : 'Build hook answered ' + r.status));
  return { ok: r.ok, mode, message: r.ok ? 'Publishing… the website updates in about a minute.' : 'Netlify didn’t accept the build (' + r.status + ').', pending: await C.pending() };
}

export const config = { path: '/api/cms/*' };

/* how many form messages nobody has opened yet (for the sidebar badge) */
async function newForms() {
  try { const [r] = await query("SELECT COUNT(*) AS n FROM form_submissions WHERE status = 'new'"); return { new: +(r && r.n) || 0 }; }
  catch (e) { return { new: 0 }; }
}

/* A post or page moved: send its old address to the new one (301), and keep the list tidy:
   older redirects that pointed to the old address now point straight to the new one,
   and a redirect away from the new address (the page moving back) is removed. */
async function addRedirect(from, to, by, live = true) {
  const it = await C.get('settings', 'redirects');
  const low = s => s.replace(/\/+$/, '').toLowerCase();
  let rules = ((it && it.data && it.data.rules) || []).map(r => ({ ...r }));
  rules.forEach(r => { if (low(r.to) === low(from)) r.to = to; });
  rules = rules.filter(r => low(r.from) !== low(r.to) && low(r.from) !== low(to) && low(r.from) !== low(from));
  rules.push({ from, to, code: 301 });
  await C.put('settings', 'redirects', { rules }, by);
  if (live) await C.markLive('settings', 'redirects');
}

/* the addresses pages already use (from the page list the build makes), without this page itself */
async function takenAddresses(req, c, slug) {
  const set = new Set();
  try {
    const r = await fetch(new URL('/content/page-index.json', req.url), { headers: { 'cache-control': 'no-cache' } });
    if (r.ok) (await r.json()).forEach(p => { if (p.slug !== slug) { set.add(p.slug); if (p.path) set.add(p.path); } });
  } catch (e) { /* the build checks again */ }
  (await C.list('pages')).forEach(p => { if (p.slug !== slug && p.data) { if (p.data.path) set.add(p.data.path); if (p.data.file) set.add(String(p.data.file).replace(/\.html$/, '')); } });
  return set;
}
