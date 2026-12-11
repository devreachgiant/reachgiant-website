/* =====================================================================
   SITE HEADER & FOOTER: one place for every page
   ---------------------------------------------------------------------
   To change the menu or footer, edit the lists in SITE below and save.
   Every page (Home, About, Work, Services, Reviews, Contact) picks up
   the change on its next load; nothing else needs editing.

   - Links to pages in this folder: write the file name, e.g. 'work.html'.
   - Links to other websites: write the full address, starting https://.
   - The page you are on is highlighted automatically.
   ===================================================================== */
(() => {
const SITE = {

  // Header menu (desktop) and the ☰ phone menu, in this order
  menu: [
    ['Home',         'index.html'],
    ['Services',     'services.html'],
    ['Work',         'work.html'],
    ['About',        'about.html'],
    ['Meet us',      'https://www.reachgiant.com/meet-us'],
    ['Client login', 'https://giant.reachgiant.com'],
  ],

  // Red button in the header (also the last item of the phone menu).
  // Calendly links open the booking popup instead of a new tab.
  cta: ['Book a free strategy call', 'https://calendly.com/reach-giant/discovery'],

  // The "Talk growth" strategy-call section shown above the footer on every page.
  // A page can change its words (or hide it) with attributes on its <footer data-site-footer>:
  //   data-cta="off"                        hide it on that page
  //   data-cta-eyebrow="..."  data-cta-lead="..."
  //   data-cta-title="First line|Second line"
  //   data-cta-secondary="Button text|address"
  callout: {
    eyebrow: '45-minute strategy call',
    title:   ['Talk growth', 'with ReachGiant.'],
    lead:    "Book a 45-minute strategy call with the ReachGiant growth team. We'll learn about your business and goals, then map out the right plan to help you move forward and get real results.",
    primary:   ['Book your strategy call', 'https://calendly.com/reach-giant/discovery'],
    secondary: ['Meet your team', 'https://www.reachgiant.com/book-meeting#rg-team'],
    team: {
      title: 'On your call',
      more:  ['Meet them', 'https://www.reachgiant.com/book-meeting#rg-team'],
      // [name, role, photo in assets/images/team/, photo alt text, width, height]
      people: [
        ['Annie',   'Sales',            'annie.jpg',   'Annie',        600, 800],
        ['Luke',    'Founder & CEO',    'luke.jpg',    'Luke Griffin', 600, 905],
        ['Matthew', 'Client Relations', 'matthew.jpg', 'Matthew',      600, 800],
      ],
      lead: 'Luke',   // shown slightly larger
    },
  },

  footer: {
    tagline:  'Smart marketing for brands that want to stand out.',
    email:    'team@reachgiant.com',
    location: 'Based in California, United States',
    social: [
      ['YouTube',  'https://www.youtube.com/@ReachGiant'],
      ['LinkedIn', 'https://www.linkedin.com/company/reachgiant'],
      ['Facebook', 'https://www.facebook.com/Reachgiant'],
    ],
    // Link columns: [column title, [[link text, address], ...]]
    columns: [
      ['About us', [
        ['Our story',    'about.html'],
        ['Testimonials', 'reviews.html'],
        ['Location',     'https://www.reachgiant.com/locations'],
        ['Industry',     'https://www.reachgiant.com/industry'],
      ]],
      ['Our services', [
        ['SEO and AI search', 'https://www.reachgiant.com/services/seo'],
        ['Meta Ads',          'https://www.reachgiant.com/services/meta-ads'],
        ['Google Ads',        'https://www.reachgiant.com/services/google-ads-management'],
        ['Web development',   'https://www.reachgiant.com/services/web-development'],
      ]],
      ['Learn more', [
        ['Blog',         'https://www.reachgiant.com/blog'],
        ['Contact',      'contact.html'],
        ['Client login', 'https://giant.reachgiant.com'],
      ]],
    ],
    copyright: '© 2026 ReachGiant®. All rights reserved.',
    slogan:    'Human-Led. AI-Accelerated.',
    // Small links in the bottom row, next to the copyright line
    legal: [
      ['Privacy policy',       'privacy-policy.html'],
      ['Terms and conditions', 'terms-and-conditions.html'],
    ],
  },
};

/* ---------- Nothing below needs changing to edit links ---------- */

const ICONS = {
  YouTube:  '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
  LinkedIn: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/>',
  Facebook: '<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v7h4v-7h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>',
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const isLocal = href => !/^[a-z]+:/i.test(href);
const pageName = href => href.split(/[?#]/)[0].replace(/\.html$/, '');

// Which page is open? /about.html and /about (Netlify) give "about"; a folder address
// ending in / (the site root, or /new-reachgiant/ locally) is the home page.
const path = decodeURIComponent(location.pathname);
const here = path.endsWith('/') ? 'index' : pageName(path.split('/').pop());

const link = ([text, href]) => {
  const ext = /calendly\.com/.test(href) ? ' target="_blank" rel="noopener"' : '';
  const cur = isLocal(href) && pageName(href) === here ? ' aria-current="page"' : '';
  return `<a href="${esc(href)}"${cur}${ext}>${esc(text)}</a>`;
};
const logo = '<a class="logo" href="index.html" aria-label="ReachGiant home"><svg class="wm" viewBox="0 0 870 148" aria-hidden="true"><use href="#rglogo"/></svg></a>';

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

// The strategy-call section. It is added as the last section of <main>
// (or just above the footer on a page without <main>).
function callout(el) {
  if (el.dataset.cta === 'off' || document.querySelector('section.cta')) return;
  const c = SITE.callout, d = el.dataset;
  const title = (d.ctaTitle ? d.ctaTitle.split('|') : c.title).map(s => `<span>${esc(s)}</span>`).join(' ');
  const [secText, secHref] = d.ctaSecondary ? d.ctaSecondary.split('|') : c.secondary;
  const [priText, priHref] = c.primary;
  const t = c.team;
  const ext = h => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';
  const html = `<section class="cta" aria-labelledby="cta-h">
<svg class="mark" viewBox="522 320 184 156" aria-hidden="true"><use href="#rmark"/></svg>
<div class="wrap cta-grid">
<div class="cta-copy">
<p class="cta-eye">${esc(d.ctaEyebrow || c.eyebrow)}</p>
<h2 class="disp" id="cta-h">${title}</h2>
<p class="cta-lead">${esc(d.ctaLead || c.lead)}</p>
<div class="cta-btns">
<a class="btn btn-red" href="${esc(priHref)}"${ext(priHref)}><svg aria-hidden="true"><use href="#cal"/></svg>${esc(priText)}</a>
<a class="btn btn-ghost" href="${esc(secHref)}"${ext(secHref)}>${esc(secText)}</a>
</div>
</div>
<aside class="oncall" aria-labelledby="oncall-h">
<div class="oncall-top"><h3 id="oncall-h">${esc(t.title)}</h3><a href="${esc(t.more[1])}"${ext(t.more[1])}>${esc(t.more[0])}</a></div>
<ul>
${t.people.map(([name, role, img, alt, w, h]) => `<li${name === t.lead ? ' class="lead"' : ''}><span class="ph"><img src="assets/images/team/${esc(img)}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async"></span><b>${esc(name)}</b><small>${esc(role)}</small></li>`).join('\n')}
</ul>
</aside>
</div>
</section>`;
  const main = document.querySelector('main');
  if (main) main.insertAdjacentHTML('beforeend', html); else el.insertAdjacentHTML('beforebegin', html);
}

function footer() {
  const el = document.querySelector('[data-site-footer]');
  if (!el) return;
  const f = SITE.footer;
  callout(el);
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

window.SiteLayout = { header, footer };
})();
