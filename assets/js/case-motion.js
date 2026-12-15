/* =========================================================
   ReachGiant  |  assets/js/case-motion.js
   Motion for case study pages. The page reads fully without it:
   hidden starting states only apply when <html> has .csm, which
   the inline head script sets unless reduced motion is on.
   ========================================================= */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('csm')) return;
  var fine = matchMedia('(pointer:fine)').matches;

  /* 1. Scroll reveals: [data-rv] items rise (or wipe open for data-rv="clip").
        Items that arrive together are staggered. */
  var items = [].slice.call(document.querySelectorAll('[data-rv]'));
  function finish(el) { el.classList.add('cs-done'); el.style.removeProperty('--dl'); }
  /* A fully clipped element has no visible area, so IntersectionObserver
     never reports it. Clip items are watched through their parent row. */
  var targets = new Map();
  items.forEach(function (el) {
    var t = el.dataset.rv === 'clip' ? el.parentElement : el;
    if (!targets.has(t)) targets.set(t, []);
    targets.get(t).push(el);
  });
  var io = new IntersectionObserver(function (entries) {
    var batch = [];
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      batch = batch.concat(targets.get(e.target).filter(function (el) { return !el.classList.contains('cs-in'); }));
    });
    batch.sort(function (a, b) { var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return ra.top - rb.top || ra.left - rb.left; });
    batch.forEach(function (el, n) {
      var delay = Math.min(n, 6) * 110;
      el.style.setProperty('--dl', delay + 'ms');
      el.classList.add('cs-in');
      setTimeout(function () { finish(el); }, delay + (el.dataset.rv === 'clip' ? 1700 : 1300));
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  targets.forEach(function (_, t) { io.observe(t); });

  /* 2. Cover image drifts and settles as the page scrolls; hero glow follows. */
  var cover = document.querySelector('.cs-cover'), glow = document.querySelector('.cs-glow'), ticking = false;
  function onScroll() {
    ticking = false;
    var p = Math.min(1, Math.max(0, scrollY / innerHeight));
    if (cover) { cover.style.setProperty('--cy', (p * -36).toFixed(1) + 'px'); cover.style.setProperty('--cs', (1 + p * .035).toFixed(4)); }
    if (glow) glow.style.setProperty('--go', (1 - p * .6).toFixed(3));
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  if (!fine) return;

  /* 3. Spotlight that follows the pointer on the AI cards and the delivered card. */
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.cs-ai li, .cs-note');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* 4. Red buttons lean gently toward the pointer. */
  [].slice.call(document.querySelectorAll('.cs-mag, .cta .btn-red')).forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      var x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      b.style.transform = 'translate(' + (x * 10).toFixed(1) + 'px,' + (y * 8).toFixed(1) + 'px)';
    });
    b.addEventListener('pointerleave', function () { b.style.transform = ''; });
  });

  /* 5. Hero glow eases toward the pointer. */
  var hero = document.querySelector('.cs-hero');
  if (hero && glow) {
    var tx = 0, x = 0, raf = 0;
    function loop() { x += (tx - x) * .06; glow.style.setProperty('--gx', x.toFixed(2) + '%'); raf = Math.abs(tx - x) > .05 ? requestAnimationFrame(loop) : 0; }
    hero.addEventListener('pointermove', function (e) { tx = (e.clientX / innerWidth - .5) * 24; if (!raf) raf = requestAnimationFrame(loop); });
    hero.addEventListener('pointerleave', function () { tx = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }
})();
