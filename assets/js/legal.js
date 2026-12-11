/* ===== Legal pages: reading progress, "On this page" tracking, section reveals, hero tilt ===== */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const doc = document.querySelector('.legal');
const secs = [...document.querySelectorAll('.lsec')];
const links = [...document.querySelectorAll('.toc a')];
const ind = document.querySelector('.toc .ind');
const bar = document.querySelector('.lprog');

/* reading progress: 0 at the top of the document, 1 at its end */
let ticking = false;
function progress() {
  ticking = false;
  if (!doc || !bar) return;
  const r = doc.getBoundingClientRect(), vh = innerHeight;
  const p = Math.max(0, Math.min(1, (vh * .35 - r.top) / Math.max(1, r.height - vh * .5)));
  bar.style.setProperty('--p', p.toFixed(4));
}

/* the section nearest the top third of the window is "current" */
let current = -1;
function spy() {
  const line = innerHeight * .33;
  let i = 0;
  secs.forEach((s, k) => { if (s.getBoundingClientRect().top <= line) i = k; });
  if (i === current) return;
  current = i;
  secs.forEach((s, k) => s.classList.toggle('on', k === i));
  links.forEach((a, k) => {
    a.classList.toggle('on', k === i);
    if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  });
  const a = links[i];
  if (!a) return;
  if (ind && ind.offsetParent) {
    ind.style.setProperty('--y', a.offsetTop + 'px');
    ind.style.setProperty('--h', a.offsetHeight + 'px');
  }
  /* on phones the list is a sideways row: keep the current item in view */
  const row = a.closest('ol');
  if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
}

addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { progress(); spy(); }); } }, { passive: true });
addEventListener('resize', () => { current = -1; progress(); spy(); });
progress(); spy();

/* sections rise in as they arrive from below (same motion as the rest of the site) */
if (!reduce && 'IntersectionObserver' in window) {
  let first = true;
  const io = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target, top = e.boundingClientRect.top; io.unobserve(el);
      if ((first && top < innerHeight) || top < 0) return;
      el.style.setProperty('--rd', Math.min(n++, 4) * 80 + 'ms');
      el.classList.add('rv');
      el.addEventListener('animationend', ev => { if (ev.target === el && ev.animationName === 'rv') { el.classList.remove('rv'); el.style.removeProperty('--rd'); } });
    });
    first = false;
  }, { rootMargin: '0px 0px 60px 0px' });
  secs.forEach(s => io.observe(s));
}

/* hero visual leans toward the pointer */
const vis = document.querySelector('.lvis'), inner = vis && vis.querySelector('.lvis-in');
if (vis && inner && !reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const hero = vis.closest('.hero');
  hero.addEventListener('pointermove', e => {
    const r = vis.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    inner.style.setProperty('--rx', (x * 14).toFixed(2) + 'deg');
    inner.style.setProperty('--ry', (-y * 12).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', () => { inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg'); });
}
}
