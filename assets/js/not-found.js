/* 404 page: stars in the background and the 4 0 4 that leans toward the pointer. */
(() => {
  /* An address from the admin's Redirects screen that the last build does not have yet: this page shows for it,
     so ask for the published list and go on to the new address. */
  if (location.protocol !== 'file:' && typeof fetch === 'function') {
    const here = decodeURIComponent(location.pathname).replace(/\/+$/, '').toLowerCase() || '/';
    const root = (document.querySelector('base') || {}).href ? new URL(document.querySelector('base').href).pathname : '/';
    fetch(root + 'api/live/redirects', { headers: { accept: 'application/json' } })
      .then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null)
      .then(j => {
        const hit = j && (j.rules || []).find(r => r && r.from && r.to && (r.from.replace(/\/+$/, '').toLowerCase() || '/') === here);
        if (hit && hit.to !== location.pathname) location.replace(hit.to);
      })
      .catch(() => {});
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // stars
  const stars = document.getElementById('nfStars');
  if (stars && !reduce) {
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('i');
      if (i % 7 === 0) s.className = 'r';
      s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;--t:${3 + Math.random() * 4}s;--dl:${-Math.random() * 6}s`;
      stars.appendChild(s);
    }
  }

  // 4 0 4 follows the pointer a little
  const code = document.getElementById('nfCode');
  if (code && !reduce && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * 2, y = (e.clientY / innerHeight - .5) * 2;
      code.style.setProperty('--tx', (x * 14).toFixed(1) + 'px');
      code.style.setProperty('--ty', (y * 10).toFixed(1) + 'px');
    }, { passive: true });
  }
})();
