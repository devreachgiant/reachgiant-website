/* ===== Live-site links -> this project's own pages =====
   Content copied from the old site links to https://www.reachgiant.com/... .
   localizeLinks(html, depth) rewrites those <a href> links so they open the matching page in this project,
   written relative to the page (depth = how many folders deep the page is: 0 for /contact, 1 for /blog-post/x).
   Only <a href> links change: canonical, share and structured-data addresses keep the live domain.
   Client login (giant.reachgiant.com) is a different host, so it is never touched. ===== */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
let lookup = null;   /* the Netlify function has no project files: it gives the list of pages instead (setPages) */
const exists = p => lookup ? lookup.has(p) : fs.existsSync(path.join(ROOT, p + '.html'));
const setPages = list => { lookup = list ? new Set(list) : null; };

/* Old-site addresses whose page has a different name here */
const ALIAS = {
  '': '',
  'home': '',
  'seo': 'services/seo',
  'google-ads': 'services/google-ads',
  'local-organic-seo': 'services/local-seo',
  'website-design-branding': 'services/web-design',
  'meta-ads': 'services/meta-ads',
  'testimonials': 'review',
  'reviews': 'review',
  'about': 'about-us',
  'work': 'our-work',
  'industry': 'industry',
  'journal': 'blog'
};

/* '/seo/?x#y' -> local page path without .html ('' = home), or null when nothing matches */
function mapPath(p) {
  const clean = decodeURI(p).replace(/[?#].*$/, '').replace(/\.html$/, '').replace(/^\/+|\/+$/g, '');
  if (clean in ALIAS) return ALIAS[clean];
  if (exists(clean)) return clean;
  const [dir, slug] = clean.split('/');
  if (slug && (dir === 'journal' || dir === 'blog-post')) return exists('blog-post/' + slug) ? 'blog-post/' + slug : 'blog';
  if (slug && dir === 'services' && exists('services/' + slug)) return 'services/' + slug;
  if (slug && exists(dir)) return dir;            /* e.g. a city we don't have yet -> its hub page */
  return null;
}

const LIVE_A = /(<a\b[^>]*?\bhref=")https?:\/\/(?:www\.)?reachgiant\.com(\/[^"]*)?("[^>]*>)/gi;

function localizeLinks(html, depth) {
  const up = '../'.repeat(depth || 0);
  const missed = [];
  const out = html.replace(LIVE_A, (all, a, p, b) => {
    const pathPart = p || '/';
    const target = mapPath(pathPart);
    if (target == null) { missed.push(pathPart); return all; }
    const hash = (pathPart.match(/#.*$/) || [''])[0];
    const href = (target === '' ? (up || './') : up + target) + hash;
    /* an internal link opens in the same tab */
    const tag = (a + href + b).replace(/\s+target="_blank"/i, '').replace(/\s+rel="noopener(?: noreferrer)?"/i, '');
    return tag;
  });
  return { html: out, missed };
}

module.exports = { localizeLinks, mapPath, setPages };
