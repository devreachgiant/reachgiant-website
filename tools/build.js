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
const depthOf = f => f.replace(/\\/g, '/').split('/').length - 1;
const rel = (...p) => path.join(ROOT, ...p);
const read = f => fs.readFileSync(f, 'utf8');
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const warnings = [];
const warn = m => { warnings.push(m); console.warn('  ! ' + m); };

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = s => String(s).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

function readJsonDir(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().map(f => {
    try { return Object.assign({ _file: f, _slug: f.replace(/\.json$/, '') }, JSON.parse(read(path.join(dir, f)))); }
    catch (e) { warn(`${path.relative(ROOT, path.join(dir, f))} could not be read (${e.message}); skipped`); return null; }
  }).filter(Boolean);
}

/* ---------- topics (same rules as assets/js/blog.js) ---------- */
const TOPICS = [
  ['ai', 'AI', /\b(ai|chatgpt|llms?|gpt|gemini|perplexity|generative|aeo|geo|answer engine|machine learning|automation)\b/i],
  ['google-ads', 'Google Ads', /google ads|adwords|\bppc\b|pay[- ]per[- ]click|performance max|\bpmax\b|search ads|\bsem\b|youtube ads|quality score|cpc|bidding/i],
  ['meta-ads', 'Meta Ads', /\bmeta\b|facebook|instagram|social ads|tiktok|retarget|lookalike/i],
  ['web', 'Websites', /website|web design|web development|landing page|wordpress|shopify|webflow|squarespace|\bux\b|conversion rate|\bcro\b|page speed|core web vitals|mobile[- ]friendly/i],
  ['seo', 'SEO', /\bseo\b|search engine|google|sitemap|robots|canonical|index|crawl|keyword|backlink|link building|redirect|schema|rank|serp|meta (title|description)|local search|organic/i],
  ['strategy', 'Strategy', /./],
];
const topicOf = p => p.topic && TOPICS.some(t => t[0] === p.topic) ? p.topic : TOPICS.find(t => t[2].test(p.title))[0];
const topicName = k => TOPICS.find(t => t[0] === k)[1];

/* ---------- Markdown (shared with the admin panel's preview): assets/js/markdown.js ---------- */
const { markdown } = require('../assets/js/markdown.js');

/* ---------- dates ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : ''; };
const day = d => (/^\d{4}-\d{2}-\d{2}/.exec(d || '') || [''])[0];

/* =====================================================================
   1. BLOG
   ===================================================================== */
// authors with a photo on the site (assets/images/team/)
const TEAM = [
  { re: /^luke\b/i, img: 'luke.jpg', role: 'Founder & CEO' },
  { re: /^annie\b/i, img: 'annie.jpg', role: 'Sales' },
  { re: /^matthew\b/i, img: 'matthew.jpg', role: 'Client Relations' },
];
/* alt text and titles set on the admin's Pictures screen: content/settings/media.json */
const mediaMeta = () => { try { return JSON.parse(read(rel('content', 'settings', 'media.json'))); } catch (e) { return {}; } };
const upName = u => (/uploads\/([^"?#]+)$/.exec(String(u || '')) || [])[1] || '';

function buildBlog() {
  const MM = mediaMeta();
  let posts = readJsonDir(rel('content/blog')).filter(p => {
    if (!p.title) { warn(`content/blog/${p._file} has no title; skipped`); return false; }
    return p.published !== false;
  });
  posts.forEach(p => { p.slug = p._slug; p.date = day(p.date); p.hasPage = !!String(p.body || '').trim(); });

  // Order: the original posts keep their order from the old blog (many have no date);
  // new posts (no "order") go by date, newest first, ahead of them.
  const fresh = posts.filter(p => !p.order).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const old = posts.filter(p => p.order).sort((a, b) => a.order - b.order);
  posts = fresh.concat(old);

  const local = img => img && !/^(https?:)?\/\//.test(img) && !img.startsWith('/');
  const list = posts.map(p => {
    const o = { title: p.title, slug: p.slug, date: p.date || '', author: p.author || '', image: p.image || '' };
    if (p.excerpt) o.excerpt = p.excerpt;
    if (p.topic) o.topic = p.topic;
    o.url = p.hasPage ? 'blog-post/' + p.slug : (p.link || LIVE + '/blog-post/' + p.slug);
    return o;
  });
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
  posts.filter(p => p.hasPage).forEach(p => {
    const t = topicOf(p);
    const fixImg = u => local(u) ? '../' + u : u;
    let body = markdown(p.body).replace(/(<img src=")(?!(https?:)?\/\/|\/)([^"]+)"/g, '$1../$3"')
      // a link to another article: its page here if it has one, otherwise the article on the live blog
      .replace(/href="([a-z0-9-]+)"/g, (m, s) => pageSlugs.has(s) ? m : `href="${LIVE}/blog-post/${s}"`)
      // a link to a service page on reachgiant.com opens the service page on this site when it exists
      .replace(/href="https:\/\/www\.reachgiant\.com\/services\/([a-z0-9-]+)\/?"/g, (m, s) => fs.existsSync(rel('services', s + '.html')) ? `href="../services/${s}"` : m)
      .replace(/href="https:\/\/www\.reachgiant\.com\/services\/?"/g, 'href="../services"')
      // a picture with no alt text in the article takes the one from the Pictures screen
      .replace(/<img src="([^"]+)" alt=""/g, (m, src) => { const d = MM[upName(src)]; return d ? `<img src="${src}" alt="${esc(d.alt)}"${d.title ? ` title="${esc(d.title)}"` : ''}` : m; });
    const words = String(p.body).split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    const who = TEAM.find(m => m.re.test(p.author || ''));
    const av = who ? `<img src="../assets/images/team/${who.img}" alt="" width="48" height="48">` : '<svg viewBox="522 320 184 156" aria-hidden="true"><use href="#rmark"/></svg>';
    const sub = [who ? esc(who.role) : '', p.date ? `<time datetime="${p.date}">${nice(p.date)}</time>` : ''].filter(Boolean).join('<i aria-hidden="true"></i>');
    const byline = p.author || p.date ? `<div class="ba-by up" style="--d:520ms">${p.author ? `<span class="ba-mav">${av}</span>` : ''}<div>${p.author ? `<b>${esc(p.author)}</b>` : ''}<small>${sub}</small></div></div>` : '';
    const metaTitle = p.seo_title ? p.seo_title : p.title + ' | ReachGiant Blog';
    const desc = p.seo_description || p.excerpt || String(p.body).replace(/[#>*_`\[\]()!-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 155);
    const cover = p.image ? `<figure class="ba-cover"><img src="${esc(fixImg(p.image))}" alt="${esc(p.image_alt || (MM[upName(p.image)] || {}).alt || '')}" decoding="async" fetchpriority="high"></figure>`
      : '<div class="ba-cover ba-nocov" aria-hidden="true"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></div>';
    const authorHtml = p.author ? `<aside class="ba-author" aria-label="About the author"><span class="ba-av">${who ? `<img src="../assets/images/team/${who.img}" alt="${esc(p.author)}" loading="lazy">` : '<svg viewBox="522 320 184 156" aria-hidden="true"><use href="#rmark"/></svg>'}</span><div><small>Written by</small><b>${esc(p.author)}</b><p>${who ? esc(who.role) + ' at ReachGiant. ' : 'The ReachGiant team. '}<a href="../blog">More articles</a></p></div></aside>` : '';
    // three more articles: same topic first, then the newest
    const others = posts.filter(o => o !== p);
    const more = others.filter(o => topicOf(o) === t).slice(0, 3);
    others.forEach(o => { if (more.length < 3 && !more.includes(o)) more.push(o); });
    const href = o => o.hasPage ? o.slug : (o.link || LIVE + '/blog-post/' + o.slug);
    const moreHtml = `<section class="band light ba-more" aria-labelledby="ba-more-h">
<div class="wrap">
<div class="head"><h2 class="disp" id="ba-more-h">Keep reading</h2><a class="btn btn-line" href="../blog?topic=${t}">More on ${esc(topicName(t))}</a></div>
<ul class="bl-grid">
${more.map((o, i) => `<li class="bl-card" style="--i:${i}"><a href="${esc(href(o))}"><span class="bl-img">${o.image ? `<img src="${esc(fixImg(o.image))}" alt="" loading="lazy" decoding="async">` : '<span class="bl-noimg" aria-hidden="true"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></span>'}<span class="bl-tag">${esc(topicName(topicOf(o)))}</span></span><span class="bl-body"><b class="bl-title">${esc(o.title)}</b><span class="bl-meta">${[o.date ? nice(o.date) : '', o.author ? 'by ' + esc(o.author) : ''].filter(Boolean).join(' · ')}</span><span class="bl-go">Read the article<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></span></span></a></li>`).join('\n')}
</ul>
</div>
</section>`;
    const html = tpl
      .replace(/\{\{META_TITLE\}\}/g, esc(metaTitle))
      .replace(/\{\{TITLE\}\}/g, esc(p.title))
      .replace(/\{\{DESC\}\}/g, esc(desc))
      .replace(/\{\{OGIMAGE\}\}/g, esc(p.image ? fixImg(p.image) : '../assets/images/thumb.jpg'))
      .replace(/\{\{SLUG\}\}/g, p.slug)
      .replace(/\{\{TOPIC\}\}/g, t)
      .replace(/\{\{TOPICNAME\}\}/g, esc(topicName(t)))
      .replace('{{EXCERPT}}', p.excerpt ? `<p class="lead ba-lead up" style="--d:300ms">${esc(p.excerpt)}</p>` : '')
      .replace('{{BYLINE}}', byline)
      .replace(/\{\{MINS\}\}/g, mins)
      .replace('{{COVER}}', cover)
      .replace('{{AUTHOR}}', authorHtml)
      .replace('{{MORE}}', moreHtml)
      .replace('{{BODY}}', () => body);
    write(rel('blog-post', p.slug + '.html'), localizeLinks(html, 1).html);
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
  const block = `const SITE = {

  // Header menu (desktop) and the ☰ phone menu, in this order
  menu: [
${list(s.menu, '    ')}
  ],

  // Red button in the header (also the last item of the phone menu).
  // Calendly links open the booking popup instead of a new tab.
  cta: ${L(s.cta || { text: 'Book a free strategy call', href: 'https://calendly.com/reach-giant/discovery' })},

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
  const js = rel('assets/js/site-layout.js');
  const src = read(js);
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
    if (!p) { if (h !== before) { write(file, h); changed++; } return; }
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
  const { items, media } = await C.exportAll();
  // close the database connection so the build can finish
  await (await import(pathToFileURL(rel('netlify', 'lib', 'db.mjs')).href)).closeDb();
  if (!items.length) { console.log('Content: the admin database is empty, using the content/ folder'); return; }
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
  const meta = {}; media.forEach(m => { if (m.alt || m.title) meta[m.name] = { alt: m.alt || '', title: m.title || '' }; });
  const mf = rel('content', 'settings', 'media.json'), ms = JSON.stringify(meta, null, 2) + '\n';
  if (!fs.existsSync(mf) || read(mf) !== ms) { fs.mkdirSync(path.dirname(mf), { recursive: true }); write(mf, ms); }
  media.forEach(m => {
    const f = rel('assets', 'images', 'uploads', m.name), buf = Buffer.from(m.data, 'base64');
    if (!fs.existsSync(f) || fs.statSync(f).size !== buf.length) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, buf); }
  });
  // a picture deleted or renamed in the admin leaves the uploads folder too
  const upDir = rel('assets', 'images', 'uploads'), inDb = new Set(media.map(m => m.name));
  if (media.length && fs.existsSync(upDir)) fs.readdirSync(upDir).forEach(f => { if (!inDb.has(f) && fs.statSync(path.join(upDir, f)).isFile()) fs.unlinkSync(path.join(upDir, f)); });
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
const want = k => !ONLY.length || ONLY.includes(k);
(async () => {
  console.log('Building the site ...' + (ONLY.length ? ' (' + ONLY.join(', ') + ')' : ''));
  try { await pullFromDatabase(); } catch (e) { warn('Could not read the admin database (' + e.message + '); using the content/ folder'); }
  if (want('blog')) buildBlog();
  if (want('site')) buildSite();
  if (want('redirects')) buildRedirects();
  if (want('pages')) { buildPages(); buildPageIndex(); }
  console.log(warnings.length ? `Done, with ${warnings.length} warning(s) above.` : 'Done.');
})();
