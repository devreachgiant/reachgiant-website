/* 404 page: stars in the background, the "site search" log that types the missing address,
   the popular links that pop in, and the 4 0 4 that leans toward the pointer. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the address that was asked for (local folder name left out)
  const path = decodeURIComponent(location.pathname).replace(/^\/new-reachgiant/i, '') || '/';
  const pathEl = document.getElementById('nfPath');
  const log = [...document.querySelectorAll('#nfLog li')];
  const links = document.querySelector('.nf-links');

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

  // the search log: type the path, then show the result lines one by one
  if (reduce) { pathEl.textContent = path; log.forEach(li => li.classList.add('on')); links.classList.add('in'); return; }
  pathEl.textContent = ''; pathEl.classList.add('typing');
  setTimeout(() => {
    log[0].classList.add('on');
    let n = 0;
    const type = setInterval(() => {
      pathEl.textContent = path.slice(0, ++n);
      if (n >= path.length) {
        clearInterval(type);
        setTimeout(() => { pathEl.classList.remove('typing'); log[1].classList.add('on'); }, 450);
        setTimeout(() => { log[2].classList.add('on'); links.classList.add('in'); }, 1000);
      }
    }, Math.max(18, Math.min(60, 900 / path.length)));
  }, 1300);

  // 4 0 4 follows the pointer a little
  const code = document.getElementById('nfCode');
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', e => {
      const x = (e.clientX / innerWidth - .5) * 2, y = (e.clientY / innerHeight - .5) * 2;
      code.style.setProperty('--tx', (x * 14).toFixed(1) + 'px');
      code.style.setProperty('--ty', (y * 10).toFixed(1) + 'px');
    }, { passive: true });
  }
})();
