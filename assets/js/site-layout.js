/* =====================================================================
   SITE HEADER & FOOTER: one place for every page
   ---------------------------------------------------------------------
   To change the menu or footer, edit the lists in SITE below and save.
   Every page (Home, About, Work, Services, Reviews, Contact) picks up
   the change on its next load; nothing else needs editing.

   - Links to pages in this folder: write the page name without .html, e.g. 'work'
     (the home page is './'). Links like /about-us or #team work the same way.
   - Links to other websites: write the full address, starting https://.
   - The page you are on is highlighted automatically.
   ===================================================================== */
(() => {
const SITE = {

  // Header menu (desktop) and the ☰ phone menu, in this order
  menu: [
    ['Home', './'],
    ['Services', 'services'],
    ['Work', 'our-work'],
    ['About', 'about-us'],
    ['Meet us', 'contact'],
    ['Client login', 'https://giant.reachgiant.com'],
  ],

  // Red button in the header (also the last item of the phone menu).
  // Calendly links open the booking popup instead of a new tab.
  cta: ['Book a free strategy call', 'https://calendly.com/reach-giant/discovery'],

  footer: {
    tagline:  'Smart marketing for brands that want to stand out.',
    email:    'big@reachgiant.com',
    location: 'Based in California, United States',
    social: [
      ['YouTube', 'https://www.youtube.com/@ReachGiant'],
      ['LinkedIn', 'https://www.linkedin.com/company/reachgiant'],
      ['Facebook', 'https://www.facebook.com/Reachgiant'],
    ],
    // Link columns: [column title, [[link text, address], ...]]
    columns: [
      ['About us', [
        ['Our story', 'about-us'],
        ['Testimonials', 'review'],
        ['Location', 'locations'],
        ['Industry', 'industry'],
      ]],
      ['Our services', [
        ['SEO and AI search', 'services/seo'],
        ['Meta Ads', 'services/meta-ads'],
        ['Google Ads', 'services/google-ads-management'],
        ['Web development', 'services/web-development'],
      ]],
      ['Learn more', [
        ['Blog', 'blog'],
        ['Contact', 'contact'],
        ['Client login', 'https://giant.reachgiant.com'],
      ]],
    ],
    copyright: '© 2026 ReachGiant®. All rights reserved.',
    slogan:    'Human-Led. AI-Accelerated.',
    // Small links in the bottom row, next to the copyright line
    legal: [
      ['Privacy policy', 'privacy-policy'],
      ['Terms and conditions', 'terms-and-conditions'],
    ],
  },
};

/* ---------- Nothing below needs changing to edit links ---------- */

const ICONS = {
  YouTube:  '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
  LinkedIn: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
  Facebook: '<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>',
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.4" cy="6.6" r="1.25"/>',
  X: '<path d="M17.8 3h3.2l-7 8 8.2 10h-6.4l-5-6.2L5.1 21H1.9l7.5-8.6L1.5 3H8l4.5 5.7zm-1.1 16.2h1.8L7.4 4.7H5.5z"/>',
  TikTok: '<path d="M16.6 3c.4 2.4 1.9 4 4.4 4.2v3.2c-1.6 0-3.1-.5-4.4-1.3v6.1c0 3.6-2.6 6.3-6.1 6.3S4 18.8 4 15.4s2.8-6.1 6.4-6v3.3c-1.6-.2-3 1-3 2.7 0 1.5 1.3 2.8 2.9 2.8s3-1.2 3-3V3z"/>',
  Pinterest: '<path d="M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2.1 0-3l1.2-5.1s-.3-.6-.3-1.5c0-1.4.8-2.5 1.9-2.5.9 0 1.3.7 1.3 1.5 0 .9-.6 2.2-.9 3.5-.2 1 .5 1.9 1.6 1.9 1.9 0 3.3-2 3.3-4.9 0-2.6-1.8-4.4-4.5-4.4-3 0-4.8 2.3-4.8 4.6 0 .9.4 1.9.8 2.4.1.1.1.2.1.3l-.3 1.2c0 .2-.2.3-.4.2-1.4-.6-2.2-2.6-2.2-4.2 0-3.4 2.5-6.6 7.2-6.6 3.8 0 6.7 2.7 6.7 6.3 0 3.7-2.3 6.8-5.6 6.8-1.1 0-2.1-.6-2.5-1.3l-.7 2.6c-.2 1-.9 2.2-1.4 2.9A10 10 0 1 0 12 2z"/>',
  Threads: '<path d="M16.9 11.1c-.1 0-.2-.1-.3-.1-.2-3.3-2-5.1-5-5.2h-.1c-1.8 0-3.3.8-4.2 2.2l1.7 1.1c.7-1 1.7-1.2 2.5-1.2 1 0 1.8.3 2.2.9.3.4.6 1 .7 1.7-.9-.2-1.8-.2-2.8-.2-2.8.2-4.6 1.8-4.5 4.1.1 1.2.6 2.2 1.6 2.8.8.5 1.9.8 3 .7 1.5-.1 2.6-.6 3.4-1.6.6-.8 1-1.7 1.1-2.9.7.4 1.2 1 1.5 1.7.5 1.2.5 3.1-1 4.6-1.3 1.3-2.9 1.9-5.3 1.9-2.6 0-4.6-.9-5.9-2.5-1.2-1.6-1.9-3.8-1.9-6.6s.6-5 1.9-6.6C5.6 3.9 7.6 3 10.2 3c2.6 0 4.7.9 6 2.5.7.8 1.1 1.8 1.5 3l2-.5c-.4-1.4-1-2.7-1.9-3.7C16.1 2.2 13.5 1 10.2 1 6.9 1 4.4 2.2 2.7 4.3 1.2 6.2.4 8.8.4 12s.8 5.8 2.3 7.7C4.4 21.8 6.9 23 10.2 23c2.9 0 5-.8 6.7-2.4 2.3-2.2 2.2-5 1.4-6.8-.4-1.1-1.3-2-2.4-2.6zM11.7 16c-1.2.1-2.5-.5-2.6-1.6-.1-.8.6-1.8 2.6-1.9h.7c.7 0 1.4.1 2 .2-.2 2.8-1.5 3.2-2.7 3.3z"/>',
  WhatsApp: '<path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.7-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1l-.3-.2z"/>',
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const isLocal = href => !/^[a-z]+:/i.test(href);
// Pages inside a folder (e.g. industries/meta-ads-for-clinics) load this file as ../assets/js/site-layout.js,
// so every link to a page in the main folder needs the same ../ in front.
const ROOT = ((document.currentScript && document.currentScript.getAttribute('src')) || '').replace(/assets\/js\/site-layout\.js.*$/, '');
/* The home page as an absolute path: '/' on the live site, '/new-reachgiant/' under XAMPP. */
const HOME = (() => { try { return new URL(ROOT || './', location.href).pathname.replace(/[^/]*$/, ''); } catch (e) { return '/'; } })();
const fix = href => !isLocal(href) || /^[#?]/.test(href) ? href : href === './' || href === '/' ? HOME : ROOT + href;
const pageName = href => {
  const n = href.split(/[?#]/)[0].replace(/\.html$/, '').replace(/^\.\//, '');
  return n === '' ? 'index' : n;
};

// Which page is open? /about.html and /about (Netlify) give "about"; a folder address
// ending in / (the site root, or /new-reachgiant/ locally) is the home page.
const path = decodeURIComponent(location.pathname);
const here = path.endsWith('/') ? 'index' : pageName(path.split('/').pop());

const link = ([text, href]) => {
  const ext = /calendly\.com/.test(href) ? ' target="_blank" rel="noopener"' : '';
  const cur = isLocal(href) && pageName(href) === here ? ' aria-current="page"' : '';
  return `<a href="${esc(fix(href))}"${cur}${ext}>${esc(text)}</a>`;
};
const logo = '<a class="logo" href="' + HOME + '" aria-label="ReachGiant home"><svg class="wm" viewBox="0 0 870 148" aria-hidden="true"><use href="#rglogo"/></svg></a>';

// Opened by double-clicking a file (file://), there is no web server to map /about to
// about.html, so add the .html back to clean page links. On a server this does nothing.
if (location.protocol === 'file:') {
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('a[href]').forEach(a => {
      const h = a.getAttribute('href');
      if (!h || /^([a-z]+:|#|\/\/)/i.test(h)) return;
      const m = h.match(/^([^?#]*)(.*)$/), p = m[1];
      if (p === '') return;
      if (/\/$/.test(p)) { a.setAttribute('href', p + 'index.html' + m[2]); return; }
      if (/\.[a-z0-9]+$/i.test(p)) return;
      a.setAttribute('href', p.replace(/\/$/, '') + '.html' + m[2]);
    });
  });
}

/* ---------- Menu and footer saved in the admin panel show without a new deploy ----------
   The last published menu/footer is kept in this browser (localStorage), so the next page opens with it at once;
   a quick request to /api/live/site then checks for a newer one. Without it (offline, XAMPP) the lists above are used. */
const LIVE_KEY = 'rg_live_site_v1';
const lk = a => (a || []).filter(l => l && l.text && l.href).map(l => [String(l.text), String(l.href)]);
function fromAdmin(d) {
  if (!d || !Array.isArray(d.menu) || !d.menu.length) return null;
  const f = d.footer || {};
  return {
    menu: lk(d.menu),
    cta: d.cta && d.cta.text && d.cta.href ? [String(d.cta.text), String(d.cta.href)] : SITE.cta,
    footer: {
      tagline: f.tagline == null ? SITE.footer.tagline : String(f.tagline),
      email: f.email == null ? SITE.footer.email : String(f.email),
      location: f.location == null ? SITE.footer.location : String(f.location),
      social: (f.social || []).filter(x => x && x.name && x.href).map(x => [String(x.name), String(x.href)]),
      columns: (f.columns || []).filter(c => c && c.title).map(c => [String(c.title), lk(c.links)]),
      copyright: f.copyright == null ? SITE.footer.copyright : String(f.copyright),
      slogan: f.slogan == null ? SITE.footer.slogan : String(f.slogan),
      legal: lk(f.legal),
    },
  };
}
let liveSite = null;
try { liveSite = fromAdmin(JSON.parse(localStorage.getItem(LIVE_KEY) || 'null')); } catch (e) { liveSite = null; }
const S = () => liveSite || SITE;
function refreshLive() {
  if (location.protocol === 'file:' || typeof fetch !== 'function') return;
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl && setTimeout(() => ctl.abort(), 6000);
  fetch(HOME + 'api/live/site', { headers: { accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
    .then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null)
    .then(j => {
      const d = j && j.site, next = fromAdmin(d);
      if (!next) return;
      const was = localStorage.getItem(LIVE_KEY);
      const now = JSON.stringify(d);
      if (was === now) return;
      try { localStorage.setItem(LIVE_KEY, now); } catch (e) {}
      if (JSON.stringify(liveSite || SITE) !== JSON.stringify(next)) { liveSite = next; header(); footer(); }
    })
    .catch(() => {})
    .then(() => { if (timer) clearTimeout(timer); });
}

/* Show new menu/footer HTML inside an element that is already on the page, changing only what differs, so the element
   keeps the classes other scripts gave it (scroll reveal, open phone menu) and nothing flashes. */
function put(el, html) {
  if (!el.firstElementChild) { el.innerHTML = html; return; }
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  const same = (a, b) => {
    [...a.attributes].forEach(x => { if (x.name !== 'class' && x.name !== 'style' && !b.hasAttribute(x.name)) a.removeAttribute(x.name); });
    [...b.attributes].forEach(x => { if (x.name !== 'class' && x.name !== 'style' && a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value); });
    const A = [...a.childNodes], B = [...b.childNodes];
    for (let i = 0; i < B.length; i++) {
      const x = A[i], y = B[i];
      if (!x) { const n = y.cloneNode(true); if (n.nodeType === 1) { const sib = [...a.children].reverse().find(c => c.tagName === n.tagName); if (sib && sib.className) n.className = sib.className; } a.appendChild(n); }
      else if (x.nodeType === 1 && y.nodeType === 1 && x.tagName === y.tagName) same(x, y);
      else if (x.nodeType === 3 && y.nodeType === 3) { if (x.data !== y.data) x.data = y.data; }
      else a.replaceChild(y.cloneNode(true), x);
    }
    for (let i = A.length - 1; i >= B.length; i--) a.removeChild(A[i]);
  };
  same(el, tmp);
}

function header() {
  const el = document.querySelector('[data-site-header]');
  if (!el) return;
  const [ctaText, ctaHref] = S().cta;
  put(el, `<div class="wrap">
${logo}
<nav class="nav" aria-label="Main">${S().menu.map(link).join('')}</nav>
<div style="display:flex;gap:10px;align-items:center">
<a class="btn btn-red top-cta" href="${esc(ctaHref)}" target="_blank" rel="noopener">${esc(ctaText)}</a>
<details class="menu"><summary aria-label="Open menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary>
<ul>${[...S().menu, S().cta].map(l => `<li>${link(l)}</li>`).join('')}</ul></details>
</div>
</div>`);
}

function footer() {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  const f = S().footer;
  put(el, `<div class="wrap">
<div class="fcols">
<div class="fbrand">
${logo}
<p>${esc(f.tagline)}</p>
<p><a href="mailto:${esc(f.email)}">${esc(f.email)}</a><br>${esc(f.location)}</p>
<div class="soc">
${f.social.map(([name, href]) => `<a href="${esc(href)}" aria-label="ReachGiant on ${esc(name)}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[name] || ''}</svg></a>`).join('\n')}
</div>
</div>
${f.columns.map(([title, links]) => `<div><h3>${esc(title)}</h3><ul>${links.map(l => `<li>${link(l)}</li>`).join('')}</ul></div>`).join('\n')}
</div>
<div class="fbase"><span>${esc(f.copyright)}</span><span>${esc(f.slogan)}</span><span class="flegal">${(f.legal || []).map(link).join('')}</span></div>
</div>`);
}

window.SiteLayout = { header, footer, icons: ICONS };
if (document.readyState === 'complete') setTimeout(refreshLive, 0); else addEventListener('load', () => setTimeout(refreshLive, 0));
/* page text, title and description saved in the admin panel (until the next deploy writes them into the file) */
if (!/\/rg-admin(\/|$)/.test(location.pathname)) { const s = document.createElement('script'); s.src = ROOT + 'assets/js/live-pages.js'; document.head.appendChild(s); }
})();

/* FAQs on every page: opening one question closes the others in the same list */
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement) || !d.open || d.classList.contains('menu') || !d.parentElement) return;
  d.parentElement.querySelectorAll(':scope > details[open]').forEach(o => { if (o !== d) o.open = false; });
}, true);
