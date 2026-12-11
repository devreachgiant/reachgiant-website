/* ===== Single industry pages (industries/*.html) =====
   - cards, lists and steps rise into view as you scroll
   - a red glow follows the pointer across the cards
   - the process line fills as you scroll and each step lights up
   - FAQ answers open and close smoothly
   - the hero picture leans towards the pointer, and its play button loads the intro video
   Nothing moves when the visitor has asked for reduced motion; the content reads fully without any of it. */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---- intro video: the YouTube player is only loaded when someone presses play ---- */
$('.ip-scene').forEach(scene => {
  const btn = scene.querySelector('.ip-play');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.className = 'ip-frame';
    f.title = scene.dataset.title || 'ReachGiant video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.src = 'https://www.youtube.com/embed/' + scene.dataset.vid + '?autoplay=1&rel=0&modestbranding=1';
    scene.appendChild(f);
    scene.classList.add('playing');
    scene.style.transform = 'none';
  });
});

/* ---- FAQ ---- */
$('.ip-q').forEach(q => {
  const b = q.querySelector('button');
  b.addEventListener('click', () => {
    const open = q.classList.toggle('open');
    b.setAttribute('aria-expanded', open);
  });
});

/* ---- pointer effects (mouse only) ---- */
if (!reduce && matchMedia('(hover:hover) and (min-width:1001px)').matches) {
  $('.ip-card').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  const hero = document.querySelector('.ip-hero');
  const scene = document.querySelector('.ip-scene');
  if (hero && scene) {
    hero.addEventListener('pointermove', e => {
      if (scene.classList.contains('playing')) return;
      const r = hero.getBoundingClientRect();
      scene.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      scene.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    hero.addEventListener('pointerleave', () => { scene.style.setProperty('--px', 0); scene.style.setProperty('--py', 0); });
  }
}

if (reduce) {
  $('.ip-step').forEach(s => s.classList.add('on'));
  return;
}

/* ---- things rise in as they arrive ---- */
const rise = [
  '.ip-note', '.ip-read li', '.ip-card', '.ip-pts li', '.ip-bul li', '.ip-ai-line', '.ip-node', '.ip-fix-list li',
  '.ip-step', '.ip-q', '.ip-link-card', '.ip-all'
].join(',');
const items = $(rise).filter(el => !el.closest('.ip-hero'));
items.forEach(el => {
  const sibs = [...el.parentElement.children].filter(n => n.matches(rise));
  el.style.setProperty('--i', Math.min(sibs.indexOf(el), 7));
  el.classList.add('ip-r');
});
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
items.forEach(el => io.observe(el));

/* ---- process line + closing mark follow the scroll ---- */
const tl = document.querySelector('.ip-tl');
const steps = $('.ip-step');
const end = null;
const read = document.querySelector('.ip-read');
let tick = false;
const frame = () => {
  tick = false;
  if (tl) {
    const r = tl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / r.height));
    tl.style.setProperty('--p', p.toFixed(4));
    steps.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top < innerHeight * .62));
  }
  if (read) {
    const r = read.getBoundingClientRect();
    read.style.setProperty('--rp', Math.max(0, Math.min(1, (innerHeight * .7 - r.top) / r.height)).toFixed(3));
  }
  if (end) {
    const r = end.getBoundingClientRect();
    end.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight + r.height))).toFixed(3));
  }
};
const on = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
addEventListener('scroll', on, { passive: true });
addEventListener('resize', on, { passive: true });
frame();
})();
