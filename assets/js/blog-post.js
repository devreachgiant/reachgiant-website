/* ===== Blog article pages (blog/<slug>.html, made by tools/build.js) ===== */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* "Keep reading" cards rise in as they scroll into view */
const cards = [...document.querySelectorAll('.ba-more .bl-card')];
if (reduce || !('IntersectionObserver' in window)) cards.forEach(c => c.classList.add('in'));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -8% 0px' });
  cards.forEach(c => io.observe(c));
}

/* soft light that follows the pointer on the cards */
cards.forEach(c => { const a = c.querySelector('a'); a && a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(); a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });

/* headings, pictures and quotes in the article fade up as you read */
const parts = [...document.querySelectorAll('.ba-body > *')];
if (!reduce && 'IntersectionObserver' in window) {
  parts.forEach(el => el.classList.add('ba-r'));
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io2.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -6% 0px' });
  parts.forEach(el => io2.observe(el));
}

/* reading progress line under the header */
const bar = document.createElement('div'); bar.className = 'ba-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
const body = document.getElementById('ba-body');
const prog = () => { if (!body) return; const r = body.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / r.height)); bar.style.transform = 'scaleX(' + p + ')'; };
addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog); prog();

/* "Copy link" button */
const share = document.querySelector('[data-share]');
share && share.addEventListener('click', async () => {
  const label = share.querySelector('span'); const was = label.textContent;
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: document.title, url: location.href }); return; }
    await navigator.clipboard.writeText(location.href); label.textContent = 'Link copied';
  } catch (e) { label.textContent = 'Copy the address bar'; }
  setTimeout(() => { label.textContent = was; }, 2200);
});
})();
