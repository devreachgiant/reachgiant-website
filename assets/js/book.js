/* ===== Book a meeting page: hero tilt, things that appear as you scroll, the 45-minute progress ring and the calendar. ===== */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* hero: the booking scene leans a little toward the pointer */
const hero = $('.bhero'), tilt = $('.bs-tilt');
if (hero && tilt && !reduce && matchMedia('(hover:hover)').matches) {
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    tilt.style.setProperty('--rx', (x * 9).toFixed(2) + 'deg');
    tilt.style.setProperty('--ry', (-y * 7).toFixed(2) + 'deg');
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { tilt.style.setProperty('--rx', '0deg'); tilt.style.setProperty('--ry', '0deg'); });
}

/* team cards and steps appear as they come into view; the cards also follow the pointer with a soft light */
const seen = $$('.bp, .bstep');
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  seen.forEach(el => io.observe(el));
} else seen.forEach(el => el.classList.add('in'));

/* team panels: hover or focus opens one; left alone, they open in turn */
const stage = $('#btStage'), panels = $$('.bp', stage || document);
if (stage && panels.length) {
  const AUTO = 5500, narrow = matchMedia('(max-width:1000px)');
  let cur = 0, timer = null, inView = false, held = false;
  stage.style.setProperty('--auto', AUTO + 'ms');
  const open = i => { cur = i; panels.forEach((p, k) => p.classList.toggle('is-open', k === i)); };
  const stop = () => { clearInterval(timer); timer = null; stage.classList.remove('auto'); };
  const run = () => {
    stop();
    if (reduce || narrow.matches || held || !inView) return;
    stage.classList.add('auto');
    timer = setInterval(() => { open((cur + 1) % panels.length); stage.classList.remove('auto'); void stage.offsetWidth; stage.classList.add('auto'); }, AUTO);
  };
  panels.forEach((p, i) => {
    p.addEventListener('pointerenter', () => { if (!narrow.matches) { held = true; open(i); run(); } });
    p.addEventListener('focus', () => { if (!narrow.matches) { held = true; open(i); run(); } });
    p.addEventListener('click', () => open(i));
  });
  stage.addEventListener('pointerleave', () => { held = false; run(); });
  stage.addEventListener('focusout', e => { if (!stage.contains(e.relatedTarget)) { held = false; run(); } });
  narrow.addEventListener('change', run);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { inView = es.some(e => e.isIntersecting); run(); }, { threshold: .35 }).observe(stage);
  }
}

/* "45 minutes": the ring fills and the steps light up as you scroll down the list */
const plan = $('.bplan'), list = $('#bsteps'), cap = $('#bringCap');
if (plan && list) {
  const steps = $$('.bstep', list);
  let last = -1;
  const update = () => {
    const r = list.getBoundingClientRect(), mid = innerHeight * .55;
    const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
    plan.style.setProperty('--p', p.toFixed(4));
    let on = 0;
    steps.forEach((s, i) => { const on_ = s.getBoundingClientRect().top < mid; s.classList.toggle('on', on_); if (on_) on = i; });
    if (on !== last && cap) {
      last = on;
      cap.classList.add('sw');
      setTimeout(() => { cap.textContent = steps[on].dataset.name; cap.classList.remove('sw'); }, 220);
    }
  };
  addEventListener('scroll', update, { passive: true }); addEventListener('resize', update, { passive: true }); update();
}

/* calendar: it only loads when the section comes near, so the page opens fast */
const cal = $('.bcal');
if (cal) {
  const frame = $('iframe', cal);
  const load = () => {
    if (frame.src) return;
    const red = (getComputedStyle(document.documentElement).getPropertyValue('--red') || '#D91F0F').trim().replace('#', '').toLowerCase();
    frame.addEventListener('load', () => cal.classList.add('rdy'), { once: true });
    frame.src = cal.dataset.cal + '?embed_domain=' + encodeURIComponent(location.hostname || 'www.reachgiant.com') +
      '&embed_type=Inline&hide_gdpr_banner=1&primary_color=' + red;
  };
  /* Calendly tells the page how tall its calendar is, so the frame grows to fit and never shows its own scrollbar */
  addEventListener('message', e => {
    if (e.source !== frame.contentWindow || !e.data || e.data.event !== 'calendly.page_height') return;
    const h = parseInt(e.data.payload && e.data.payload.height, 10);
    if (h > 300) { frame.style.height = h + 'px'; cal.style.minHeight = h + 'px'; }
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '700px 0px' });
    io.observe(cal);
  } else load();
  $$('a[href="#book"]').forEach(a => a.addEventListener('click', load));
}
}
