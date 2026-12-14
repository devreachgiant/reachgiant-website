/* ===== Blog page: builds the whole article list from assets/data/blog-posts.js =====
   To add a post, add one line to that file. This script does the rest:
   - the hero's "latest" stack (newest three posts)
   - the topic filters with counts, the search box and the "Show more" button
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
  if (!w || !/website-files\.com/.test(src) || /\.svg$/i.test(src)) return src;
  return src.replace(/(\.(?:png|jpe?g|webp))$/i, '-p-' + w + '$1');
};
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : ''; };
const meta = p => [p.date ? `<time datetime="${esc(p.date)}">${esc(nice(p.date))}</time>` : '', p.author ? 'by ' + esc(p.author) : ''].filter(Boolean).join(' · ');
const ARR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
/* if a smaller copy is missing, fall back to the full-size image once */
const NOIMG = '<span class="bl-noimg" aria-hidden="true"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></span>';
const imgTag = (p, w, extra) => !p.image ? NOIMG : `<img src="${esc(img(p, w))}" data-full="${esc(p.image || '')}" alt="" loading="lazy" decoding="async"${extra || ''} onerror="if(this.dataset.full&&this.src!==this.dataset.full){this.src=this.dataset.full}else{this.closest('[data-ph]')&&this.closest('[data-ph]').classList.add('noimg')}">`;

const $ = s => document.querySelector(s);
const grid = $('#blGrid'), feat = $('#blFeat'), more = $('#blMore'), count = $('#blCount'), empty = $('#blEmpty');
const chips = $('#blTopics'), q = $('#blQ'), qx = $('#blQx'), stack = $('#blStack'), total = $('#blTotal');

/* ---------- state from the address ---------- */
const params = new URLSearchParams(location.search);
let topic = TOPICS.some(t => t[0] === params.get('topic')) ? params.get('topic') : 'all';
let query = (params.get('q') || '').trim();
let shown = PAGE;
q.value = query; qx.hidden = !query;
const save = () => {
  const p = new URLSearchParams();
  if (topic !== 'all') p.set('topic', topic);
  if (query) p.set('q', query);
  const s = p.toString();
  history.replaceState(null, '', location.pathname + (s ? '?' + s : '') + location.hash);
};

/* ---------- hero: the latest three posts, the front one cycles to the back ---------- */
if (total) total.textContent = POSTS.length;
const latest = $('#blLatest'), tn = $('#blTopicsN');
if (latest && POSTS[0]) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(POSTS[0].date || ''); latest.textContent = m ? MONTHS[+m[2] - 1].slice(0, 3) + ' ' + (+m[3]) : ''; }
if (tn) tn.textContent = new Set(POSTS.map(p => p._t)).size;
if (stack && POSTS.length) {
  const top3 = POSTS.slice(0, 3);
  stack.innerHTML = top3.map((p, i) => `
    <a class="st-card" href="${esc(url(p))}" style="--k:${i}" data-ph>
      <span class="st-img">${imgTag(p, 800)}</span>
      <span class="st-body"><small><i></i>${esc(topicName(p._t))}${p.date ? ' · ' + esc(nice(p.date)) : ''}</small><b>${esc(p.title)}</b><em>Read the article ${ARR}</em></span>
    </a>`).join('');
  const cards = [...stack.children];
  let order = cards.map((_, i) => i), timer;
  const place = () => order.forEach((c, k) => { cards[c].style.setProperty('--k', k); cards[c].tabIndex = k === 0 ? 0 : -1; cards[c].setAttribute('aria-hidden', k === 0 ? 'false' : 'true'); });
  place();
  const step = () => { order.push(order.shift()); place(); };
  const start = () => { if (!reduce && cards.length > 1) { clearInterval(timer); timer = setInterval(step, 4200); } };
  stack.addEventListener('mouseenter', () => clearInterval(timer));
  stack.addEventListener('mouseleave', start);
  stack.addEventListener('focusin', () => clearInterval(timer));
  start();
  /* the stack leans toward the pointer */
  if (!reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => { cx += (tx - cx) * .08; cy += (ty - cy) * .08; stack.style.setProperty('--rx', cy.toFixed(3)); stack.style.setProperty('--ry', cx.toFixed(3)); raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(loop) : 0; };
    stack.parentElement.addEventListener('pointermove', e => { const r = stack.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if (!raf) raf = requestAnimationFrame(loop); });
    stack.parentElement.addEventListener('pointerleave', () => { tx = ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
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
  topic = b.dataset.t; shown = PAGE; markChips(); moveInd(); save(); render(true);
  b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
});
addEventListener('resize', moveInd);

/* ---------- search ---------- */
let qt;
q.addEventListener('input', () => {
  qx.hidden = !q.value;
  clearTimeout(qt);
  qt = setTimeout(() => { query = q.value.trim(); shown = PAGE; save(); render(true); }, 180);
});
q.addEventListener('keydown', e => { if (e.key === 'Escape' && q.value) { q.value = ''; q.dispatchEvent(new Event('input')); } });
qx.addEventListener('click', () => { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
$('#blReset').addEventListener('click', () => { q.value = ''; qx.hidden = true; query = ''; topic = 'all'; shown = PAGE; markChips(); moveInd(); save(); render(true); });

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
  const showFeat = topic === 'all' && !query && hits.length > 0;
  const rest = showFeat ? hits.slice(1) : hits;
  const draw = () => {
    feat.innerHTML = showFeat ? featured(hits[0]) : '';
    feat.hidden = !showFeat;
    grid.innerHTML = rest.slice(0, shown).map(card).join('');
    const left = rest.length - Math.min(shown, rest.length);
    more.hidden = left <= 0;
    more.querySelector('span').textContent = left > 0 ? `Show more articles (${left} left)` : '';
    empty.hidden = hits.length > 0;
    count.textContent = hits.length
      ? `Showing ${Math.min(hits.length, (showFeat ? 1 : 0) + Math.min(shown, rest.length))} of ${hits.length} article${hits.length === 1 ? '' : 's'}` +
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

more.addEventListener('click', () => {
  const before = grid.children.length;
  shown += PAGE; render(false, before);
  const next = grid.children[before]; if (next) next.querySelector('a').focus({ preventScroll: true });
});

markChips(); render(false);
requestAnimationFrame(moveInd);
document.fonts && document.fonts.ready.then(moveInd);
}
