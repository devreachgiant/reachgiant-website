/* =====================================================================
   SITE BUILD: turns the admin panel's content into the website
   ---------------------------------------------------------------------
   The admin panel (/admin) saves plain JSON files in the content/ folder.
   This script reads them and updates the site:

     content/blog/*.json       -> assets/data/blog-posts.js  (the Blog page list)
                                  blog/<slug>.html            (one page per article that has text)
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

/* ---------- small Markdown converter (what the admin's text editor writes) ---------- */
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => { codes.push('<code>' + esc(c) + '</code>'); return '\u0000' + (codes.length - 1) + '\u0000'; });
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, (_, a, u) => `<img src="${u}" alt="${a}" loading="lazy">`)
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g, (_, t, u) => /^https?:/.test(u) && !u.startsWith(LIVE) ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : `<a href="${u}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*|__([^_]+)__/g, (_, a, b) => '<strong>' + (a || b) + '</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)|(^|\W)_([^_\s][^_]*)_(?!\w)/g, (_, p1, a, p2, b) => (p1 || p2 || '') + '<em>' + (a || b) + '</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/ {2}$/gm, '<br>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[i]);
}
function markdown(md) {
  const lines = String(md || '').replace(/\r\n?/g, '\n').split('\n');
  const out = []; let i = 0;
  const isBlockStart = l => /^(#{1,6}\s|>|```|\s*([-*+]|\d+[.)])\s|-{3,}\s*$|\*{3,}\s*$|<)/.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = /^```\s*(\w*)/.exec(l))) {
      const code = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++; out.push(`<pre><code${m[1] ? ` class="language-${m[1]}"` : ''}>${esc(code.join('\n'))}</code></pre>`); continue;
    }
    if ((m = /^(#{1,6})\s+(.*?)\s*#*$/.exec(l))) { const n = Math.max(2, m[1].length); out.push(`<h${n}>${inline(m[2])}</h${n}>`); i++; continue; }
    if (/^(-{3,}|\*{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^>/.test(l)) {
      const q = []; while (i < lines.length && /^>/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      out.push('<blockquote>' + markdown(q.join('\n')) + '</blockquote>'); continue;
    }
    if ((m = /^\s*([-*+]|\d+[.)])\s+/.exec(l))) {
      const ordered = /\d/.test(m[1]); const items = [];
      while (i < lines.length && /^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) {
        let item = lines[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, '');
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) item += ' ' + lines[i++].trim();
        items.push('<li>' + inline(item) + '</li>');
      }
      out.push((ordered ? '<ol>' : '<ul>') + items.join('') + (ordered ? '</ol>' : '</ul>')); continue;
    }
    if (/^</.test(l)) { // raw HTML (e.g. an embedded video) is kept as it is
      const h = []; while (i < lines.length && lines[i].trim()) h.push(lines[i++]);
      out.push(h.join('\n')); continue;
    }
    const p = [l]; i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) p.push(lines[i++]);
    const html = inline(p.join('\n'));
    out.push(/^<img [^>]*>$/.test(html) ? `<figure>${html}</figure>` : `<p>${html}</p>`);
  }
  return out.join('\n');
}

/* ---------- dates ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : ''; };
const day = d => (/^\d{4}-\d{2}-\d{2}/.exec(d || '') || [''])[0];

/* =====================================================================
   1. BLOG
   ===================================================================== */
function buildBlog() {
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
    o.url = p.hasPage ? 'blog/' + p.slug : (p.link || LIVE + '/blog-post/' + p.slug);
    return o;
  });
  const head = `/* ===== Blog articles: made by tools/build.js from content/blog/*.json =====
   Don't edit this file: add or change articles in the admin panel (/admin), or in content/blog/,
   then run  node tools/build.js  (Netlify runs it on every deploy). */
window.BLOG_POSTS = [
${list.map(o => '  ' + JSON.stringify(o)).join(',\n')}
];
`;
  write(rel('assets/data/blog-posts.js'), head);

  // Article pages
  const tpl = read(rel('tools/templates/blog-post.html'));
  const made = new Set();
  posts.filter(p => p.hasPage).forEach(p => {
    const t = topicOf(p);
    const fixImg = u => local(u) ? '../' + u : u;
    let body = markdown(p.body).replace(/(<img src=")(?!(https?:)?\/\/|\/)([^"]+)"/g, '$1../$3"');
    const words = String(p.body).split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    const meta = [p.author ? 'By <b>' + esc(p.author) + '</b>' : '', p.date ? `<time datetime="${p.date}">${nice(p.date)}</time>` : '', mins + ' min read'].filter(Boolean).join('<i aria-hidden="true"></i>');
    const desc = p.excerpt || String(p.body).replace(/[#>*_`\[\]()!-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 155);
    const cover = p.image ? `<figure class="ba-cover"><img src="${esc(fixImg(p.image))}" alt="${esc(p.image_alt || '')}" decoding="async"></figure>` : '';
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
      .replace(/\{\{TITLE\}\}/g, esc(p.title))
      .replace(/\{\{DESC\}\}/g, esc(desc))
      .replace(/\{\{OGIMAGE\}\}/g, esc(p.image ? fixImg(p.image) : '../assets/images/thumb.jpg'))
      .replace(/\{\{SLUG\}\}/g, p.slug)
      .replace(/\{\{TOPIC\}\}/g, t)
      .replace(/\{\{TOPICNAME\}\}/g, esc(topicName(t)))
      .replace('{{EXCERPT}}', p.excerpt ? `<p class="lead ba-lead up" style="--d:300ms">${esc(p.excerpt)}</p>` : '')
      .replace('{{META}}', meta)
      .replace('{{COVER}}', cover)
      .replace('{{MORE}}', moreHtml)
      .replace('{{BODY}}', () => body);
    write(rel('blog', p.slug + '.html'), html);
    made.add(p.slug + '.html');
  });
  // remove article pages whose post was deleted, unpublished or emptied
  if (fs.existsSync(rel('blog'))) fs.readdirSync(rel('blog')).forEach(f => {
    if (f.endsWith('.html') && !made.has(f) && read(rel('blog', f)).includes('Made by tools/build.js')) fs.unlinkSync(rel('blog', f));
  });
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
   3. PAGES: title, description and text changes
   ===================================================================== */
function buildPages() {
  const pages = readJsonDir(rel('content/pages'));
  let changed = 0;
  pages.forEach(p => {
    const file = rel(p.file || p._slug + '.html');
    if (!fs.existsSync(file)) { warn(`content/pages/${p._file}: ${p.file} not found`); return; }
    let h = read(file); const before = h;
    // The share-preview tags (og:/twitter:) are only rewritten when the title or description
    // is actually changed in the admin; until then each page keeps its own share text.
    const cur = (re) => { const m = re.exec(h); return m ? unesc(m[1]) : null; };
    if (p.title && cur(/<title>([^<]*)<\/title>/) !== p.title) {
      const t = esc(p.title);
      h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${t}</title>`)
        .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + t)
        .replace(/(<meta name="twitter:title" content=")[^"]*/, (_, a) => a + t);
    }
    if (p.description && cur(/<meta name="description" content="([^"]*)"/) !== p.description) {
      const d = esc(p.description);
      h = h.replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + d)
        .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + d)
        .replace(/(<meta name="twitter:description" content=")[^"]*/, (_, a) => a + d);
    }
    (p.changes || []).forEach(c => {
      if (!c || !c.find || c.replace == null) return;
      // try the text as typed, then as it is written in HTML (& as &amp;, ' as ’ and so on)
      const tries = [c.find, esc(c.find).replace(/&quot;/g, '"'), esc(c.find), c.find.replace(/'/g, '’'), esc(c.find).replace(/'/g, '’')];
      const hit = tries.find(f => h.includes(f));
      if (!hit) { if (!h.includes(esc(c.replace).replace(/&quot;/g, '"')) && !h.includes(c.replace)) warn(`${p.file}: text not found: "${c.find.slice(0, 60)}"`); return; }
      const rep = hit === c.find ? c.replace : esc(c.replace).replace(/&quot;/g, '"');
      h = h.split(hit).join(rep);
    });
    if (h !== before) { write(file, h); changed++; }
  });
  console.log(`Pages: ${pages.length} checked, ${changed} updated`);
}

console.log('Building the site from content/ ...');
buildBlog();
buildSite();
buildPages();
console.log(warnings.length ? `Done, with ${warnings.length} warning(s) above.` : 'Done.');
