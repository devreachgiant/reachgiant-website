/* ===== Blog page: builds the whole article list from assets/data/blog-posts.js =====
   To add a post, add one line to that file. This script does the rest:
   - the hero's topic map (each topic with its article count)
   - the topic filters with counts, the search box and the numbered pages
   - the featured (newest) post and the card grid
   Topic and search are kept in the address (blog?topic=seo&q=sitemap) so a filtered list can be shared. */
{
/* Newest first. A post without a date keeps its place in the list: it sorts with the post just above it. */
const POSTS = (() => {
  let last = '9999-12-31';
  const all = (window.BLOG_POSTS || []).map((p, i) => { if (p.date) last = p.date; return Object.assign({}, p, { _d: p.date || last, _i: i }); });
  return all.sort((a, b) => b._d.localeCompare(a._d) || a._i - b._i);
})();
const SITE = 'https://www.reachgiant.com';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const PAGE = 12;

/* Topics: a post can name its own ("topic": "meta-ads"); otherwise the title decides. First match wins. */
const TOPICS = [
  ['ai',         'AI',             /\b(ai|chatgpt|llms?|gpt|gemini|perplexity|generative|aeo|geo|answer engine|machine learning|automation)\b/i],
  ['google-ads', 'Google Ads',     /google ads|adwords|\bppc\b|pay[- ]per[- ]click|performance max|\bpmax\b|search ads|\bsem\b|youtube ads|quality score|cpc|bidding/i],
  ['meta-ads',   'Meta Ads',       /\bmeta\b|facebook|instagram|social ads|tiktok|retarget|lookalike/i],
  ['web',        'Websites',       /website|web design|web development|landing page|wordpress|shopify|webflow|squarespace|\bux\b|conversion rate|\bcro\b|page speed|core web vitals|mobile[- ]friendly/i],
  ['seo',        'SEO',            /\bseo\b|search engine|google|sitemap|robots|canonical|index|crawl|keyword|backlink|link building|redirect|schema|rank|serp|meta (title|description)|local search|organic/i],
  ['strategy',   'Strategy',       /./],
];
const topicOf = p => p.topic && TOPICS.some(t => t[0] === p.topic) ? p.topic : TOPICS.find(t => t[2].test(p.title))[0];
const topicName = k => (TOPICS.find(t => t[0] === k) || TOPICS[TOPICS.length - 1])[1];
POSTS.forEach(p => { p._t = topicOf(p); p._s = (p.title + ' ' + (p.excerpt || '') + ' ' + topicName(p._t)).toLowerCase(); });

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const url = p => p.url || SITE + '/blog-post/' + p.slug;
/* Webflow keeps smaller copies of each image ("-p-500"); cards load those so the page stays light */
const img = (p, w) => {
  const src = p.image || '';
  // our own uploads: the 720px copy made for cards (assets/images/cards), about a third the size
  const up = /(?:^|\/)assets\/images\/uploads\/([^/?#]+)\.(?:png|jpe?g|webp|avif|gif)$/i.exec(src);
  if (w && up) return src.slice(0, up.index) + (up[0].startsWith('/') ? '/' : '') + 'assets/images/cards/' + up[1] + '.webp';
  if (!w || !/website-files\.com/.test(src) || /\.svg$/i.test(src)) return src;
  return src.replace(/(\.(?:png|jpe?g|webp))$/i, '-p-' + w + '$1');
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : ''; };
const meta = p => [p.date ? `<time datetime="${esc(p.date)}">${esc(nice(p.date))}</time>` : '', p.author ? 'by ' + esc(p.author) : ''].filter(Boolean).join(' · ');
const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
/* if a smaller copy is missing, fall back to the full-size image once */
const NOIMG = '<span class="bl-noimg" aria-hidden="true"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></span>';
const imgTag = (p, w, extra) => !p.image ? NOIMG : `<img src="${esc(img(p, w))}" data-full="${esc(p.image || '')}" alt="" loading="lazy" decoding="async"${extra || ''} onerror="if(this.dataset.full&&this.getAttribute('src')!==this.dataset.full){this.src=this.dataset.full}else if(!(window.rgMediaFallback&&window.rgMediaFallback(this))){this.closest('[data-ph]')&&this.closest('[data-ph]').classList.add('noimg')}">`;

const $ = s => document.querySelector(s);
const grid = $('#blGrid'), feat = $('#blFeat'), pgBox = $('#blPg'), count = $('#blCount'), empty = $('#blEmpty');
const chips = $('#blTopics'), q = $('#blQ'), qx = $('#blQx');

/* ---------- state from the address ---------- */
const params = new URLSearchParams(location.search);
let topic = TOPICS.some(t => t[0] === params.get('topic')) ? params.get('topic') : 'all';
let query = (params.get('q') || '').trim();
let page = Math.max(1, parseInt(params.get('page'), 10) || 1);
q.value = query; qx.hidden = !query;
const save = () => {
  const p = new URLSearchParams();
  if (topic !== 'all') p.set('topic', topic);
  if (query) p.set('q', query);
  if (page > 1) p.set('page', page);
  const s = p.toString();
  history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
};

/* hero: a topic map. Each topic sits on an orbit around the hub; one lights up at a time
   and a pulse runs out to it along its line. Click a topic to filter. */
const orbit = $('#blOrbit');
if (orbit && POSTS.length) {
  const ICON = {
    seo: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M7.5 12l2-2 1.5 1.5L13.5 9"/>',
    ai: '<rect x="6" y="6" width="12" height="12" rx="2.5"/><path d="M9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5M9.5 14.5l1.5-5 1.5 5M10 13h2M14.8 9.5v5"/>',
    'google-ads': '<path d="M3 10.5v3a1 1 0 001 1h2.5l7 4.5V5L6.5 9.5H4a1 1 0 00-1 1zM17 9.5a3.5 3.5 0 010 5M19.5 7a7 7 0 010 10"/>',
    'meta-ads': '<path d="M3 15.5c0-4.5 2-8 4.3-8 3.2 0 5.4 9 9.4 9 2 0 3.3-1.7 3.3-4.2 0-2.8-1.5-4.8-3.4-4.8-3.4 0-5.3 8.5-9.4 8.5C5 16 3 16.2 3 15.5z"/>',
    web: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01M8 13l-2 2 2 2M16 13l2 2-2 2M13 12.5l-2 5"/>',
    strategy: '<path d="M6 20a2 2 0 100-4 2 2 0 000 4zM18 8a2 2 0 100-4 2 2 0 000 4zM6 16V9.5A3.5 3.5 0 019.5 6H16M18 8v6.5a3.5 3.5 0 01-3.5 3.5H8"/>'
  };
  const cnt = {};
  POSTS.forEach(p => cnt[p._t] = (cnt[p._t] || 0) + 1);
  const tops = TOPICS.filter(t => cnt[t[0]]);
  const n = tops.length, R = 41, lines = $('#boLines');
  let html = '', svg = '';
  tops.forEach(([k, name], i) => {
    const a = (-90 + i * 360 / n) * Math.PI / 180, x = Math.cos(a) * R, y = Math.sin(a) * R;
    const ux = Math.cos(a), uy = Math.sin(a), r1 = 34, r2 = 71, f = v => v.toFixed(1);
    svg += `<line class="bo-ln" x1="${f(ux * r1)}" y1="${f(uy * r1)}" x2="${f(ux * r2)}" y2="${f(uy * r2)}"/>` +
           `<line class="bo-hl" pathLength="1" x1="${f(ux * r1)}" y1="${f(uy * r1)}" x2="${f(ux * r2)}" y2="${f(uy * r2)}"/>` +
           `<circle class="bo-pulse" r="2" cx="0" cy="0" style="--sx:${f(ux * r1)}px;--sy:${f(uy * r1)}px;--ex:${f(ux * r2)}px;--ey:${f(uy * r2)}px"/>`;
    html += `<a class="bo-node" href="blog?topic=${k}" data-t="${k}" style="--x:${x.toFixed(2)}%;--y:${y.toFixed(2)}%;--i:${i}">
      <i aria-hidden="true"><svg viewBox="0 0 24 24">${ICON[k] || ICON.strategy}</svg></i><b>${esc(name)}</b><small>${cnt[k]} articles</small></a>`;
  });
  lines.innerHTML = svg;
  orbit.insertAdjacentHTML('beforeend', html);
  const nodes = [...orbit.querySelectorAll('.bo-node')], lns = [...lines.querySelectorAll('.bo-hl')], pls = [...lines.querySelectorAll('.bo-pulse')];
  let cur = -1, timer;
  const show = i => {
    if (i === cur) return; cur = i;
    nodes.forEach((el, k) => el.classList.toggle('on', k === i));
    lns.forEach((el, k) => el.classList.toggle('on', k === i));
    pls.forEach((el, k) => { el.classList.remove('go'); if (k === i) { void el.getBoundingClientRect(); el.classList.add('go'); } });
    orbit.style.setProperty('--hue', i);
  };
  const start = () => { clearInterval(timer); if (reduce) return; timer = setInterval(() => show((cur + 1) % n), 2600); };
  setTimeout(() => { show(0); start(); }, 1600);
  nodes.forEach((el, i) => {
    el.addEventListener('mouseenter', () => { clearInterval(timer); show(i); });
    el.addEventListener('focus', () => { clearInterval(timer); show(i); });
    el.addEventListener('click', e => {
      const b = chips && chips.querySelector(`[data-t="${tops[i][0]}"]`);
      if (!b) return;
      e.preventDefault(); b.click();
      const target = document.getElementById('posts'); if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  orbit.addEventListener('mouseleave', start);
  /* the map leans toward the pointer */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, f = 0;
    const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; orbit.style.setProperty('--rx', cy.toFixed(3)); orbit.style.setProperty('--ry', cx.toFixed(3)); f = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(loop) : 0; };
    orbit.addEventListener('pointermove', e => { const r = orbit.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if (!f) f = requestAnimationFrame(loop); });
    orbit.addEventListener('pointerleave', () => { tx = ty = 0; if (!f) f = requestAnimationFrame(loop); });
  }
}

/* ---------- topic filters with counts and a sliding highlight ---------- */
const counts = { all: POSTS.length };
POSTS.forEach(p => counts[p._t] = (counts[p._t] || 0) + 1);
/* biggest topics first, so the main ones are visible without scrolling the row; Strategy (everything else) goes last */
const list = [['all', 'All articles']].concat(TOPICS.filter(t => counts[t[0]]).sort((a, b) => (a[0] === 'strategy') - (b[0] === 'strategy') || counts[b[0]] - counts[a[0]]).map(t => [t[0], t[1]]));
chips.innerHTML = '<i class="bl-ind" aria-hidden="true"></i>' + list.map(([k, n]) =>
  `<button type="button" data-t="${k}" aria-pressed="false">${esc(n)}<span>${counts[k]}</span></button>`).join('');
const ind = chips.querySelector('.bl-ind');
const moveInd = () => {
  const b = chips.querySelector(`[data-t="${topic}"]`); if (!b) return;
  ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`;
  ind.style.height = b.offsetHeight + 'px'; ind.style.top = b.offsetTop + 'px';
};
const markChips = () => chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === topic));
chips.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.dataset.t === topic) return;
  topic = b.dataset.t; page = 1; markChips(); moveInd(); save(); render(true);
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
});
addEventListener('resize', moveInd);

/* The row of topics scrolls sideways when it is wider than the bar: the mouse wheel and dragging move it
   (touch already does), and a soft fade at an edge shows there is more. */
const fades = () => {
  const max = chips.scrollWidth - chips.clientWidth;
  chips.style.setProperty('--fl', max > 2 && chips.scrollLeft > 2 ? '36px' : '0px');
  chips.style.setProperty('--fr', max > 2 && chips.scrollLeft < max - 2 ? '36px' : '0px');
};
chips.addEventListener('scroll', fades, { passive: true });
addEventListener('resize', fades);
chips.addEventListener('wheel', e => {
  const max = chips.scrollWidth - chips.clientWidth;
  if (max <= 2 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const next = Math.max(0, Math.min(max, chips.scrollLeft + e.deltaY));
  if (next === chips.scrollLeft) return;      // at an end: let the page scroll on
  e.preventDefault(); chips.scrollLeft = next; fades();
}, { passive: false });
let drag = null, moved = false;
chips.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { drag = { x: e.clientX, s: chips.scrollLeft }; moved = false; } });
addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x;
  if (Math.abs(dx) > 4) { moved = true; chips.classList.add('drag'); }
  if (moved) { chips.scrollLeft = drag.s - dx; fades(); }
});
addEventListener('pointerup', () => { drag = null; chips.classList.remove('drag'); });
chips.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; } }, true);
fades(); setTimeout(fades, 300);

/* ---------- search ---------- */
let qt;
q.addEventListener('input', () => {
  qx.hidden = !q.value;
  clearTimeout(qt);
  qt = setTimeout(() => { query = q.value.trim(); page = 1; save(); render(true); }, 180);
});
q.addEventListener('keydown', e => { if (e.key === 'Escape' && q.value) { q.value = ''; q.dispatchEvent(new Event('input')); } });
qx.addEventListener('click', () => { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
$('#blReset').addEventListener('click', () => { q.value = ''; qx.hidden = true; query = ''; topic = 'all'; page = 1; markChips(); moveInd(); save(); render(true); });

/* ---------- cards ---------- */
const mark = s => {
  const t = esc(s); if (!query) return t;
  const words = query.toLowerCase().split(/\s+/).filter(w => w.length > 1).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return words.length ? t.replace(new RegExp('(' + words.join('|') + ')', 'gi'), '<mark>$1</mark>') : t;
};
const card = (p, i) => `
  <li class="bl-card" style="--i:${i % PAGE}">
    <a href="${esc(url(p))}" data-ph>
      <span class="bl-img">${imgTag(p, 500)}<span class="bl-tag">${esc(topicName(p._t))}</span></span>
      <span class="bl-body">
        <b class="bl-title">${mark(p.title)}</b>
        ${p.excerpt ? `<span class="bl-ex">${mark(p.excerpt)}</span>` : ''}
        <span class="bl-meta">${meta(p)}</span>
        <span class="bl-go">Read the article<i>${ARR}</i></span>
      </span>
    </a>
  </li>`;
const featured = p => `
  <a class="bl-fcard" href="${esc(url(p))}" data-ph>
    <span class="bl-fimg">${imgTag(p, 1080)}</span>
    <span class="bl-fbody">
      <span class="bl-new"><i></i>Latest article</span>
      <span class="bl-tag">${esc(topicName(p._t))}</span>
      <b class="bl-ftitle">${esc(p.title)}</b>
      ${p.excerpt ? `<span class="bl-ex">${esc(p.excerpt)}</span>` : ''}
      <span class="bl-meta">${meta(p)}</span>
      <span class="btn btn-red">Read the article ${ARR}</span>
    </span>
  </a>`;

/* cards rise in as they scroll into view */
const io = !reduce && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); }
}), { rootMargin: '0px 0px -8% 0px' }) : null;
const watch = els => els.forEach(el => io ? io.observe(el) : el.classList.add('in'));

/* a soft red light follows the pointer across a card */
document.addEventListener('pointermove', e => {
  const a = e.target.closest && e.target.closest('.bl-card a, .bl-fcard'); if (!a) return;
  const r = a.getBoundingClientRect();
  a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });

let busy = 0;
function render(animate, keep) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = POSTS.filter(p => (topic === 'all' || p._t === topic) && words.every(w => p._s.includes(w)));
  // the big featured card is the newest post, on page 1 of "All" only
  const hitsFeat = topic === 'all' && !query && hits.length > 0;
  const rest = hitsFeat ? hits.slice(1) : hits;
  const pages = Math.max(1, Math.ceil(rest.length / PAGE));
  if (page > pages) { page = pages; save(); }
  const showFeat = hitsFeat && page === 1;
  const from = (page - 1) * PAGE, to = Math.min(rest.length, page * PAGE);
  const draw = () => {
    feat.innerHTML = showFeat ? featured(hits[0]) : '';
    feat.hidden = !showFeat;
    grid.innerHTML = rest.slice(from, to).map(card).join('');
    pager(pages);
    empty.hidden = hits.length > 0;
    count.textContent = hits.length
      ? `Showing ${pages === 1 ? hits.length : (hitsFeat ? (page === 1 ? 1 : from + 2) : from + 1) + '–' + (hitsFeat ? to + 1 : to)} of ${hits.length} article${hits.length === 1 ? '' : 's'}` +
        (topic !== 'all' ? ` in ${topicName(topic)}` : '') + (query ? ` for “${query}”` : '')
      : '';
    const kids = [...grid.children];
    kids.slice(0, keep || 0).forEach(el => el.classList.add('in', 'now'));
    watch(kids.slice(keep || 0));
    if (showFeat) watch([feat.firstElementChild]);
  };
  if (animate && !reduce) {
    const id = ++busy;
    grid.classList.add('swap'); feat.classList.add('swap');
    setTimeout(() => { if (id !== busy) return; draw(); grid.classList.remove('swap'); feat.classList.remove('swap'); }, 220);
  } else draw();
}

/* ---------- numbered pages ---------- */
const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d ? 'M5 12h14M13 6l6 6-6 6' : 'M19 12H5M11 6l-6 6 6 6'}"/></svg>`;
function pager(pages) {
  pgBox.hidden = pages <= 1;
  if (pages <= 1) { pgBox.innerHTML = ''; return; }
  const nums = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1 || (page <= 3 && i <= 4) || (page >= pages - 2 && i >= pages - 3)) nums.push(i);
  let html = '', last = 0;
  nums.forEach(i => {
    if (i - last > 1) html += '<span class="bl-pgdots" aria-hidden="true">…</span>';
    html += i === page ? `<span class="bl-pgn on" aria-current="page">${i}</span>` : `<a class="bl-pgn" href="?${link(i)}" data-pg="${i}" aria-label="Page ${i}">${i}</a>`;
    last = i;
  });
  pgBox.innerHTML = `<a class="bl-pgarr${page === 1 ? ' off' : ''}" href="?${link(page - 1)}" data-pg="${page - 1}" aria-label="Previous page"${page === 1 ? ' aria-disabled="true" tabindex="-1"' : ''}>${arrow(0)}<span>Previous</span></a>
    <span class="bl-pgnums">${html}</span>
    <a class="bl-pgarr${page === pages ? ' off' : ''}" href="?${link(page + 1)}" data-pg="${page + 1}" aria-label="Next page"${page === pages ? ' aria-disabled="true" tabindex="-1"' : ''}><span>Next</span>${arrow(1)}</a>`;
}
const link = n => { const p = new URLSearchParams(); if (topic !== 'all') p.set('topic', topic); if (query) p.set('q', query); if (n > 1) p.set('page', n); return p.toString(); };
pgBox.addEventListener('click', e => {
  const a = e.target.closest('[data-pg]'); if (!a) return;
  e.preventDefault();
  const n = +a.dataset.pg; if (a.classList.contains('off') || n === page || n < 1) return;
  page = n; save(); render(true);
  const top = count; // just above the list; the search bar stays stuck at the top
  scrollTo({ top: top.getBoundingClientRect().top + scrollY - 140, behavior: reduce ? 'auto' : 'smooth' });
});

markChips(); render(false);
/* a newer list from the admin (assets/js/live-blog.js): update the cards in place, no page reload,
   so pictures that are already loading are not thrown away and fetched again */
addEventListener('rg:blog-update', e => {
  const raw = Array.isArray(e.detail) ? e.detail : null; if (!raw || !raw.length) return;
  let last = '9999-12-31';
  const next = raw.map((p, i) => { if (p.date) last = p.date; return Object.assign({}, p, { _d: p.date || last, _i: i }); })
    .sort((a, b) => b._d.localeCompare(a._d) || a._i - b._i);
  next.forEach(p => { p._t = topicOf(p); p._s = (p.title + ' ' + (p.excerpt || '') + ' ' + topicName(p._t)).toLowerCase(); });
  POSTS.length = 0; next.forEach(p => POSTS.push(p));
  Object.keys(counts).forEach(k => delete counts[k]); counts.all = POSTS.length;
  POSTS.forEach(p => counts[p._t] = (counts[p._t] || 0) + 1);
  chips.querySelectorAll('button').forEach(b => { const n = b.querySelector('span'); if (n) n.textContent = counts[b.dataset.t] || 0; });
  render(false, true);
});
requestAnimationFrame(moveInd);
document.fonts && document.fonts.ready.then(moveInd);
}
