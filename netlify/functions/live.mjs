/* The live website, straight from the database: what you publish in the admin panel shows on the
   website within about a minute, without building and deploying the whole site again.

   /api/live/site        the menu and footer
   /api/live/blog        the blog list (what assets/data/blog-posts.js holds)
   /api/live/page?p=/x   title, description and text changes of one page
   /api/live/redirects   the Redirects screen
   /api/live/media/<n>   a picture uploaded in the admin that the last build does not have yet
   /blog-post/<slug>     an article page, made from the published post (the same code as the build uses)

   Only published content (live_data) is ever sent, never drafts. Answers are cached for a short time
   (CDN 60 s) so a busy page costs a handful of runs a minute, not one per visitor. */
import fs from 'node:fs';
import path from 'node:path';
import * as C from '../lib/content.mjs';
import blog from '../../tools/lib/blog-render.js';
import links from '../../tools/local-links.js';

export const config = { path: ['/api/live/*', '/blog-post/*'] };

const SHORT = { 'Cache-Control': 'public, max-age=20', 'Netlify-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' };
const reply = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...SHORT, ...extra } });
const html = (s, status = 200) => new Response(s, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...(status === 200 ? SHORT : { 'Cache-Control': 'no-store' }) } });

/* where the project files (template, page list, static pages) are inside the function */
const roots = () => [process.env.SITE_ROOT, process.cwd(), process.env.LAMBDA_TASK_ROOT].filter(Boolean);
const rootWith = f => roots().find(r => fs.existsSync(path.join(r, f)));
const readFile = f => { const r = rootWith(f); return r ? fs.readFileSync(path.join(r, f), 'utf8') : null; };

/* a few seconds of memory, so a warm function does not ask the database for every request */
const memo = new Map();
async function cached(key, ms, fn) {
  const m = memo.get(key);
  if (m && Date.now() - m.t < ms) return m.v;
  const v = await fn();
  memo.set(key, { t: Date.now(), v });
  return v;
}
const livePosts = () => cached('posts', 15000, async () =>
  blog.orderPosts((await C.liveItems('blog')).map(i => ({ ...i.data, slug: i.slug }))));

/* the rewrites of netlify.toml (e.g. /our-work -> /work.html), so a page found by its address finds its file */
let rewrites = null;
function rewriteOf(p) {
  if (!rewrites) {
    rewrites = {};
    const toml = readFile('netlify.toml') || '';
    for (const m of toml.matchAll(/\[\[redirects\]\]([\s\S]*?)(?=\n\s*\[|$)/g)) {
      const g = k => (new RegExp('^\\s*' + k + '\\s*=\\s*"([^"]*)"', 'm').exec(m[1]) || [])[1];
      const st = (/^\s*status\s*=\s*(\d+)/m.exec(m[1]) || [])[1];
      if (st === '200' && g('from') && g('to') && !/[*:]/.test(g('from'))) rewrites[g('from').replace(/\/+$/, '') || '/'] = g('to');
    }
  }
  return rewrites[p.replace(/\/+$/, '') || '/'] || null;
}

export default async (req, context = {}) => {
  const url = new URL(req.url);
  // Netlify's look-up for a folder index can hand the function the address with /index.html or /index.htm on the end
  const p = url.pathname.replace(/\/index\.html?$/, '') || '/';
  if (req.method !== 'GET' && req.method !== 'HEAD') return reply({ error: 'Not found' }, 404);
  try {
    if (p.startsWith('/blog-post/')) return await article(p);
    // /assets/images/uploads/<name> reaches here through the rewrite in netlify.toml with its own address
    const up = /^\/assets\/images\/uploads\/([^/]+)$/.exec(p);
    const what = up ? 'media/' + up[1] : p.replace(/^\/api\/live\/?/, '').replace(/\/+$/, '');

    if (what === 'site') return reply({ site: await C.liveItem('settings', 'site') });

    /* alt text and titles from the Media screen, applied by every page (assets/js/site-layout.js) */
    if (what === 'alts') {
      const ia = await C.liveItem('settings', 'image-alts').catch(() => null);
      const site = {}; ((ia && ia.alts) || []).forEach(a => { if (a && a.src && a.alt) site[a.src] = a.alt; });
      return reply({ media: await cached('mediameta', 30000, () => C.liveMediaMeta()), site });
    }

    if (what === 'blog') {
      const posts = await livePosts();
      return reply({ posts: posts.length ? posts.map(blog.listEntry) : null });
    }

    if (what === 'redirects') return reply({ rules: ((await C.liveItem('settings', 'redirects')) || {}).rules || [] });

    if (what === 'page') {
      const addr = (url.searchParams.get('p') || '/').split(/[?#]/)[0];
      const stems = [];
      const add = a => { const s = a.replace(/\.html$/, '').replace(/^\/+|\/+$/g, '') || 'index'; if (!stems.includes(s)) stems.push(s); };
      add(addr);
      const rw = rewriteOf(addr); if (rw) add(rw);
      for (const s of stems) {
        const d = await C.liveItem('pages', s);
        if (d) return reply({ file: d.file || s + '.html', ...(d.hidden ? { hidden: true } : {}), title: d.title || '', description: d.description || '', changes: (d.changes || []).filter(c => c && c.find && c.replace != null && c.replace !== c.find).map(c => ({ find: c.find, replace: c.replace, was: c.was || '' })) });
      }
      return reply({});
    }

    if (what.startsWith('media/')) {
      const name = decodeURIComponent(what.slice(6));
      if (!/^[\w.\-]+$/.test(name)) return reply({ error: 'Not found' }, 404);
      if (name.startsWith('.')) return reply({ error: 'Not found' }, 404);
      const info = await C.mediaInfo(name);
      if (!info) return await fromDeploy(req, context, name);
      const SLICE = 3 * 1024 * 1024, total = Number(info.size) || 0;   // a function answer can't be larger than 6 MB
      const rg = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
      if (rg || total > SLICE) {
        let a = rg && rg[1] !== '' ? Number(rg[1]) : 0, z = rg && rg[2] !== '' ? Number(rg[2]) : total - 1;
        if (rg && rg[1] === '' && rg[2] !== '') { a = Math.max(0, total - Number(rg[2])); z = total - 1; }
        if (a >= total) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
        z = Math.min(z, total - 1, a + SLICE - 1);
        const buf = await C.mediaSlice(name, a, z - a + 1);
        return new Response(buf, { status: 206, headers: { 'Content-Type': info.mime || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${a + buf.length - 1}/${total}`, 'Cache-Control': 'public, max-age=300' } });
      }
      const m = await C.getMedia(name);
      return new Response(Buffer.from(m.data, 'base64'), { headers: { 'Accept-Ranges': 'bytes', 'Content-Type': m.mime || 'application/octet-stream', 'Cache-Control': 'public, max-age=300', 'Netlify-CDN-Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } });
    }
    return reply({ error: 'Not found' }, 404, { 'x-rg-path': p.slice(0, 200) });
  } catch (e) {
    console.error('live:', e && e.message);
    return reply({ error: 'Temporarily unavailable' }, 503, { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store' });
  }
};

/* /blog-post/<slug>: render the published post. If the database cannot be reached, send the page the last build made. */
async function article(p) {
  const slug = decodeURIComponent(p.replace(/^\/blog-post\//, '').replace(/\/+$/, '').replace(/\.html$/, ''));
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return notFound();
  let posts;
  try { posts = await livePosts(); }
  catch (e) { const s = readFile('blog-post/' + slug + '.html'); return s ? html(s) : reply({ error: 'Temporarily unavailable' }, 503, { 'Cache-Control': 'no-store' }); }
  if (!posts.length) { const s = readFile('blog-post/' + slug + '.html'); return s ? html(s) : notFound(); }   // nothing published in the database yet: the built pages
  const post = posts.find(x => x.slug === slug && x.hasPage);
  if (!post) return notFound();
  const tpl = readFile('tools/templates/blog-post.html');
  if (!tpl) { const s = readFile('blog-post/' + slug + '.html'); return s ? html(s) : reply({ error: 'Temporarily unavailable' }, 503); }
  // the pages of this website, so a link to one of them opens it here (read from the page list the build makes)
  let known = [];
  try { known = JSON.parse(readFile('content/page-index.json') || '[]').flatMap(x => [x.slug, x.path].filter(Boolean)); } catch (e) { known = []; }
  links.setPages(known);
  const ctx = {
    posts, tpl, localizeLinks: links.localizeLinks,
    pageSlugs: new Set(posts.filter(x => x.hasPage).map(x => x.slug)),
    MM: await cached('mediameta', 30000, () => C.liveMediaMeta()),
    exists: f => known.includes(f),
  };
  let page = blog.renderArticle(post, ctx);
  // Custom code from Menu & footer (same markers as tools/build.js, so site-layout.js does not add it twice)
  try {
    const code = ((await cached('sitecode', 30000, () => C.liveItem('settings', 'site'))) || {}).code || {};
    const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
    const hd = String(code.head || '').trim(), ft = String(code.footer || '').trim();
    page = page.replace(/<!-- rg-code:(head|foot):[a-z0-9]+ -->[\s\S]*?<!-- \/rg-code:\1 -->\r?\n?/g, '');
    if (hd) page = page.replace(/<head(\s[^>]*)?>/i, m => m + '\n<!-- rg-code:head:' + hash(hd) + ' -->\n' + hd + '\n<!-- /rg-code:head -->');
    if (ft) { const i = page.toLowerCase().lastIndexOf('</body>'); if (i >= 0) page = page.slice(0, i) + '<!-- rg-code:foot:' + hash(ft) + ' -->\n' + ft + '\n<!-- /rg-code:foot -->\n' + page.slice(i); }
  } catch (e) { /* the page still works without it */ }
  return html(page);
}

function notFound() {
  const s = readFile('404.html');
  return s ? html(s.replace('<head>', '<head><meta name="robots" content="noindex, nofollow">'), 404) : new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain' } });
}

/* A file the database doesn't have (uploaded before the admin moved to this database, or committed with the site):
   send the copy in this deploy. The deploy's own address serves its files directly; the marker header stops a loop. */
async function fromDeploy(req, context, name) {
  const gone = () => reply({ error: 'Not found' }, 404, { 'Cache-Control': 'no-store', 'Netlify-CDN-Cache-Control': 'no-store' });
  const id = context.deploy && context.deploy.id, site = context.site && context.site.name;
  if (!id || !site || req.headers.get('x-rg-from-deploy')) return gone();
  try {
    const h = { 'x-rg-from-deploy': '1' }; const rg = req.headers.get('range'); if (rg) h.range = rg;
    const r = await fetch(`https://${id}--${site}.netlify.app/assets/images/uploads/${encodeURIComponent(name)}`, { headers: h });
    if (!r.ok) return gone();
    const out = { 'Content-Type': r.headers.get('content-type') || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=300', 'Netlify-CDN-Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800' };
    ['content-length', 'content-range', 'etag', 'last-modified'].forEach(k => { const v = r.headers.get(k); if (v) out[k] = v; });
    return new Response(req.method === 'HEAD' ? null : r.body, { status: r.status, headers: out });
  } catch (e) { return gone(); }
}
