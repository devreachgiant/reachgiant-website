/* ===== Blog list saved in the admin panel shows without a new deploy =====
   Loaded between assets/data/blog-posts.js (the list the last build made) and assets/js/blog.js.
   It swaps in the published list kept from the last visit, then asks /api/live/blog for a newer one;
   if that differs from what the page was drawn with, the page loads once more with it. ===== */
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
        let again = false; try { again = sessionStorage.getItem(KEY) === String(now.length); sessionStorage.setItem(KEY, String(now.length)); } catch (e) {}
        if (!again) location.reload();
      }
    })
    .catch(() => {})
    .then(() => { if (timer) clearTimeout(timer); });
})();
