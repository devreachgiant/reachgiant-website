/* ===== Blog list saved in the admin panel shows without a new deploy =====
   Loaded between assets/data/blog-posts.js (the list the last build made) and assets/js/blog.js.
   It swaps in the published list kept from the last visit, then asks /api/live/blog for a newer one;
   if that differs from what the page was drawn with, the cards are updated in place (no reload). ===== */
(() => {
  if (location.protocol === 'file:' || typeof fetch !== 'function') return;
  const KEY = 'rg_live_blog_v1';
  const root = (() => { try { return new URL(document.currentScript.src).pathname.replace(/assets\/js\/live-blog\.js.*$/, ''); } catch (e) { return '/'; } })();
  let used = JSON.stringify(window.BLOG_POSTS || []);
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (Array.isArray(c) && c.length) { window.BLOG_POSTS = c; used = JSON.stringify(c); }
  } catch (e) {}
  const ctl = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = ctl && setTimeout(() => ctl.abort(), 6000);
  fetch(root + 'api/live/blog', { headers: { accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
    .then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null)
    .then(j => {
      const list = j && j.posts;
      if (!Array.isArray(list) || !list.length) return;
      const now = JSON.stringify(list);
      try { localStorage.setItem(KEY, now); } catch (e) {}
      if (now !== used) {
        // update the list in place (assets/js/blog.js listens); a page reload would restart every picture
        window.BLOG_POSTS = list; used = now;
        const fire = () => dispatchEvent(new CustomEvent('rg:blog-update', { detail: list }));
        if (document.readyState === 'loading') addEventListener('DOMContentLoaded', fire, { once: true }); else fire();
      }
    })
    .catch(() => {})
    .then(() => { if (timer) clearTimeout(timer); });
})();
