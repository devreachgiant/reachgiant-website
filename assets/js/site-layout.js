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
    email:    'team@reachgiant.com',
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
        ['Industry', 'industries'],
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

function header() {
  const el = document.querySelector('[data-site-header]');
  if (!el) return;
  const [ctaText, ctaHref] = SITE.cta;
  el.innerHTML = `<div class="wrap">
${logo}
<nav class="nav" aria-label="Main">${SITE.menu.map(link).join('')}</nav>
<div style="display:flex;gap:10px;align-items:center">
<a class="btn btn-red top-cta" href="${esc(ctaHref)}" target="_blank" rel="noopener">${esc(ctaText)}</a>
<details class="menu"><summary aria-label="Open menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary>
<ul>${[...SITE.menu, SITE.cta].map(l => `<li>${link(l)}</li>`).join('')}</ul></details>
</div>
</div>`;
}

function footer() {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  const f = SITE.footer;
  el.innerHTML = `<div class="wrap">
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
</div>`;
}

window.SiteLayout = { header, footer, icons: ICONS };
})();

/* FAQs on every page: opening one question closes the others in the same list */
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement) || !d.open || d.classList.contains('menu') || !d.parentElement) return;
  d.parentElement.querySelectorAll(':scope > details[open]').forEach(o => { if (o !== d) o.open = false; });
}, true);
