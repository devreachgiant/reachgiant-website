/* =====================================================================
   SITE BUILD: turns the admin panel's content into the website
   ---------------------------------------------------------------------
   The admin panel (/rg-admin) saves plain JSON files in the content/ folder.
   This script reads them and updates the site:

     content/blog/*.json       -> assets/data/blog-posts.js  (the Blog page list)
                                  blog-post/<slug>.html            (one page per article that has text)
     content/settings/site.json -> the menu and footer in assets/js/site-layout.js
     content/pages/*.json      -> each page's browser title, search description
                                  and any text changes

   Netlify runs it on every deploy (see netlify.toml).
   On your computer, run it after editing:   node tools/build.js
   It needs nothing but Node.js; it does not install anything.
   ===================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LIVE = 'https://www.reachgiant.com';
const { localizeLinks } = require('./local-links');
const IMGALT = require('./lib/image-alts');
const { orderPosts, listEntry, renderArticle, topicOf, topicName, esc, nice, day, TEAM, upName } = require('./lib/blog-render');
const depthOf = f => f.replace(/\\/g, '/').split('/').length - 1;
const rel = (...p) => path.join(ROOT, ...p);
const read = f => fs.readFileSync(f, 'utf8');
// Only touches a file whose text really changed: a build then leaves unchanged pages alone (fast, and nothing else
// that watches the folder, like netlify dev or git, sees hundreds of "changed" files).
const write = (f, s) => {
  try { if (fs.readFileSync(f, 'utf8') === s) return; } catch (e) {}
  fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s);
};
const warnings = [];
const warn = m => { warnings.push(m); console.warn('  ! ' + m); };

const unesc = s => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function readJsonDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => {
    try { return Object.assign({ _file: f, _slug: f.replace(/\.json$/, '') }, JSON.parse(read(path.join(dir, f)))); }
    catch (e) { warn(`${path.relative(ROOT, path.join(dir, f))} could not be read (${e.message}); skipped`); return null; }
  }).filter(Boolean);
}

/* ---------- Markdown (shared with the admin panel's preview): assets/js/markdown.js ---------- */
const { markdown } = require('../assets/js/markdown.js');

/* =====================================================================
   1. BLOG
   ===================================================================== */
/* alt text and titles set on the admin's Pictures screen: content/settings/media.json */
const mediaMeta = () => { try { return JSON.parse(read(rel('content', 'settings', 'media.json'))); } catch (e) { return {}; } };

function buildBlog() {
  const MM = mediaMeta();
  let posts = readJsonDir(rel('content/blog')).filter(p => {
    if (!p.title) { warn(`content/blog/${p._file} has no title; skipped`); return false; }
    return p.published !== false;
  });
  posts.forEach(p => { p.slug = p._slug; });
  posts = orderPosts(posts);

  const local = img => img && !/^(https?:)?\/\//.test(img) && !img.startsWith('/');
  const list = posts.map(listEntry);
  const head = `/* ===== Blog articles: made by tools/build.js from content/blog/*.json =====
   Don't edit this file: add or change articles in the admin panel (/rg-admin), or in content/blog/,
   then run  node tools/build.js  (Netlify runs it on every deploy). */
window.BLOG_POSTS = [
${list.map(o => '  ' + JSON.stringify(o)).join(',\n')}
];
`;
  write(rel('assets/data/blog-posts.js'), head);

  // Article pages
  const tpl = read(rel('tools/templates/blog-post.html'));
  const made = new Set();
  const pageSlugs = new Set(posts.filter(p => p.hasPage).map(p => p.slug));
  const ctx = { posts, pageSlugs, tpl, MM, exists: f => fs.existsSync(rel(f + '.html')), localizeLinks };
  posts.filter(p => p.hasPage).forEach(p => {
    write(rel('blog-post', p.slug + '.html'), renderArticle(p, ctx));
    made.add(p.slug + '.html');
  });
  // remove article pages whose post was deleted, unpublished or emptied
  // (articles used to be written to blog/; anything the build made there is removed too)
  ['blog-post', 'blog'].forEach(d => { if (fs.existsSync(rel(d))) fs.readdirSync(rel(d)).forEach(f => {
    if (f.endsWith('.html') && (d === 'blog' || !made.has(f)) && read(rel(d, f)).includes('Made by tools/build.js')) fs.unlinkSync(rel(d, f));
  }); });
  console.log(`Blog: ${list.length} articles listed, ${made.size} with their own page`);
}

/* =====================================================================
   2. MENU AND FOOTER
   ===================================================================== */
function buildSite() {
  const f = rel('content/settings/site.json');
  if (!fs.existsSync(f)) return;
  let s; try { s = JSON.parse(read(f)); } catch (e) { warn('content/settings/site.json could not be read; menu left as it was'); return; }
  const q = v => JSON.stringify(String(v == null ? '' : v)).replace(/'/g, "\\'").replace(/^"|"$/g, "'").replace(/\\"/g, '"');
  const L = l => `[${q(l.text)}, ${q(l.href)}]`;
  const list = (a, ind) => (a || []).filter(l => l && l.text && l.href).map(l => ind + L(l) + ',').join('\n');
  const ft = s.footer || {};
  const js = rel('assets/js/site-layout.js');
  const src = read(js);
  // The mega menu panels are written in site-layout.js and are not part of the admin's saved menu settings:
  // carry them over, so publishing never deletes them.
  const mega = (/\n  \/\/ Mega menu panels[\s\S]*?\n  mega: \{[\s\S]*?\n  \},\r?\n/.exec(src) || [''])[0];
  const block = `const SITE = {

  // Header menu (desktop) and the ☰ phone menu, in this order
  menu: [
${list(s.menu, '    ')}
  ],

  // Red button in the header (also the last item of the phone menu).
  // Calendly links open the booking popup instead of a new tab.
  cta: ${L(s.cta || { text: 'Book a free strategy call', href: 'https://calendly.com/reach-giant/discovery' })},
${mega}

  // Custom code from Menu & footer > Custom code: head = meta tags / scripts for <head>, footer = scripts for the end of <body>
  code: { head: ${q((s.code || {}).head)}, footer: ${q((s.code || {}).footer)} },

  footer: {
    tagline:  ${q(ft.tagline)},
    email:    ${q(ft.email)},
    location: ${q(ft.location)},
    social: [
${(ft.social || []).filter(x => x && x.name && x.href).map(x => `      [${q(x.name)}, ${q(x.href)}],`).join('\n')}
    ],
    // Link columns: [column title, [[link text, address], ...]]
    columns: [
${(ft.columns || []).filter(c => c && c.title).map(c => `      [${q(c.title)}, [\n${list(c.links, '        ')}\n      ]],`).join('\n')}
    ],
    copyright: ${q(ft.copyright)},
    slogan:    ${q(ft.slogan)},
    // Small links in the bottom row, next to the copyright line
    legal: [
${list(ft.legal, '      ')}
    ],
  },
};`;
  const out = src.replace(/const SITE = \{[\s\S]*?\n\};/, () => block);
  if (out === src) { console.log('Menu and footer: no change'); return; }
  write(js, out); console.log('Menu and footer: updated');
}

/* =====================================================================
   2b. REDIRECTS (Redirects screen in the admin, content/settings/redirects.json)
   Netlify reads _redirects before the rules in netlify.toml; Apache (XAMPP) reads the block
   between the "admin redirects" lines in .htaccess. Both are rewritten on every build.
   ===================================================================== */
function buildRedirects() {
  let rules = [];
  const f = rel('content/settings/redirects.json');
  if (fs.existsSync(f)) { try { rules = (JSON.parse(read(f)).rules || []).filter(r => r && /^\/\S+$/.test(r.from) && /^(\/\S*|https?:\/\/\S+)$/.test(r.to)); } catch (e) { warn('content/settings/redirects.json could not be read'); } }
  const code = r => (+r.code === 302 ? 302 : 301);
  // Netlify: "!" makes the redirect apply even when a page exists at the old address
  const nf = rel('_redirects');
  const head = '# Made by tools/build.js from the Redirects screen of the admin panel. Changes here are overwritten.\n';
  const body = rules.map(r => `${r.from.replace(/\/+$/, '') || '/'}  ${r.to}  ${code(r)}!`).join('\n');
  if (rules.length) { const s = head + body + '\n'; if (!fs.existsSync(nf) || read(nf) !== s) write(nf, s); }
  else if (fs.existsSync(nf) && read(nf).startsWith('# Made by tools/build.js')) fs.unlinkSync(nf);
  // Apache: the folder the site is in comes from the address (%1), so it works in /new-reachgiant/ and at the root
  const ht = rel('.htaccess');
  if (fs.existsSync(ht)) {
    const re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const lines = rules.map(r => {
      const p = r.from.replace(/^\/+|\/+$/g, '');
      const to = /^https?:/.test(r.to) ? r.to.replace(/ /g, '%20') : '%1' + r.to.replace(/^\/+/, '').replace(/ /g, '%20');
      return `  RewriteCond %{REQUEST_URI} ^(.*/)${re(p)}/?$ [NC]\n  RewriteRule ^${re(p)}/?$ ${to} [R=${code(r)},L,NE,NC]`;
    });
    const block = '  # BEGIN admin redirects (made by tools/build.js from the admin panel; do not edit by hand)\n' + lines.join('\n') + (lines.length ? '\n' : '') + '  # END admin redirects\n';
    let h = read(ht);
    const old = /  # BEGIN admin redirects[\s\S]*?  # END admin redirects\n/;
    const out = old.test(h) ? h.replace(old, () => block) : h.replace(/(RewriteEngine On\r?\n)/, (m) => m + '\n' + block);
    if (out !== h) write(ht, out);
  }
  console.log(`Redirects: ${rules.length}`);
}

/* =====================================================================
   3. PAGES: title, description and text changes
   ===================================================================== */
/* Change a text only where it is a whole text of the page (between two tags), never inside a longer
   sentence, and in aria-label (what screen readers read for headings split into lines). */
/* Some main headings are written letter by letter for their animation:
   <span class="wd|w"><span class="ch" style="--c:0"><span>A</span></span>…</span> words, separated by spaces.
   The admin shows each run of such words (one colour or style) as one text, so a change to it
   rebuilds that run's letters here, numbering them on from where the run started. */
const LETTER = /<span class="ch" style="([^"]*)"><span>([^<]*)<\/span><\/span>/g;
const unent = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const ent = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function swapSplit(h, from, to) {
  let n = 0;
  const RUN = /(?:<span class="(?:wd|w)">(?:<span class="ch" style="[^"]*"><span>[^<]*<\/span><\/span>)+<\/span>[ \t\r\n]*)+/g;
  h = h.replace(/<(h[1-6])\b([^>]*)>([\s\S]*?)<\/\1>/g, (all, tag, attrs, inner) => {
    if (!/aria-label="/.test(attrs) || inner.indexOf('class="ch"') < 0) return all;
    const out = inner.replace(RUN, run => {
      const trail = /[ \t\r\n]*$/.exec(run)[0], body = run.slice(0, run.length - trail.length);
      const words = [...body.matchAll(/<span class="(wd|w)">((?:<span class="ch" style="[^"]*"><span>[^<]*<\/span><\/span>)+)<\/span>/g)];
      const text = words.map(w => [...w[2].matchAll(LETTER)].map(x => unent(x[2])).join('')).join(' ');
      if (text !== from) return run;
      const cls = words[0][1], style = words[0][2].match(/style="([^"]*)"/)[1];
      const key = /--(c|i):(\d+)/.exec(style), start = key ? +key[2] : 0;
      let k = 0;
      const made = to.trim().split(/\s+/).map(w => `<span class="${cls}">` + [...w].map(ch => `<span class="ch" style="${key ? style.replace(/--(c|i):\d+/, '--$1:' + (start + k++)) : style}"><span>${ent(ch)}</span></span>`).join('') + '</span>').join(' ');
      n++;
      return made + trail;
    });
    return out === inner ? all : '<' + tag + attrs + '>' + out + '</' + tag + '>';
  });
  return { h, n };
}

function swapText(h, from, to) {
  if (!from) return { h, n: 0 };
  const rx = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let n = 0;
  h = h.replace(new RegExp('(>[ \\t\\r\\n]*)' + rx + '(?=[ \\t\\r\\n]*<)', 'g'), (m, a) => { n++; return a + to; });
  if (!n) { const r = swapSplit(h, from, to); h = r.h; n = r.n; }
  if (n) h = h.replace(/(aria-label=")([^"]*)"/g, (m, a, v) => v.includes(from) ? a + v.split(from).join(to) + '"' : m);
  return { h, n };
}

let MOVED = {};
/* a page made a draft or deleted in the admin: a marker that assets/js/live-pages.js reads (it sends visitors to 404) */
function markHidden(h, on) {
  h = h.replace(/\s*<meta name="rg-hidden" content="1">/g, '');
  return on ? h.replace(/<head([^>]*)>/i, m => m + '<meta name="rg-hidden" content="1">') : h;
}
function buildPages() {
  const pages = readJsonDir(rel('content/pages'));
  // On your computer the build changes the page files in place. .data/applied.json remembers
  // what it changed, so a change removed in the admin is put back to the original wording.
  // (On Netlify every build starts from the untouched files, so there is nothing to undo.)
  const ledgerFile = rel('.data', 'applied.json');
  let ledger = {};
  try { ledger = JSON.parse(read(ledgerFile)); } catch (e) { ledger = {}; }
  const next = {};
  const META = [/<title>([^<]*)<\/title>/, /<meta name="description" content="([^"]*)"/, /<meta property="og:title" content="([^"]*)"/,
    /<meta name="twitter:title" content="([^"]*)"/, /<meta property="og:description" content="([^"]*)"/, /<meta name="twitter:description" content="([^"]*)"/];
  const setMeta = (h, i, v) => h.replace(META[i], m => m.replace(META[i].exec(m)[1], () => v));
  const forms = s => [s, esc(s).replace(/&quot;/g, '"'), esc(s), s.replace(/'/g, '’'), esc(s).replace(/'/g, '’'), esc(s).replace(/'/g, '&#39;'), esc(s).replace(/&quot;/g, '"').replace(/'/g, '&#39;')];
  const copies = pages.filter(p => p.copyOf);
  // pages given a new address in the admin (same folder): file -> new file
  MOVED = {};
  pages.forEach(p => { if (!p.copyOf && p.path && p.file && p.path + '.html' !== p.file && p.path.replace(/[^/]*$/, '') === p.file.replace(/[^/]*$/, '')) MOVED[p.file] = p.path + '.html'; });
  const movedTo = new Set(Object.values(MOVED));
  const byFile = new Map(pages.filter(p => !p.copyOf).map(p => [p.file || p._slug + '.html', p]));
  Object.keys(ledger).forEach(f => { if (!byFile.has(f) && !(ledger[f] && ledger[f].copy)) byFile.set(f, null); });
  let changed = 0;
  // a copy made with "Duplicate" that was deleted in the admin: remove its file
  Object.keys(ledger).forEach(f => {
    if (ledger[f] && ledger[f].copy && !copies.some(p => p.file === f) && !movedTo.has(f) && fs.existsSync(rel(f))) { fs.unlinkSync(rel(f)); changed++; console.log('  removed ' + f); }
  });
  byFile.forEach((p, fileName) => {
    const file = rel(fileName);
    if (!fs.existsSync(file)) { if (p) warn(`content/pages/${p._file}: ${fileName} not found`); return; }
    let h = read(file); const before = h;
    // 1. undo what the last build changed
    const old = ledger[fileName];
    if (old) {
      (old.texts || []).slice().reverse().forEach(t => { h = swapText(h, t.to, t.from).h; });
      (old.meta || []).forEach((v, i) => { if (v != null) h = setMeta(h, i, v); });
    }
    if (!p) { h = markHidden(h, false); if (h !== before) { write(file, h); changed++; } return; }
    // 2. apply the saved title, description and text changes
    const rec = { meta: META.map(re => { const m = re.exec(h); return m ? m[1] : null; }), texts: [] };
    const cur = i => rec.meta[i] == null ? null : unesc(rec.meta[i]);
    if (p.title && cur(0) !== p.title) { const t = esc(p.title); [0, 2, 3].forEach(i => { h = setMeta(h, i, t); }); }
    if (p.description && cur(1) !== p.description) { const d = esc(p.description); [1, 4, 5].forEach(i => { h = setMeta(h, i, d); }); }
    (p.changes || []).forEach(c => {
      if (!c || !c.find || c.replace == null || c.replace === c.find) return;
      // try the text as typed, then as it is written in HTML (& as &amp;, ' as ’ and so on)
      const tries = forms(c.find).concat(c.was ? forms(c.was) : []);
      const hit = tries.find(f => swapText(h, f, f).n > 0);
      if (!hit) { if (!h.includes(esc(c.replace).replace(/&quot;/g, '"')) && !h.includes(c.replace)) warn(`${fileName}: text not found: "${c.find.slice(0, 60)}"`); return; }
      const rep = hit === c.find || hit === c.was ? c.replace : esc(c.replace).replace(/&quot;/g, '"');
      h = swapText(h, hit, rep).h;
      rec.texts.push({ from: hit, to: rep });
    });
    if (rec.texts.length || rec.meta.some((v, i) => { const m = META[i].exec(h); return (m ? m[1] : null) !== v; })) next[fileName] = rec;
    h = markHidden(h, p.hidden);
    h = localizeLinks(h, depthOf(fileName)).html;
    if (h !== before) { write(file, h); changed++; }
    // the page's new address: the same page, with its own address in the canonical and share links
    const to = MOVED[fileName];
    if (to) {
      if (fs.existsSync(rel(to)) && !(ledger[to] && ledger[to].copy)) { warn(`${fileName}: ${to} already exists, the new address was not made`); delete MOVED[fileName]; return; }
      const oldA = fileName.replace(/\.html$/, ''), newA = to.replace(/\.html$/, '');
      const m = h.replace(/(<link rel="canonical" href="[^"]*?\/)([^"\/]*)(")/, (x, a, b, c) => b === oldA.split('/').pop() ? a + newA.split('/').pop() + c : x)
                 .replace(/(<meta property="og:url" content="[^"]*?\/)([^"\/]*)(")/, (x, a, b, c) => b === oldA.split('/').pop() ? a + newA.split('/').pop() + c : x);
      next[to] = { copy: true, from: fileName, moved: true };
      if (!fs.existsSync(rel(to)) || read(rel(to)) !== m) { write(rel(to), m); changed++; }
    }
  });
  // copies: start from the source page's original wording, then apply the copy's own changes
  copies.forEach(p => {
    const src = rel(p.copyOf);
    if (!p.file || !/\.html$/.test(p.file)) return warn(`page copy ${p._file}: no file name`);
    if (!fs.existsSync(src)) return warn(`page copy ${p.file}: ${p.copyOf} not found`);
    if (fs.existsSync(rel(p.file)) && !(ledger[p.file] && ledger[p.file].copy)) return warn(`page copy ${p.file}: a page with that name already exists, not overwritten`);
    let h = read(src);
    const s = next[p.copyOf];
    if (s) {
      (s.texts || []).slice().reverse().forEach(t => { h = swapText(h, t.to, t.from).h; });
      (s.meta || []).forEach((v, i) => { if (v != null) h = setMeta(h, i, v); });
    }
    if (p.title) { const t = esc(p.title); [0, 2, 3].forEach(i => { h = setMeta(h, i, t); }); }
    if (p.description) { const d = esc(p.description); [1, 4, 5].forEach(i => { h = setMeta(h, i, d); }); }
    (p.changes || []).forEach(c => {
      if (!c || !c.find || c.replace == null || c.replace === c.find) return;
      const hit = forms(c.find).concat(c.was ? forms(c.was) : []).find(f => swapText(h, f, f).n > 0);
      if (!hit) return;
      h = swapText(h, hit, hit === c.find || hit === c.was ? c.replace : esc(c.replace).replace(/&quot;/g, '"')).h;
    });
    h = markHidden(h, p.hidden);
    h = localizeLinks(h, depthOf(p.file)).html;
    next[p.file] = { copy: true, from: p.copyOf };
    if (!fs.existsSync(rel(p.file)) || read(rel(p.file)) !== h) { fs.mkdirSync(path.dirname(rel(p.file)), { recursive: true }); write(rel(p.file), h); changed++; }
  });
  if (Object.keys(next).length || fs.existsSync(ledgerFile)) {
    fs.mkdirSync(path.dirname(ledgerFile), { recursive: true });
    fs.writeFileSync(ledgerFile, JSON.stringify(next, null, 1));
  }
  console.log(`Pages: ${pages.length} checked, ${changed} updated`);
}

/* =====================================================================
   0. DATABASE -> content/ files (when the admin panel's database is there)
   On Netlify that is Netlify Database; on your computer .data/admin.sqlite.
   Without a database the content/ files are used as they are.
   ===================================================================== */
async function pullFromDatabase() {
  // on Netlify the database is Netlify Database (see netlify/lib/db.mjs)
  const pg = process.env.DATABASE_URL || (process.env.NETLIFY === 'true' && process.env.NETLIFY_DEV !== 'true');
  const local = rel('.data', 'admin.sqlite');
  if (!pg && !fs.existsSync(local)) { console.log('Content: from the content/ folder (no admin database)'); return; }
  if (!pg) process.env.ADMIN_DB_FILE = local;
  const { pathToFileURL } = require('url');
  const C = await import(pathToFileURL(rel('netlify', 'lib', 'content.mjs')).href);
  const { items, media } = await C.exportAll({ withData: false });
  // the database connection must be closed before the build can finish
  const closeDb = async () => (await import(pathToFileURL(rel('netlify', 'lib', 'db.mjs')).href)).closeDb();
  if (!items.length) { await closeDb(); console.log('Content: the admin database is empty, using the content/ folder'); return; }
  const fileFor = it => it.collection === 'blog' ? rel('content', 'blog', it.slug + '.json')
    : it.collection === 'pages' ? rel('content', 'pages', it.slug.replace(/\//g, '__') + '.json')
    : rel('content', 'settings', it.slug + '.json');
  const keep = new Set(items.map(fileFor));
  ['blog', 'pages'].forEach(d => {
    const dir = rel('content', d);
    if (fs.existsSync(dir)) fs.readdirSync(dir).forEach(f => { const full = path.join(dir, f); if (f.endsWith('.json') && !keep.has(full)) fs.unlinkSync(full); });
  });
  items.forEach(it => {
    const f = fileFor(it), s = JSON.stringify(it.data, null, 2) + '\n';
    if (!fs.existsSync(f) || read(f) !== s) write(f, s);
  });
  // picture details from the Pictures screen (alt text used where a post gives none)
  // text in the database wins; a picture with none there keeps what the committed file has (another database can be behind)
  const mf = rel('content', 'settings', 'media.json');
  let had = {}; try { had = JSON.parse(read(mf)); } catch (e) {}
  const meta = {}; media.forEach(m => { const h = had[m.name] || {}; const alt = m.alt || h.alt || '', title = m.title || h.title || ''; if (alt || title) meta[m.name] = { alt, title }; });
  const ms = JSON.stringify(meta, null, 2) + '\n';
  if (!fs.existsSync(mf) || read(mf) !== ms) { fs.mkdirSync(path.dirname(mf), { recursive: true }); write(mf, ms); }
  // pictures: only the ones missing from the uploads folder, or with another size, are read from the database
  let wrote = 0;
  for (const m of media) {
    const f = rel('assets', 'images', 'uploads', m.name);
    if (fs.existsSync(f) && Math.abs(fs.statSync(f).size - m.size) <= 2) continue;   // size is stored rounded (base64)
    const full = await C.getMedia(m.name); if (!full) continue;
    const buf = Buffer.from(full.data, 'base64');
    if (!fs.existsSync(f) || fs.statSync(f).size !== buf.length) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); wrote++; }
  }
  // a picture deleted or renamed in the admin leaves the uploads folder too
  const upDir = rel('assets', 'images', 'uploads'), inDb = new Set(media.map(m => m.name));
  // Only on this computer: on a Netlify build the database can be behind the committed files (another
  // database, not copied yet), and deleting would take committed pictures off the website (broken images).
  if (!process.env.NETLIFY && media.length && fs.existsSync(upDir)) fs.readdirSync(upDir).forEach(f => { if (!inDb.has(f) && fs.statSync(path.join(upDir, f)).isFile()) fs.unlinkSync(path.join(upDir, f)); });
  await closeDb();
  console.log(`Content: from the admin database (${items.length} items, ${media.length} pictures)`);
}

/* =====================================================================
   4. PAGE LIST for the admin panel (content/page-index.json)
   ===================================================================== */
function buildPageIndex() {
  const list = [];
  const add = (f, group) => {
    const h = read(rel(f));
    const t = (/<title>([^<]*)<\/title>/.exec(h) || [, ''])[1];
    list.push({ file: f, slug: f.replace(/\.html$/, ''), title: unesc(t), group, ...(MOVED[f] ? { path: MOVED[f].replace(/\.html$/, '') } : {}) });
  };
  const movedTo = new Set(Object.values(MOVED));
  fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && !f.startsWith('_') && !movedTo.has(f)).sort().forEach(f => add(f, /^case-detail-/.test(f) ? 'Case studies' : 'Main pages'));
  const GROUP = { services: 'Service pages', industries: 'Industry pages', locations: 'Location pages' };
  Object.keys(GROUP).forEach(d => {
    if (fs.existsSync(rel(d))) fs.readdirSync(rel(d)).filter(f => f.endsWith('.html') && !movedTo.has(d + '/' + f)).sort().forEach(f => add(d + '/' + f, GROUP[d]));
  });
  const s = JSON.stringify(list) + '\n';
  if (!fs.existsSync(rel('content', 'page-index.json')) || read(rel('content', 'page-index.json')) !== s) write(rel('content', 'page-index.json'), s);
  console.log(`Page list: ${list.length} pages`);
}

/* BUILD_ONLY=blog,site,redirects,pages (comma list) rebuilds only those parts; the admin sets it so a save
   rebuilds just what it changed. Without it everything is built. "pages" includes the page list. */
const ONLY = String(process.env.BUILD_ONLY || '').split(',').map(s => s.trim()).filter(Boolean);
/* =====================================================================
   2c. CUSTOM CODE (Menu & footer > Custom code)
   The header code is written into the <head> and the footer code before </body> of every HTML page, between
   "rg-code" comment lines, so tools that read the raw HTML (Search Console, verification tags, crawlers) see it.
   Runs after every build and is safe to repeat. site-layout.js adds the same code in the browser only when the
   page does not already hold this exact version (matching hash), e.g. after a publish that started no build.
   ===================================================================== */
function buildCustomCode() {
  let code = {};
  try { code = JSON.parse(read(rel('content/settings/site.json'))).code || {}; } catch (e) { return; }
  const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
  const head = String(code.head || '').trim(), foot = String(code.footer || '').trim();
  const block = (name, txt) => txt ? `<!-- rg-code:${name}:${hash(txt)} -->\n${txt}\n<!-- /rg-code:${name} -->` : '';
  const SKIP = new Set(['rg-admin', 'tools', 'mega-menu-versions', 'node_modules', 'netlify', 'content', 'assets']);
  const files = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
      if (e.name.startsWith('.')) return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(full); }
      else if (e.name.endsWith('.html') && !e.name.startsWith('_')) files.push(full);
    });
  })(ROOT);
  const strip = (h, name) => h.replace(new RegExp(`[ \\t]*<!-- rg-code:${name}:[a-z0-9]+ -->[\\s\\S]*?<!-- /rg-code:${name} -->[ \\t]*\\r?\\n?`, 'g'), '');
  let changed = 0;
  files.forEach(f => {
    const old = fs.readFileSync(f, 'utf8');
    if (!/<head[\s>]/i.test(old)) return;
    let h = strip(strip(old, 'head'), 'foot');
    const nl = h.includes('\r\n') ? '\r\n' : '\n';
    const hb = block('head', head), fb = block('foot', foot);
    if (hb) h = h.replace(/<head(\s[^>]*)?>/i, m => m + nl + hb.replace(/\n/g, nl));
    if (fb) { const i = h.toLowerCase().lastIndexOf('</body>'); if (i >= 0) h = h.slice(0, i) + fb.replace(/\n/g, nl) + nl + h.slice(i); }
    if (h !== old) { fs.writeFileSync(f, h); changed++; }
  });
  console.log(`Custom code: ${changed} page(s) updated of ${files.length}`);
}

/* =====================================================================
   2d. ALT TEXT FOR PICTURES IN THE SITE'S OWN FILES (content/settings/image-alts.json, set with the MCP tool update_image_alts)
   Written into the <img> tags of every page. Runs after every build and is safe to repeat: see tools/lib/image-alts.js.
   ===================================================================== */
function buildImageAlts() {
  const map = new Map();
  try { (JSON.parse(read(rel('content/settings/image-alts.json'))).alts || []).forEach(a => { const k = IMGALT.altSrc(a && a.src), v = String((a && a.alt) || '').trim(); if (k && v) map.set(k, v); }); } catch (e) { /* no list yet */ }
  const SKIP = new Set(['rg-admin', 'tools', 'mega-menu-versions', 'node_modules', 'netlify', 'content', 'assets']);
  const files = [];
  (function walk(dir) {
    fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
      if (e.name.startsWith('.')) return;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(full); }
      else if (e.name.endsWith('.html') && !e.name.startsWith('_')) files.push(full);
    });
  })(ROOT);
  let pages = 0, set = 0, back = 0;
  files.forEach(f => {
    const old = fs.readFileSync(f, 'utf8');
    if (!/<img\b/i.test(old)) return;
    const r = IMGALT.apply(old, map);
    if (r.html !== old) { fs.writeFileSync(f, r.html); pages++; set += r.set; back += r.reverted; }
  });
  console.log(`Picture alt text: ${map.size} in the list, ${set} picture(s) set and ${back} cleared on ${pages} page(s)`);
}

/* ---------------------------------------------------------------------------------------------------------------------
   2e. THE SITE'S OWN PICTURES AND VIDEOS (assets/data/site-media.json) for the admin's Media screen, next to the uploads.
   Uploads (assets/images/uploads/) and the admin's small previews are left out: those come from the database.
--------------------------------------------------------------------------------------------------------------------- */
function buildSiteMedia() {
  const MEDIA = /\.(jpe?g|png|webp|gif|svg|avif|ico|bmp|mp4|webm|mov|m4v|ogv|mp3|wav|m4a|ogg|pdf)$/i;
  const skip = /^assets\/images\/(uploads|admin-thumbs|cards)\//;
  const out = [];
  const walk = d => fs.readdirSync(rel(d), { withFileTypes: true }).forEach(e => {
    const p = d + '/' + e.name;
    if (e.isDirectory()) { if (!skip.test(p + '/')) walk(p); }
    else if (MEDIA.test(e.name) && !skip.test(p)) out.push({ path: p, size: fs.statSync(rel(p)).size });
  });
  if (fs.existsSync(rel('assets'))) walk('assets');
  out.sort((a, b) => a.path.localeCompare(b.path));
  const f = rel('assets', 'data', 'site-media.json'), txt = JSON.stringify({ files: out }, null, 1) + '\n';
  if (!fs.existsSync(f) || read(f) !== txt) { fs.mkdirSync(path.dirname(f), { recursive: true }); write(f, txt); }
}

const want = k => !ONLY.length || ONLY.includes(k);
(async () => {
  console.log('Building the site ...' + (ONLY.length ? ' (' + ONLY.join(', ') + ')' : ''));
  let t = Date.now();
  const lap = what => { const n = Date.now(); console.log(`  ${what}: ${n - t} ms`); t = n; };
  try { await pullFromDatabase(); } catch (e) { warn('Could not read the admin database (' + e.message + '); using the content/ folder'); }
  lap('database');
  if (want('blog')) { buildBlog(); lap('blog'); }
  if (want('site')) { buildSite(); lap('menu and footer'); }
  if (want('redirects')) { buildRedirects(); lap('redirects'); }
  if (want('pages')) { buildPages(); lap('pages'); buildPageIndex(); lap('page list'); }
  buildCustomCode(); lap('custom code');
  buildImageAlts(); lap('picture alt text');
  buildSiteMedia(); lap('site media list');
  console.log(warnings.length ? `Done, with ${warnings.length} warning(s) above.` : 'Done.');
})();
