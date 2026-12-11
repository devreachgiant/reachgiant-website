/* ===== Team booking pages (Luke, Matthew): hero tilt, step line, calendar that loads when you reach it ===== */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* hero portrait leans toward the pointer */
const vis = document.querySelector('.pvis, .mcall'), inner = vis && vis.querySelector('.pvis-in, .mcall-in');
if (vis && inner && !reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const hero = vis.closest('.hero');
  hero.addEventListener('pointermove', e => {
    const r = vis.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight;
    inner.style.setProperty('--rx', (x * 16).toFixed(2) + 'deg');
    inner.style.setProperty('--ry', (-y * 12).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', () => { inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg'); });
}

/* booking steps light up one by one as they scroll past the middle of the window */
const steps = [...document.querySelectorAll('.psteps li')];
if (steps.length) {
  let t = false;
  const lit = () => { t = false; const mid = innerHeight * .62; steps.forEach(li => li.classList.toggle('lit', li.getBoundingClientRect().top < mid)); };
  addEventListener('scroll', () => { if (!t) { t = true; requestAnimationFrame(lit); } }, { passive: true });
  lit();
}

/* Calendly: the calendar only loads when the booking section comes near, so the page opens fast */
const cal = document.querySelector('.pcal');
if (cal) {
  const frame = cal.querySelector('iframe');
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
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '600px 0px' });
    io.observe(cal);
  } else load();
  /* "Book" buttons in the hero jump down and start loading at once */
  document.querySelectorAll('a[href="#book"]').forEach(a => a.addEventListener('click', load));
}

/* "backed by Giant" scene: starts playing when it scrolls into view */
const flow = document.querySelector('.mscene');
if (flow) {
  const show = () => { if (flow.getBoundingClientRect().top < innerHeight * .82) { flow.classList.add('in'); removeEventListener('scroll', show); } };
  if (reduce) flow.classList.add('in');
  else { addEventListener('scroll', show, { passive: true }); show(); }
}

/* Luke: the "walk away with" cards and the AI stack start playing when they scroll into view */
const runEls = [...document.querySelectorAll('.lgain, .lstack')];
if (runEls.length) {
  const chk = () => runEls.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * .85) el.classList.add('in'); });
  if (reduce) runEls.forEach(el => el.classList.add('in'));
  else { addEventListener('scroll', chk, { passive: true }); chk(); }
}

/* Luke: the three points are buttons. Picking one holds that layer lit; picking it again returns to the automatic cycle.
   While the page is being scrolled the stack follows the scroll instead: the layers pull apart and the lit layer moves up it
   (data, then AI, then person). A moment after scrolling stops, the automatic cycle takes over again, unless a layer was picked. */
const ls = document.querySelector('.lstack');
if (ls) {
  const btns = [...ls.querySelectorAll('.ls-b')];
  const sync = () => btns.forEach((b, i) => b.setAttribute('aria-pressed', ls.dataset.user && ls.dataset.pick === String(i + 1) ? 'true' : 'false'));
  const pick = n => {
    if (ls.dataset.user && ls.dataset.pick === String(n)) { delete ls.dataset.user; delete ls.dataset.pick; ls.classList.remove('manual'); }
    else { ls.dataset.user = '1'; ls.dataset.pick = String(n); ls.classList.add('manual'); }
    sync();
  };
  btns.forEach((b, i) => b.addEventListener('click', () => pick(i + 1)));
  ls.querySelectorAll('.lp').forEach(g => g.addEventListener('click', () => pick(+g.dataset.n)));

  if (!reduce) {
    let idle = 0;
    const follow = () => {
      const r = ls.getBoundingClientRect(), vh = innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      const p = Math.max(0, Math.min(1, (vh * .85 - r.top) / (vh * .5 + r.height)));
      ls.style.setProperty('--sp', p.toFixed(3));
      if (ls.dataset.user) return;
      ls.dataset.pick = String(p < .34 ? 1 : p < .67 ? 2 : 3);
      ls.classList.add('manual', 'scrolling');
      clearTimeout(idle);
      idle = setTimeout(() => { if (!ls.dataset.user) { ls.classList.remove('manual', 'scrolling'); delete ls.dataset.pick; } }, 1600);
    };
    addEventListener('scroll', follow, { passive: true });
    follow();
  }
}

/* Luke hero: the big first name moves a little against the pointer, so the portrait seems to stand in front of it */
(() => {
  const lh = document.querySelector('.lh'), hero = document.querySelector('.hero');
  if (!lh || !hero || reduce) return;
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    lh.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
    lh.style.setProperty('--my', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
  });
  hero.addEventListener('pointerleave', () => { lh.style.setProperty('--mx', 0); lh.style.setProperty('--my', 0); });
})();

/* ===== Luke: more motion for every section ===== */
if (document.querySelector('.hero.l2') && !reduce) {
  const main = document.getElementById('main');

  /* a thin red line along the top shows how far down the page you are */
  const bar = document.createElement('i');
  bar.className = 'lscroll'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0); };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog, { passive: true }); prog();

  /* section headings: the words rise into place one after another */
  const heads = [...main.querySelectorAll('h2.disp')];
  heads.forEach(h => {
    const label = h.textContent.replace(/\s+/g, ' ').trim();
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'hw'; w.setAttribute('aria-hidden', 'true');
          const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains('nb') && !n.classList.contains('hw')) walk(n);
      else if (n.nodeType === 1 && n.classList.contains('nb')) { const w = document.createElement('span'); w.className = 'hw'; w.setAttribute('aria-hidden', 'true'); n.replaceWith(w); const s = document.createElement('span'); s.style.setProperty('--i', i++); s.appendChild(n); w.appendChild(s); }
    });
    walk(h); h.setAttribute('aria-label', label); h.classList.add('hsplit');
  });

  /* things that slide in as their section arrives */
  const slides = [...main.querySelectorAll('.hsplit, .pcal, .pnote, .lai-p, .lai-note')];
  slides.forEach(el => el.classList.add('sl'));
  const check = () => slides.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * .88) el.classList.add('in'); });
  addEventListener('scroll', check, { passive: true }); addEventListener('resize', check, { passive: true }); check();
}
}
