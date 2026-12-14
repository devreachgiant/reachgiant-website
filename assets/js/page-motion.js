/* ===== Motion shared by every page: a scroll line along the top, headings that rise word by word, and a few things that slide in.
   The pages read fully without it. Nothing here runs when the visitor has asked for reduced motion. ===== */
{
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const main = document.getElementById('main');
if (main && !reduce) {

  /* a thin red line along the top shows how far down the page you are */
  const bar = document.createElement('i');
  bar.className = 'pm-bar'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0); };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog, { passive: true }); prog();

  /* section headings: the words rise into place one after another.
     Skipped on a page that has the text editor, because that tool saves the heading's markup. */
  // also skipped inside the admin panel's page preview, so the headings can be edited there
  const inAdmin = (()=>{try{return !!(window.frameElement&&window.frameElement.hasAttribute('data-fr'))}catch(e){return false}})();
  if (!document.querySelector('script[src*="text-editor"]') && !inAdmin) {
    const heads = [...main.querySelectorAll('h2')].filter(h =>
      !h.closest('.hero, header, footer, dialog, details, .ba-body, [aria-hidden="true"]') && !h.querySelector('svg, img, button, input'));
    heads.forEach(h => {
      const label = h.textContent.replace(/\s+/g, ' ').trim();
      if (!label) return;
      let i = 0;
      const unit = el => { const w = document.createElement('span'); w.className = 'hw'; w.setAttribute('aria-hidden', 'true'); const s = document.createElement('span'); s.style.setProperty('--i', i++); el.replaceWith(w); s.appendChild(el); w.appendChild(s); };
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
        } else if (n.nodeType === 1 && n.classList.contains('nb')) unit(n);
        else if (n.nodeType === 1 && !n.classList.contains('hw')) walk(n);
      });
      walk(h); h.setAttribute('aria-label', label); h.classList.add('hsplit');
    });
  }

  /* things that slide in as their section arrives */
  const slides = [...main.querySelectorAll('.hsplit, .pcal, .pnote, .lai-p, .lai-note')];
  slides.forEach(el => el.classList.add('sl'));
  const check = () => slides.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight * .88) el.classList.add('in'); });
  addEventListener('scroll', check, { passive: true }); addEventListener('resize', check, { passive: true }); check();
}
}

/* Phone menu: close it with Escape, by tapping outside it, or after choosing a link on the same page */
{
  const closeMenu = () => { const m = document.querySelector('details.menu[open]'); if (m) m.removeAttribute('open'); };
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => {
    const m = document.querySelector('details.menu[open]');
    if (!m) return;
    if (!m.contains(e.target) || e.target === m || e.target.closest('a')) closeMenu();
  });
}
