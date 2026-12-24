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

  // Mega menu panels. The key is the menu link's address (as written in menu above).
  // groups: [name, short text, [[link text, address], ...]]. With 2+ groups the panel shows a category list
  // on the left; with one group it shows just that list. foot: [text, address] link; cta: [text, address] button.
  mega: {
    'services': {
      title: 'Services', text: 'Everything we do to get you found, clicked and booked.',
      groups: [
        ['SEO and AI search', 'Be the answer on Google, ChatGPT and Perplexity.', [
          ['SEO', 'services/seo'], ['AI SEO', 'services/ai-seo'], ['ChatGPT SEO', 'services/chatgpt-seo'], ['Perplexity SEO', 'services/perplexity-seo'],
          ['Local SEO', 'services/local-seo'], ['Technical SEO', 'services/technical-seo'], ['SEO audits', 'services/seo-audits'], ['SEO content writing', 'services/seo-content-writing'],
          ['Ecommerce SEO', 'services/ecommerce-seo'], ['SaaS SEO', 'services/saas-seo'], ['Lead gen SEO', 'services/lead-gen-seo'], ['Shopify SEO', 'services/shopify-seo'],
          ['Webflow SEO', 'services/webflow-seo'], ['Squarespace SEO', 'services/squarespace-seo'],
        ]],
        ['Paid advertising', 'Campaigns that pay for themselves.', [
          ['Google Ads management', 'services/google-ads-management'], ['Google Ads campaigns', 'services/google-ads'], ['Meta Ads', 'services/meta-ads'], ['Instagram Ads', 'services/instagram-ads'],
          ['YouTube Ads', 'services/youtube-ads-management'], ['Amazon Ads', 'services/amazon-ads'], ['ChatGPT Ads', 'services/chatgpt-ads'], ['Programmatic advertising', 'services/programmatic-advertising'],
          ['Search engine marketing', 'services/search-engine-marketing'],
        ]],
        ['Web design and development', 'Fast sites designed to convert.', [
          ['Web design', 'services/web-design'], ['Web development', 'services/web-development'], ['Custom website design', 'services/custom-website-design'], ['Lead gen web design', 'services/lead-gen-web-design'],
          ['Ecommerce web design', 'services/ecommerce-web-design'], ['Shopify web design', 'services/shopify-web-design'], ['WooCommerce design', 'services/woocommerce-design'], ['BigCommerce web design', 'services/bigcommerce-web-design'],
          ['Magento design', 'services/magento-design'], ['Magento development', 'services/magento-development'], ['WordPress web design', 'services/wordpress-web-design'], ['Webflow web design', 'services/webflow-website-design-service'],
          ['Headless web design', 'services/headless-web-design'],
        ]],
        ['Social and content', 'Show up, stay consistent, build the brand.', [
          ['Social media management', 'services/social-media-management'], ['Social brand management', 'services/social-media-brand-management'], ['Social media automation', 'services/social-media-automation'], ['Copywriting services', 'services/copywriting-services'],
        ]],
        ['AI and automation', 'Custom AI that does the repetitive work.', [
          ['AI automation agency', 'services/ai-automation-agency'], ['AI development', 'services/ai-development'], ['Custom AI agents', 'services/custom-ai-agents'], ['CRM integration', 'services/crm-integration'],
        ]],
        ['Strategy and growth', 'A plan, then more leads from it.', [
          ['Digital marketing strategy', 'services/digital-marketing-strategy'], ['Conversion rate optimization', 'services/conversion-rate-optimization'], ['Lead generation', 'services/lead-generation-services'], ['Outbound marketing', 'services/outbound-marketing'],
        ]],
        ['Enterprise and franchise', 'Marketing that scales across teams and locations.', [
          ['Enterprise digital marketing', 'services/enterprise-digital-marketing'], ['Enterprise SEO', 'services/enterprise-seo'], ['Enterprise SEO audit', 'services/enterprise-seo-audit'], ['Enterprise PPC', 'services/enterprise-ppc'],
          ['Enterprise social media', 'services/enterprise-social-media'], ['Franchise digital marketing', 'services/franchise-digital-marketing'], ['Franchise SEO', 'services/franchise-seo'], ['Franchise SEO audit', 'services/franchise-seo-audit'],
          ['Franchise PPC', 'services/franchise-ppc'], ['Franchise social media', 'services/franchise-social-media-management'],
        ]],
      ],
      all: 'View all services', foot: ['View all services', 'services'],
      card: ['Book a Meeting', 'Let\'s talk', 'https://calendly.com/reach-giant/discovery', 'A free strategy call. 45 minutes, no obligation.'],
    },
    'our-work': {
      title: 'Our work', text: 'Real brands, real results.',
      groups: [['Case studies', 'A few of the brands we have grown.', [
        ['Porsche', 'case-detail-porsche'], ['Bulgari', 'case-detail--bulgari'], ['Spotify', 'case-detail---spotify'],
        ['Wonderpark', 'case-detail-wonderpark'], ['Wiz Moving', 'case-detail--wizmoving'], ['Reachgiant', 'case-detail--reachgiant'],
      ]]],
      card: ['Book a Meeting', 'Let\'s talk', 'https://calendly.com/reach-giant/discovery'],
      all: 'See all work', foot: ['Client reviews', 'review'],
    },
  },


  // Custom code from Menu & footer > Custom code: head = meta tags / scripts for <head>, footer = scripts for the end of <body>
  code: { head: '', footer: '' },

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
    code: { head: d.code && d.code.head ? String(d.code.head) : '', footer: d.code && d.code.footer ? String(d.code.footer) : '' },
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
      if (JSON.stringify(liveSite || SITE) !== JSON.stringify(next)) { liveSite = next; header(); footer(); runCode(); }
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

/* Line icons for the mega menu: GROUP_ICON by category name, LINK_ICON by link address; anything not listed uses its category's icon */
const P = {
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  pin: '<path d="M12 21s6-5.5 6-11a6 6 0 0 0-12 0c0 5.5 6 11 6 11z"/><circle cx="12" cy="10" r="2"/>',
  code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
  audit: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h4"/>',
  doc: '<path d="M7 3h8l4 4v14H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  cart: '<path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9" cy="19" r="1.2"/><circle cx="17" cy="19" r="1.2"/>',
  cloud: '<path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 0 9z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  mega: '<path d="M4 10v4h3l8 4V6l-8 4z"/><path d="M18.5 9a4 4 0 0 1 0 6"/>',
  play: '<rect x="3" y="6" width="18" height="12" rx="3.5"/><path d="M10 9.5l5 2.5-5 2.5z"/>',
  insta: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17" cy="7" r=".6"/>',
  box: '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
  net: '<circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  pen: '<path d="M4 20l4-1L19 8l-3-3L5 16z"/><path d="M14 7l3 3"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 19a6 6 0 0 1 12 0M16 5.2a3 3 0 0 1 0 5.6M18 19a5 5 0 0 0-2.5-4.3"/>',
  heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/>',
  bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M3 13v2M21 13v2"/><circle cx="9.5" cy="13.5" r="1"/><circle cx="14.5" cy="13.5" r="1"/>',
  plug: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  mail: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 8l9 6 9-6"/>',
  build: '<path d="M5 21V4h9v17M14 9h5v12M8 8h3M8 12h3M8 16h3M3 21h18"/>',
  store: '<path d="M4 9l1-5h14l1 5"/><path d="M4 9a3 3 0 0 0 5.3 1.8A3 3 0 0 0 14.7 10.8 3 3 0 0 0 20 9M5 12v8h14v-8"/>',
  car: '<path d="M4 15l2-6h12l2 6v3h-3v-2H7v2H4z"/><circle cx="8" cy="13.5" r=".6"/><circle cx="16" cy="13.5" r=".6"/>',
  gem: '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l-2 5 5 11 5-11-2-5"/>',
  music: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  truck: '<path d="M2 7h11v9H2zM13 10h4l3 3v3h-7"/><circle cx="6" cy="17" r="1.6"/><circle cx="16" cy="17" r="1.6"/>',
  rocket: '<path d="M14 4c3 0 6 3 6 6-2 4-5 6-8 7l-5-5c1-3 3-6 7-8z"/><circle cx="14.5" cy="9.5" r="1.5"/><path d="M7 14l-3 1 1-3M10 17l-1 3 3-1"/>',
  book: '<path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z"/>',
  quote: '<path d="M7 17c-2 0-3-1-3-3 0-3 2-5 5-6M16 17c-2 0-3-1-3-3 0-3 2-5 5-6"/>',
  grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1"/>',
  hand: '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5M10 11V4.5a1.5 1.5 0 0 1 3 0V11M13 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6c-3 0-4-2-6-5l-1-2a1.5 1.5 0 0 1 3-1l1 1.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/>',
  cube: '<rect x="4" y="4" width="16" height="16" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
  click: '<path d="M9 9l10 4-4.5 1.5L13 19z"/><path d="M5 5l2 2M4 10h2.5M10 4v2.5"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6.5V8M12 16v1.5"/>',
  funnel: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  basket: '<path d="M3 10h18l-2 10H5z"/><path d="M8 10l3-6M16 10l-3-6"/>',
  palette: '<path d="M12 3a9 9 0 0 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.5-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 4-6 3-12 7"/>',
  type: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  workflow: '<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/><path d="M10 7h4a3 3 0 0 1 3 3v4"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1"/>',
  barchart: '<path d="M4 20h16M7 20v-7M12 20V6M17 20v-10"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  wallet: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 7l11-3v3M16 13.5h2"/>',
  broadcast: '<circle cx="12" cy="12" r="2"/><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  rank: '<path d="M4 20v-8h5v8M9.5 20V5h5v15M15 20v-9h5v9"/>',
  infinity: '<path d="M12 12c-2-3-3.5-4-5.5-4a4 4 0 0 0 0 8c2 0 3.5-1 5.5-4s3.5-4 5.5-4a4 4 0 0 1 0 8c-2 0-3.5-1-5.5-4z"/>',
  browser: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6.5" cy="6.5" r=".5"/><circle cx="9" cy="6.5" r=".5"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  flask: '<path d="M9 3h6M10 3v6l-5.5 9a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3"/><path d="M7.5 14h9"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
  ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  news: '<path d="M5 4h11v16H7a2 2 0 0 1-2-2z"/><path d="M16 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  radar: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>',
};
const GROUP_ICON = { 'SEO and AI search': 'search', 'Paid advertising': 'mega', 'Web design and development': 'monitor', 'Social and content': 'users', 'AI and automation': 'bot', 'Strategy and growth': 'compass', 'Enterprise and franchise': 'build', 'Case studies': 'trophy', 'Get to know us': 'bulb' };
const LINK_ICON = {
  'services/seo': 'rank', 'services/ai-seo': 'spark', 'services/chatgpt-seo': 'chat', 'services/perplexity-seo': 'globe', 'services/local-seo': 'pin', 'services/technical-seo': 'gear',
  'services/seo-audits': 'audit', 'services/seo-content-writing': 'doc', 'services/ecommerce-seo': 'cart', 'services/saas-seo': 'cloud', 'services/lead-gen-seo': 'target', 'services/shopify-seo': 'bag',
  'services/webflow-seo': 'layers', 'services/squarespace-seo': 'cube',
  'services/google-ads-management': 'click', 'services/google-ads': 'coin', 'services/meta-ads': 'infinity', 'services/instagram-ads': 'insta', 'services/youtube-ads-management': 'play',
  'services/amazon-ads': 'box', 'services/chatgpt-ads': 'eye', 'services/programmatic-advertising': 'net', 'services/search-engine-marketing': 'trend',
  'services/web-design': 'browser', 'services/web-development': 'code', 'services/custom-website-design': 'pen', 'services/lead-gen-web-design': 'funnel', 'services/ecommerce-web-design': 'cart',
  'services/shopify-web-design': 'bag', 'services/woocommerce-design': 'basket', 'services/bigcommerce-web-design': 'store', 'services/magento-design': 'palette', 'services/magento-development': 'terminal',
  'services/wordpress-web-design': 'grid', 'services/webflow-website-design-service': 'layers', 'services/headless-web-design': 'branch',
  'services/social-media-management': 'share', 'services/social-media-brand-management': 'heart', 'services/social-media-automation': 'bolt', 'services/copywriting-services': 'type',
  'services/ai-automation-agency': 'workflow', 'services/ai-development': 'flask', 'services/custom-ai-agents': 'cpu', 'services/crm-integration': 'plug',
  'services/digital-marketing-strategy': 'flag', 'services/conversion-rate-optimization': 'gauge', 'services/lead-generation-services': 'target', 'services/outbound-marketing': 'mail',
  'services/enterprise-digital-marketing': 'briefcase', 'services/enterprise-seo': 'barchart', 'services/enterprise-seo-audit': 'shield', 'services/enterprise-ppc': 'wallet', 'services/enterprise-social-media': 'broadcast',
  'services/franchise-digital-marketing': 'store', 'services/franchise-seo': 'map', 'services/franchise-seo-audit': 'audit', 'services/franchise-ppc': 'mega', 'services/franchise-social-media-management': 'users',
  'case-detail-porsche': 'car', 'case-detail--bulgari': 'gem', 'case-detail---spotify': 'music', 'case-detail-wonderpark': 'ticket', 'case-detail--wizmoving': 'truck', 'case-detail--reachgiant': 'rocket',
  'about-us': 'book', 'review': 'quote', 'blog': 'news', 'locations': 'pin', 'industry': 'grid', 'pricing': 'tag',
};
const ico = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.star}</svg>`;

/* Desktop menu item: a plain link, or a link that opens a mega panel when SITE.mega has one for its address */
const CHEV = '<svg class="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARR = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const cal = h => /calendly\.com/.test(h) ? ' target="_blank" rel="noopener"' : '';
function navItem(l, i) {
  const m = SITE.mega[l[1]];
  if (!m) return link(l);
  const id = 'mega' + i, multi = m.groups.length > 1;
  const cur = isLocal(l[1]) && pageName(l[1]) === here ? ' aria-current="page"' : '';
  const tabs = multi ? m.groups.map(([n, , ls], g) => `<button type="button" class="mg-tab${g ? '' : ' on'}" data-g="${g}">${ico(GROUP_ICON[n])}<span>${esc(n)}</span><em>${ls.length}</em></button>`).join('') : '';
  const panes = m.groups.map(([n, d, ls], g) => `<div class="mg-pane${g ? '' : ' on'}" data-g="${g}"><header>${ico(GROUP_ICON[n])}<div><h3>${esc(n)}</h3><p>${esc(d)}</p></div></header><ul class="mg-links">${ls.map(([t, h], k) => `<li style="--i:${k}"><a href="${esc(fix(h))}">${ico(LINK_ICON[h] || GROUP_ICON[n])}<span>${esc(t)}</span>${ARR}</a></li>`).join('')}</ul></div>`).join('');
  const book = m.card ? `<div class="mg-book"><svg class="mg-mark" viewBox="0 0 150 148" aria-hidden="true"><use href="#rglogo" width="870" height="148"/></svg><h3>${esc(m.card[0])}</h3>${m.card[3] ? `<p>${esc(m.card[3])}</p>` : ""}<a class="mg-pill" href="${esc(fix(m.card[2]))}"${cal(m.card[2])}>${esc(m.card[1])}<i></i></a></div>` : "";
  const aiBox = m.ai ? `<div class="mg-ai"><span class="mg-ai-k">${ico("spark")}${esc(m.ai[0])}</span><ul>${m.ai[1].map(([i, t]) => `<li>${ico(i)}<span>${esc(t)}</span></li>`).join("")}</ul></div>` : "";
  const solo = !multi && m.card;
  const banner = multi && m.card ? `<div class="mg-banner"><svg class="mg-mark" viewBox="0 0 150 148" aria-hidden="true"><use href="#rglogo" width="870" height="148"/></svg><div class="mg-bt"><h3>${esc(m.card[0])}</h3>${m.card[3] ? `<p>${esc(m.card[3])}</p>` : ""}</div><a class="mg-pill" href="${esc(fix(m.card[2]))}"${cal(m.card[2])}>${esc(m.card[1])}<i></i></a></div>` : "";
  const rail = multi ? `<div class="mg-rail mg-tabs">${tabs}</div>` : `<div class="mg-rail"><span class="mg-k">${esc(m.title)}</span><p class="mg-sub">${esc(m.text)}</p>${aiBox}</div>`;
  return `<div class="nav-i has-mega"><a class="nav-t" href="${esc(fix(l[1]))}"${cur} aria-haspopup="true" aria-expanded="false" aria-controls="${id}">${esc(l[0])}${CHEV}</a>
<div class="mega" id="${id}"><div class="mg-in${solo ? " solo" : ""}">${solo ? "" : rail}
<div class="mg-main"><div class="mg-panes">${panes}</div>
${multi && m.card ? "" : `<div class="mg-foot"><a class="mg-all" href="${esc(fix(m.foot[1]))}">${esc(m.foot[0])}${ARR}</a>${m.cta ? `<a class="btn btn-red" href="${esc(fix(m.cta[1]))}"${cal(m.cta[1])}>${esc(m.cta[0])}</a>` : ""}</div>`}</div>
${solo ? `<div class="mg-rail solo">${book}</div>` : banner}</div></div></div>`;
}

/* Open and close the panels: hover (with a short delay so the pointer can travel), keyboard focus, Escape, and tap on touch screens.
   Hovering or focusing a category on the left shows its links on the right. */
let megaReady = false;
function megaInit() {
  if (megaReady) return; megaReady = true;
  let timer = 0;
  const all = () => document.querySelectorAll('.nav-i.has-mega');
  const set = (it, on) => {
    it.classList.toggle('open', on);
    const t = it.querySelector('.nav-t'); if (t) t.setAttribute('aria-expanded', on ? 'true' : 'false');
    const top = it.closest('.top'); if (top) top.classList.toggle('mega-on', !!document.querySelector('.nav-i.open'));
  };
  const closeAll = except => all().forEach(i => { if (i !== except) set(i, false); });
  const tab = b => {
    const it = b.closest('.nav-i'); if (b.classList.contains('on')) return;
    it.querySelectorAll('.mg-tab,.mg-pane').forEach(x => x.classList.toggle('on', x.dataset.g === b.dataset.g));
  };
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || !e.target.closest) return;
    const it = e.target.closest('.nav-i.has-mega');
    clearTimeout(timer);
    if (it) { closeAll(it); if (!it.classList.contains('open')) set(it, true); const b = e.target.closest('.mg-tab'); if (b) tab(b); }
    else if (e.target.closest('.nav')) timer = setTimeout(() => closeAll(), 120);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'touch' || !e.target.closest) return;
    const it = e.target.closest('.nav-i.has-mega');
    if (it && !it.contains(e.relatedTarget)) { clearTimeout(timer); timer = setTimeout(() => set(it, false), 220); }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest) return;
    const it = e.target.closest('.nav-i.has-mega');
    if (it) { closeAll(it); set(it, true); const b = e.target.closest('.mg-tab'); if (b) tab(b); } else closeAll();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.nav-i.open');
    if (!open) return;
    const t = open.querySelector('.nav-t'); closeAll(); if (t) t.focus({ preventScroll: true });
  });
  document.addEventListener('click', e => {
    if (!e.target.closest) return;
    const b = e.target.closest('.mg-tab'); if (b) { tab(b); return; }
    const t = e.target.closest('.nav-t');
    if (t && e.pointerType === 'touch') {
      const it = t.parentElement;
      if (!it.classList.contains('open')) { e.preventDefault(); closeAll(it); set(it, true); }
    } else if (!e.target.closest('.nav-i')) closeAll();
  });
}

/* Phone menu item: a plain link, or an expandable section (categories, then pages) where the desktop menu has a mega panel */
function mobileItem(l) {
  const m = SITE.mega[l[1]];
  if (!m) return `<li>${link(l)}</li>`;
  const multi = m.groups.length > 1;
  const a = ([t, h], n) => `<a href="${esc(fix(h))}">${ico(LINK_ICON[h] || GROUP_ICON[n])}<span>${esc(t)}</span></a>`;
  const body = multi
    ? m.groups.map(([n, , ls]) => `<details class="m-grp"><summary>${ico(GROUP_ICON[n])}<span>${esc(n)}</span><em>${ls.length}</em>${CHEV}</summary><div>${ls.map(x => a(x, n)).join('')}</div></details>`).join('')
    : m.groups[0][2].map(x => a(x, m.groups[0][0])).join('');
  return `<li class="m-sub"><details><summary>${esc(l[0])}${CHEV}</summary><div class="m-list"><a class="m-all" href="${esc(fix(l[1]))}">${esc(m.all || m.foot[0])}${ARR}</a>${body}</div></details></li>`;
}

function header() {
  megaInit();
  const el = document.querySelector('[data-site-header]');
  if (!el) return;
  const [ctaText, ctaHref] = S().cta;
  put(el, `<div class="wrap">
${logo}
<nav class="nav" aria-label="Main">${S().menu.map(navItem).join('')}</nav>
<div style="display:flex;gap:10px;align-items:center">
<a class="top-talk" href="${esc(ctaHref)}" target="_blank" rel="noopener">Let’s talk<i></i></a>
<details class="menu"><summary aria-label="Open menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></summary>
<ul>${[...S().menu, S().cta].map(mobileItem).join('')}</ul></details>
</div>
</div>`);
  stickyHeader(el);
}

/* Sticky header: the header stays at the top of the window. It is moved out of the banner (which clips
   anything that overflows) and pinned to the window; a spacer keeps its old place, so nothing moves.
   Scrolled down, it gets a glass background, gets a little shorter and slides in. */
function stickyHeader(el) {
  if (el.dataset.sticky || /\/rg-admin(\/|$)/.test(location.pathname)) return;
  el.dataset.sticky = '1';
  const spacer = document.createElement('div');
  spacer.className = 'top-spacer'; spacer.setAttribute('aria-hidden', 'true');
  el.parentNode.insertBefore(spacer, el);
  document.body.insertBefore(el, document.body.firstChild);
  el.classList.add('is-fixed');
  const set = () => { spacer.style.height = (el.dataset.h || 88) + 'px'; };
  el.dataset.h = Math.round(el.offsetHeight) || 88; set();
  let last = -1, ticking = false, prevY = window.scrollY || 0;
  const onScroll = () => {
    ticking = false;
    const y = window.scrollY || 0, on = y > 24, dy = y - prevY;
    if (on !== last) { el.classList.toggle('scrolled', on); last = on; }
    // hidden while scrolling down, back as soon as the visitor scrolls up (never while a menu is open)
    const menuOpen = !!el.querySelector('.nav-i.open, .menu[open]');
    if (y < 160 || menuOpen) el.classList.remove('hide');
    else if (dy > 6) el.classList.add('hide');
    else if (dy < -6) el.classList.remove('hide');
    if (Math.abs(dy) > 6 || y < 160) prevY = y;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  // opened part-way down the page (reload, back button): the header slides in once
  if (last) { el.classList.add('enter'); el.addEventListener('animationend', () => el.classList.remove('enter'), { once: true }); }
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

/* Custom code saved in the admin (Menu & footer > Custom code). Runs once per page load, never in the admin panel.
   If it was changed since this visitor's last visit, the new code runs from their next page load. */
let codeDone = false;
function addCode(html, into) {
  const t = document.createElement('template');
  t.innerHTML = html;
  [...t.content.childNodes].forEach(n => {
    if (n.nodeType !== 1) return;
    let el = n;
    if (n.tagName === 'SCRIPT') { el = document.createElement('script'); [...n.attributes].forEach(a => el.setAttribute(a.name, a.value)); el.text = n.textContent; }
    into.appendChild(el);
  });
}
function runCode() {
  if (codeDone || /\/rg-admin(\/|$)/.test(location.pathname)) return;
  const c = S().code;
  if (!c || (!c.head && !c.footer)) return;
  codeDone = true;
  // already written into this page's HTML by the build (same version)? then do nothing
  const hash = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
  const has = (root, tag) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT); while (w.nextNode()) if (w.currentNode.data.trim() === tag) return true; return false; };
  const hd = (c.head || '').trim(), ft = (c.footer || '').trim();
  try { if (hd && !has(document.head, 'rg-code:head:' + hash(hd))) addCode(hd, document.head); } catch (e) {}
  const foot = () => { try { if (ft && !has(document.body, 'rg-code:foot:' + hash(ft))) addCode(ft, document.body); } catch (e) {} };
  if (document.body) foot(); else document.addEventListener('DOMContentLoaded', foot);
}
runCode();

window.SiteLayout = { header, footer, icons: ICONS };
if (document.readyState === 'complete') setTimeout(refreshLive, 0); else addEventListener('load', () => setTimeout(refreshLive, 0));
/* page text, title and description saved in the admin panel (until the next deploy writes them into the file) */
if (!/\/rg-admin(\/|$)/.test(location.pathname)) { const s = document.createElement('script'); s.src = ROOT + 'assets/js/live-pages.js'; document.head.appendChild(s); }
/* A picture or video uploaded in the admin since the last deploy is not a file of the website yet: ask the database for it,
   once. Works on any domain (the address is taken from the page). Not on a local Apache copy, which has no /api. */
window.rgMediaFallback = el => {
  const m = /assets\/images\/uploads\/([^?#/]+)/.exec(el.getAttribute('src') || '');
  if (!m || el.dataset.rgTried || (location.port === '' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return false;
  el.dataset.rgTried = '1'; el.src = '/api/live/media/' + m[1]; return true;
};
/* Alt text from the admin's Media screen, applied live: a picture with no alt text of its own (or one this script or the
   build filled in, marked data-rg-alt) gets the text saved for it in Media. Change it there and every page follows,
   without a rebuild. Pictures with alt text written by hand are left alone. */
(() => {
  if (/\/rg-admin(\/|$)/.test(location.pathname) || (location.port === '' && /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) return;
  let A = null;
  const key = src => { const s = String(src || '').split(/[?#]/)[0]; const up = /assets\/images\/uploads\/([^/]+)$/.exec(s); if (up) return { up: decodeURIComponent(up[1]) }; const site = /(assets\/images\/.+)$/.exec(s); return site ? { site: decodeURIComponent(site[1]) } : null; };
  const fix = img => {
    if (!A || img.closest('[data-no-alt]')) return;
    const k = key(img.getAttribute('src')); if (!k) return;
    const d = k.up ? A.media[k.up] : { alt: A.site[k.site] };
    const auto = img.hasAttribute('data-rg-alt'), own = (img.getAttribute('alt') || '').trim() !== '' && !auto;
    if (own) return;
    const alt = d && d.alt ? d.alt : '';
    if (alt) { if (img.alt !== alt) img.alt = alt; img.setAttribute('data-rg-alt', '1'); if (d.title && !img.title) img.title = d.title; }
    else if (auto) { img.alt = ''; img.removeAttribute('data-rg-alt'); }
  };
  const all = root => (root.tagName === 'IMG' ? [root] : root.querySelectorAll ? root.querySelectorAll('img') : []).forEach(fix);
  const start = d => { A = { media: d.media || {}, site: d.site || {} }; all(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && all(n)))).observe(document.documentElement, { childList: true, subtree: true }); };
  let c = null; try { c = JSON.parse(sessionStorage.getItem('rg-alts') || 'null'); } catch (e) { /* private mode */ }
  if (c && Date.now() - c.at < 60e3) { const go = () => start(c.d); document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', go) : go(); return; }
  fetch('/api/live/alts', { credentials: 'omit' }).then(r => r.ok ? r.json() : null).then(d => {
    if (!d) return; try { sessionStorage.setItem('rg-alts', JSON.stringify({ at: Date.now(), d })); } catch (e) { /* full */ }
    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => start(d)) : start(d);
  }).catch(() => {});
})();
if (!/\/rg-admin(\/|$)/.test(location.pathname)) document.addEventListener('error', e => {
  const el = e.target;
  if (el && /^(IMG|VIDEO|AUDIO|SOURCE)$/.test(el.tagName) && !el.hasAttribute('data-full')) window.rgMediaFallback(el);
}, true);
})();

/* FAQs on every page: opening one question closes the others in the same list */
document.addEventListener('toggle', e => {
  const d = e.target;
  if (!(d instanceof HTMLDetailsElement) || !d.open || d.classList.contains('menu') || !d.parentElement) return;
  d.parentElement.querySelectorAll(':scope > details[open]').forEach(o => { if (o !== d) o.open = false; });
}, true);
