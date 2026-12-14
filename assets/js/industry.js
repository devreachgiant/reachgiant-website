/* ===== Single industry pages (industries/*.html) =====
   - cards, lists and steps rise into view as you scroll
   - a red glow follows the pointer across the cards
   - the process line fills as you scroll and each step lights up
   - FAQ answers open and close smoothly
   - the hero picture leans towards the pointer; "Watch the intro" plays the video in a popup
   Nothing moves when the visitor has asked for reduced motion; the content reads fully without any of it. */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---- intro video: "Watch the intro" opens a popup; the YouTube player loads only then, and is removed on close ---- */
$('.ip-watch').forEach(btn => {
  let vm = null, last = null;
  const close = () => {
    if (!vm || vm.hidden) return;
    vm.classList.remove('on');
    document.documentElement.classList.remove('ip-vm-lock');
    setTimeout(() => { vm.hidden = true; vm.querySelector('.ip-vm-box').innerHTML = ''; if (last) last.focus(); }, reduce ? 0 : 350);
  };
  btn.addEventListener('click', () => {
    last = btn;
    if (!vm) {
      vm = document.createElement('div');
      vm.className = 'ip-vm'; vm.hidden = true;
      vm.setAttribute('role', 'dialog'); vm.setAttribute('aria-modal', 'true'); vm.setAttribute('aria-label', btn.dataset.title || 'ReachGiant video');
      vm.innerHTML = '<div class="ip-vm-in"><div class="ip-vm-box"></div><button class="ip-vm-x" type="button" aria-label="Close the video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
      document.body.appendChild(vm);
      vm.addEventListener('click', e => { if (e.target === vm || e.target.closest('.ip-vm-x')) close(); });
      addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    }
    const f = document.createElement('iframe');
    f.title = btn.dataset.title || 'ReachGiant video';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    f.src = 'https://www.youtube.com/embed/' + btn.dataset.vid + '?autoplay=1&rel=0&modestbranding=1';
    vm.querySelector('.ip-vm-box').appendChild(f);
    vm.hidden = false;
    document.documentElement.classList.add('ip-vm-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => vm.classList.add('on')));
    vm.querySelector('.ip-vm-x').focus();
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
  '.ov-title', '.ov-lead', '.ov-step', '.ht-side', '.ht-stage', '.cw-p', '.ip-card', '.ip-bul li', '.ip-ai-line', '.ip-node', '.fx-row',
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
let tick = false;
const frame = () => {
  tick = false;
  if (tl) {
    const r = tl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * .62 - r.top) / r.height));
    tl.style.setProperty('--p', p.toFixed(4));
    steps.forEach(s => s.classList.toggle('on', s.getBoundingClientRect().top < innerHeight * .62));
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

/* ---- overview cards: soft red light follows the pointer, gentle tilt ---- */
const ovCalm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.ov-step').forEach(el => {
  el.addEventListener('pointermove', ev => {
    const r = el.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    el.style.setProperty('--mx', x + 'px');
    el.style.setProperty('--my', y + 'px');
    if (ovCalm || ev.pointerType !== 'mouse') return;
    el.style.setProperty('--ry', ((x / r.width - .5) * 6).toFixed(2) + 'deg');
    el.style.setProperty('--rx', ((.5 - y / r.height) * 5).toFixed(2) + 'deg');
  });
  el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
});

/* ---- "The honest picture": tabs switch the dark card; plays on its own until touched ---- */
const ht = document.querySelector('.ht');
if (ht) {
  ht.classList.add('js');
  const tabs = [...ht.querySelectorAll('.ht-tab')], panes = [...ht.querySelectorAll('.ht-pane')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = 8000;
  let cur = 0, timer = null, touched = false, inView = false;
  ht.style.setProperty('--dur', DUR + 'ms');
  const stage = ht.querySelector('.ht-stage'), row = ht.querySelector('.ht-tabs');
  let ind = null;
  if (row) { ind = document.createElement('span'); ind.className = 'ht-ind'; ind.setAttribute('aria-hidden', 'true'); row.prepend(ind); }
  const place = () => {
    const t = tabs[cur]; if (!ind || !t) return;
    ind.style.width = t.offsetWidth + 'px'; ind.style.height = t.offsetHeight + 'px';
    ind.style.translate = t.offsetLeft + 'px ' + t.offsetTop + 'px';
    requestAnimationFrame(() => ind.classList.add('ready'));
  };
  addEventListener('resize', place);
  const show = (i, focus) => {
    const prev = cur;
    cur = (i + tabs.length) % tabs.length;
    if (prev !== cur && !calm) {
      const dir = (cur > prev && !(prev === 0 && cur === tabs.length - 1)) || (prev === tabs.length - 1 && cur === 0) ? 1 : -1;
      ht.style.setProperty('--dir', dir);
      const np = panes[cur];
      panes.forEach(p => p.classList.toggle('on', p === np));
      np.classList.add('entering'); void np.offsetWidth; np.classList.remove('entering');
      if (stage) { stage.classList.remove('flash'); void stage.offsetWidth; stage.classList.add('flash'); }
    }
    if (stage) stage.dataset.pt = cur;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === cur); t.tabIndex = k === cur ? 0 : -1; });
    panes.forEach((p, k) => p.classList.toggle('on', k === cur));
    const t = tabs[cur];
    if (t) {
      const prog = t.querySelector('.ht-prog');
      if (prog) { prog.style.animation = 'none'; void prog.offsetWidth; prog.style.animation = ''; }
      if (focus) t.focus();
      place();
      const row = t.parentElement;
      if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - row.offsetLeft, behavior: calm ? 'auto' : 'smooth' });
    }
  };
  const stop = () => { touched = true; clearInterval(timer); timer = null; ht.classList.remove('auto'); };
  const run = () => {
    if (touched || calm || tabs.length < 2 || !inView || timer) return;
    ht.classList.add('auto'); show(cur);
    timer = setInterval(() => { if (!ht.classList.contains('paused')) show(cur + 1); }, DUR);
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => { stop(); show(k); });
    t.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && k !== cur) { stop(); show(k); } });
    t.addEventListener('keydown', ev => {
      const m = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key];
      if (ev.key === 'Home' || ev.key === 'End' || m) { ev.preventDefault(); stop(); show(ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : cur + m, true); }
    });
  });
  ht.addEventListener('pointerenter', () => ht.classList.add('paused'));
  ht.addEventListener('pointerleave', () => ht.classList.remove('paused'));
  new IntersectionObserver(es => es.forEach(e => {
    inView = e.isIntersecting;
    if (inView) run(); else { clearInterval(timer); timer = null; ht.classList.remove('auto'); }
  }), { threshold: .35 }).observe(ht);
  show(0);
}

/* ---- Problems we fix: a problem turns to "Fixed" once it passes the middle of the screen ---- */
const fx = document.querySelector('.fx');
if (fx) {
  const rows = [...fx.querySelectorAll('.fx-row')];
  const now = fx.querySelector('.fx-now'), meter = fx.querySelector('.fx-meter');
  const ring = fx.querySelector('.fx-ring');
  if (ring) { const o = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); o.setAttribute('class', 'fx-orbit'); o.setAttribute('cx', 60); o.setAttribute('cy', 60); o.setAttribute('r', 59); o.setAttribute('pathLength', 1); ring.prepend(o); }
  rows.forEach(r => {
    const g = document.createElement('span'); g.className = 'fx-glow'; g.setAttribute('aria-hidden', 'true'); r.prepend(g);
    r.addEventListener('pointermove', ev => { const b = r.getBoundingClientRect(); r.style.setProperty('--mx', (ev.clientX - b.left) + 'px'); r.style.setProperty('--my', (ev.clientY - b.top) + 'px'); });
  });
  let last = -1;
  const sync = () => {
    const line = innerHeight * .62;
    rows.forEach(r => r.classList.toggle('fixed', r.getBoundingClientRect().top < line));
    const n = rows.filter(r => r.classList.contains('fixed')).length;
    if (n !== last) {
      last = n;
      fx.style.setProperty('--fp', (n / rows.length).toFixed(3));
      if (now) { now.textContent = String(n).padStart(2, '0'); now.classList.remove('bump'); void now.offsetWidth; now.classList.add('bump'); }
      if (meter) { meter.classList.remove('pulse'); void meter.offsetWidth; meter.classList.add('pulse'); meter.classList.toggle('done', n === rows.length); }
    }
  };
  const io = new IntersectionObserver(sync, { rootMargin: '0px 0px -38% 0px', threshold: [0, 1] });
  rows.forEach(r => io.observe(r));
  let fxTick = false;
  addEventListener('scroll', () => { if (!fxTick) { fxTick = true; requestAnimationFrame(() => { fxTick = false; sync(); }); } }, { passive: true });
  addEventListener('resize', sync);
  sync();
}

/* "Why choose": expanding panels. Hover, focus or click opens one; they also
   move on by themselves while in view until the visitor picks one. */
(function () {
  var deck = document.querySelector('.cw');
  if (!deck) return;
  var ps = [].slice.call(deck.querySelectorAll('.cw-p'));
  var now = document.querySelector('.cw-now');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 1101px)');
  var cur = 0, timer = null, seen = false, stopped = false, T = 6000;
  function set(i) {
    if (i === cur) return;
    ps[cur].classList.remove('on'); cur = i; ps[cur].classList.add('on');
    if (now) { now.textContent = (i + 1 < 10 ? '0' : '') + (i + 1); now.classList.remove('bump'); void now.offsetWidth; now.classList.add('bump'); }
    if (timer) arm();
  }
  function arm() {
    clearTimeout(timer); timer = null;
    if (stopped || reduce || !seen || !wide.matches) { deck.classList.remove('auto'); return; }
    deck.classList.remove('auto'); void deck.offsetWidth; deck.classList.add('auto');
    deck.style.setProperty('--cwt', T + 'ms');
    timer = setTimeout(function () { timer = 1; set((cur + 1) % ps.length); }, T);
  }
  function stop() { stopped = true; clearTimeout(timer); timer = null; deck.classList.remove('auto'); }
  ps.forEach(function (p, i) {
    p.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse' && wide.matches) { stop(); set(i); } });
    p.addEventListener('focus', function () { stop(); set(i); });
    p.addEventListener('click', function () { stop(); set(i); });
    p.addEventListener('keydown', function (ev) {
      var k = ev.key, n = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % ps.length;
      if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + ps.length) % ps.length;
      if (n !== null) { ev.preventDefault(); ps[n].focus(); }
    });
    p.addEventListener('pointermove', function (ev) {
      var r = p.getBoundingClientRect();
      p.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
      p.style.setProperty('--my', (ev.clientY - r.top) + 'px');
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen = e.isIntersecting; if (seen) { if (!timer) arm(); } else { clearTimeout(timer); timer = null; deck.classList.remove('auto'); } });
    }, { threshold: .4 }).observe(deck);
  }
  if (wide.addEventListener) wide.addEventListener('change', arm);
})();
