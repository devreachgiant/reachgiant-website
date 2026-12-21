/* Builds the demo header, then opens and closes the mega panels (hover, focus, Esc, tap) and switches category tabs.
   Each design page defines window.RENDER = { services: m => html, 'our-work': m => html } first. */
(function () {
  document.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + LOGO_SYMBOL + '</svg>');
  const items = [['Home', '', 'index'], ['Services', 'services', 'services'], ['Work', 'our-work', 'our-work'], ['About', '', 'about-us'], ['Meet us', '', 'contact'], ['Client login', '', 'https://giant.reachgiant.com']];
  const nav = items.map(([t, k, p], i) => {
    const m = MEGA[k];
    if (!m) return '<a href="' + U(p) + '"' + T(p) + '>' + t + '</a>';
    return '<div class="nav-i has-mega" data-key="' + k + '"><a class="nav-t" href="' + U(p) + '" aria-haspopup="true" aria-expanded="false" aria-controls="mega' + i + '">' + t + CHEV + '</a><div class="mega" id="mega' + i + '">' + RENDER[k](m) + '</div></div>';
  }).join('');
  document.getElementById('top').innerHTML = '<div class="wrap"><a class="logo" href="' + U('index') + '" aria-label="ReachGiant"><svg viewBox="0 0 870 148"><use href="#rglogo"/></svg></a><nav class="nav" aria-label="Main">' + nav + '</nav><a class="talk" href="https://calendly.com/reach-giant/discovery" target="_blank" rel="noopener">Let\u2019s talk<i></i></a></div>';

  const top = document.getElementById('top');
  let timer = 0;
  const all = () => top.querySelectorAll('.nav-i.has-mega');
  const set = (it, on) => {
    it.classList.toggle('open', on);
    const t = it.querySelector('.nav-t'); if (t) t.setAttribute('aria-expanded', on ? 'true' : 'false');
    top.classList.toggle('mega-on', !!top.querySelector('.nav-i.open'));
  };
  const closeAll = except => all().forEach(i => { if (i !== except) set(i, false); });
  const tab = b => {
    const it = b.closest('.nav-i'), v = b.dataset.tab;
    it.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === v));
    it.querySelectorAll('[data-pane]').forEach(x => x.classList.toggle('on', x.dataset.pane === v));
  };
  document.addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || !e.target.closest) return;
    const it = e.target.closest('.nav-i.has-mega'); clearTimeout(timer);
    if (it) { closeAll(it); if (!it.classList.contains('open')) set(it, true); const b = e.target.closest('[data-tab]'); if (b) tab(b); }
    else if (e.target.closest('.nav')) timer = setTimeout(() => closeAll(), 120);
  });
  document.addEventListener('pointerout', e => {
    if (e.pointerType === 'touch' || !e.target.closest) return;
    const it = e.target.closest('.nav-i.has-mega');
    if (it && !it.contains(e.relatedTarget)) { clearTimeout(timer); timer = setTimeout(() => set(it, false), 220); }
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest) return;
    const it = e.target.closest('.nav-i.has-mega');
    if (it) { closeAll(it); set(it, true); const b = e.target.closest('[data-tab]'); if (b) tab(b); } else closeAll();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', e => {
    if (!e.target.closest) return;
    const b = e.target.closest('[data-tab]'); if (b) { tab(b); return; }
    const t = e.target.closest('.nav-t');
    if (t) { if (e.pointerType !== 'touch') return; e.preventDefault(); const it = t.parentElement; const was = it.classList.contains('open'); closeAll(it); set(it, !was); }
    else if (e.target.closest('a[href="#"]')) e.preventDefault();
    if (!e.target.closest('.nav-i')) closeAll();
  });
  // ?open=services (or our-work) opens a panel on load, handy for screenshots
  const q = new URLSearchParams(location.search).get('open');
  if (q) { const it = top.querySelector('.nav-i[data-key="' + q + '"]'); if (it) setTimeout(() => set(it, true), 60); }
})();
