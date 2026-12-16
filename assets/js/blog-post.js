/* ===== Blog article pages (blog-post/<slug>.html, made by tools/build.js) ===== */
(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canWatch = !reduce && 'IntersectionObserver' in window;
const watch = (els, cb, margin) => {
  if (!canWatch) { els.forEach(cb); return; }
  const o = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { o.unobserve(e.target); cb(e.target); } }), { rootMargin: margin || '0px 0px -8% 0px' });
  els.forEach(el => o.observe(el));
};
const escHtml = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

/* title: split into words that rise in one after another */
const h1 = document.querySelector('.ba-h1');
const titleText = h1 ? h1.textContent.trim() : document.title;
if (h1 && !reduce) {
  h1.setAttribute('aria-label', titleText);
  h1.innerHTML = titleText.split(/\s+/).map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${escHtml(w)}</span></span>`).join(' ');
}

const body = document.getElementById('ba-body');

/* section headings: wrap the words so a red marker can sweep under them */
if (body) body.querySelectorAll(':scope > h2').forEach(h => { h.innerHTML = `<span class="mk">${h.innerHTML}</span>`; });

/* questions and answers: a bold line ending in "?" and the paragraph after it become
   the same open-and-close list used on the other pages (.faq details) */
if (body) {
  let list = null;
  [...body.querySelectorAll(':scope > p')].forEach(p => {
    if (!p.isConnected) return;
    const only = p.children.length === 1 && p.firstElementChild.tagName === 'STRONG' && p.textContent.trim() === p.firstElementChild.textContent.trim();
    const ans = p.nextElementSibling;
    if (!only || !/\?\s*$/.test(p.textContent) || !ans || ans.tagName !== 'P') { list = null; return; }
    if (!list || list.nextElementSibling !== p) {
      list = document.createElement('div');
      list.className = 'faq ba-faq';
      p.before(list);
    }
    const d = document.createElement('details');
    d.innerHTML = `<summary>${p.firstElementChild.innerHTML}</summary><p>${ans.innerHTML}</p>`;
    list.append(d);
    ans.remove(); p.remove();
  });
  /* only one answer open at a time in each list */
  body.querySelectorAll('.ba-faq').forEach((f, i) => {
    const all = [...f.querySelectorAll('details')];
    all.forEach(d => {
      d.name = 'ba-faq' + i;
      d.addEventListener('toggle', () => { if (d.open) all.forEach(o => { if (o !== d) o.open = false; }); });
    });
    if (all[0]) all[0].open = true;
  });
}

/* table rows come in one by one */
document.querySelectorAll('.ba-table tbody tr').forEach(tr => tr.style.setProperty('--i', [...tr.parentNode.children].indexOf(tr)));

/* everything in the article fades up as you read */
const parts = body ? [...body.children] : [];
if (canWatch) parts.forEach(el => el.classList.add('ba-r'));
watch(parts, el => el.classList.add('in'), '0px 0px -6% 0px');

/* author card, "Keep reading" cards */
const author = document.querySelector('.ba-author');
if (author && canWatch) { author.classList.add('ba-r'); watch([author], el => el.classList.add('in')); }
const cards = [...document.querySelectorAll('.ba-more .bl-card')];
watch(cards, c => c.classList.add('in'));
cards.forEach(c => { const a = c.querySelector('a'); a && a.addEventListener('pointermove', e => { const r = a.getBoundingClientRect(); a.style.setProperty('--mx', (e.clientX - r.left) + 'px'); a.style.setProperty('--my', (e.clientY - r.top) + 'px'); }); });

/* the cover straddles the edge between the dark banner and the light article:
   the overlap is half the cover's height, kept up to date as the screen changes size */
const ovCover = document.querySelector('.ba-cover');
if (ovCover) {
  const setOv = () => document.documentElement.style.setProperty('--ba-ovh', Math.round(ovCover.offsetHeight / 2) + 'px');
  setOv();
  if (window.ResizeObserver) new ResizeObserver(setOv).observe(ovCover);
  addEventListener('load', setOv);
}

/* cover tilts a little with the pointer */
const vis = document.querySelector('.ba-hvis');
if (vis && !reduce && matchMedia('(pointer:fine)').matches) {
  const cover = vis.querySelector('.ba-cover');
  vis.addEventListener('pointermove', e => {
    const r = vis.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    cover.style.transition = 'transform .2s ease-out';
    cover.style.transform = `perspective(1200px) rotateX(${(-y * 2).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg)`;
  });
  vis.addEventListener('pointerleave', () => { cover.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1)'; cover.style.transform = ''; });
}

/* reading bar (slides in after the title), its progress line, and the back-to-top button */
const bar = document.querySelector('.ba-bar'), line = document.querySelector('.ba-bar-p');
const hero = document.querySelector('.ba-hero'), top = document.querySelector('.ba-top');
let ticking = false;
const onScroll = () => {
  ticking = false;
  if (body && line) {
    const r = body.getBoundingClientRect();
    line.style.transform = 'scaleX(' + Math.min(1, Math.max(0, (innerHeight * .4 - r.top) / r.height)) + ')';
  }
  const past = hero ? hero.getBoundingClientRect().bottom < 0 : scrollY > 600;
  if (bar) bar.classList.toggle('on', past);
  if (top) top.classList.toggle('on', past);
};
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll); onScroll();
top && top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

/* share links */
const url = encodeURIComponent(location.href.split('#')[0]), title = encodeURIComponent(titleText);
const nets = { linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`, x: `https://twitter.com/intent/tweet?url=${url}&text=${title}`, facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}` };
document.querySelectorAll('.ba-sh[data-net]').forEach(a => { a.href = nets[a.dataset.net]; });

/* "Copy link" (share rail and the end of the article) */
const copy = async done => {
  try {
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: document.title, url: location.href }); return; }
    await navigator.clipboard.writeText(location.href); done('Link copied');
  } catch (e) { done('Copy the address bar'); }
};
const rc = document.querySelector('.ba-sh[data-copy]');
rc && rc.addEventListener('click', () => copy(msg => {
  const was = rc.dataset.tip; rc.dataset.tip = msg; rc.classList.add('done');
  setTimeout(() => { rc.dataset.tip = was; rc.classList.remove('done'); }, 2200);
}));
const share = document.querySelector('[data-share]');
share && share.addEventListener('click', () => {
  const label = share.querySelector('span'), was = label.textContent;
  copy(msg => { label.textContent = msg; setTimeout(() => { label.textContent = was; }, 2200); });
});
})();
