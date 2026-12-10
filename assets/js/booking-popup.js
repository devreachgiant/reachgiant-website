/* ---------- Booking popup: any link to the Calendly call opens this, instead of a new tab ---------- */
(() => {
  const BASE  = 'https://calendly.com/reach-giant/discovery';
  const modal = document.getElementById('bk');
  if (!modal) return;
  const frame = modal.querySelector('iframe');
  const closeBtn = modal.querySelector('.bk-x');
  let last, loaded = false, timer;

  // Calendly URL: calendar only, brand colour taken from --red
  function src() {
    const red = (getComputedStyle(document.documentElement).getPropertyValue('--red') || '#D91F0F')
      .trim().replace('#', '').toLowerCase();
    return BASE + '?embed_domain=' + encodeURIComponent(location.hostname || 'www.reachgiant.com') +
      '&embed_type=Inline&hide_event_type_details=1&hide_landing_page_details=1&hide_gdpr_banner=1&primary_color=' + red;
  }

  function open(from) {
    clearTimeout(timer);
    last = from || document.activeElement;
    if (!loaded) {                       // load Calendly only on first open
      loaded = true;
      frame.addEventListener('load', () => modal.classList.add('rdy'), { once: true });
      frame.src = src();
    }
    modal.hidden = false;
    document.documentElement.classList.add('bk-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('on')));
    closeBtn.focus({ preventScroll: true });
  }

  function close() {
    if (modal.hidden) return;
    modal.classList.remove('on');
    document.documentElement.classList.remove('bk-lock');
    timer = setTimeout(() => { modal.hidden = true; }, 320);
    if (last && last.focus) last.focus({ preventScroll: true });
  }

  // close: backdrop, X button, Escape
  modal.addEventListener('click', e => { if (e.target.closest('[data-x]')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });

  // any link to the Calendly page opens the popup (Ctrl/Cmd-click still opens normally)
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || !a.href.startsWith(BASE)) return;
    e.preventDefault();
    const menu = a.closest('details');   // close the mobile menu if the link was inside it
    if (menu) menu.open = false;
    open(a);
  });
})();
