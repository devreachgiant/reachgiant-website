/* ===== Page text saved in the admin panel shows without a new deploy =====
   For this page the admin panel keeps a browser title, a description and a list of text changes
   (original wording -> new wording). The deploy writes them into the page files; until the next deploy
   this script asks /api/live/page for the published version and applies it in the browser.
   The last answer is kept in localStorage, so the next visit shows the new wording straight away.
   Nothing happens when the server has no changes for the page (or on XAMPP / file://). ===== */
(() => {
  if (location.protocol === 'file:' || typeof fetch !== 'function') return;
  const src = (document.currentScript && document.currentScript.src) || '';
  let root = '/';
  try { root = decodeURIComponent(new URL(src).pathname).replace(/assets\/js\/live-pages\.js.*$/, ''); } catch (e) {}
  const full = decodeURIComponent(location.pathname);
  if (full.indexOf(root + 'rg-admin') === 0) return;
  const addr = '/' + full.slice(root.length).replace(/^\/+/, '');
  const KEY = 'rg_live_page_v1:' + addr;
  const norm = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const SKIP = 'script,style,noscript,[data-site-header],[data-site-footer]';

  /* ---- one text change ---- */
  function swapNode(from, to) {
    let n = 0;
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: t => t.parentElement && !t.parentElement.closest(SKIP) && norm(t.data) === from ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    const hit = []; while (w.nextNode()) hit.push(w.currentNode);
    hit.forEach(t => { t.data = t.data.replace(/^(\s*)[\s\S]*?(\s*)$/, (m, a, b) => a + to + b); n++; });
    return n;
  }
  /* headings written letter by letter for their animation: <span class="wd|w"><span class="ch" style="--c:0"><span>A</span></span>…</span> */
  const wordText = w => [...w.querySelectorAll('.ch')].map(c => c.textContent).join('');
  const isWord = n => n.nodeType === 1 && /^(wd|w)$/.test(n.className) && n.querySelector(':scope > .ch');
  function swapSplit(from, to) {
    let n = 0;
    document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h => {
      if (!h.hasAttribute('aria-label') || !h.querySelector('.ch') || h.closest(SKIP)) return;
      const kids = [...h.childNodes];
      for (let i = 0; i < kids.length; i++) {
        if (!isWord(kids[i])) continue;
        let j = i; const run = [kids[i]];
        while (j + 1 < kids.length && (isWord(kids[j + 1]) || (kids[j + 1].nodeType === 3 && !kids[j + 1].data.trim() && kids[j + 2] && isWord(kids[j + 2])))) {
          j++; if (isWord(kids[j])) run.push(kids[j]);
        }
        if (run.map(wordText).join(' ') === from) {
          const first = run[0], style = (first.querySelector('.ch').getAttribute('style') || '');
          const key = /--(c|i):(\d+)/.exec(style), start = key ? +key[2] : 0;
          let k = 0;
          const made = to.trim().split(/\s+/).map(word => {
            const sp = document.createElement('span'); sp.className = first.className;
            [...word].forEach(ch => {
              const c = document.createElement('span'); c.className = 'ch';
              c.setAttribute('style', key ? style.replace(/--(c|i):\d+/, '--$1:' + (start + k++)) : style);
              const inner = document.createElement('span'); inner.textContent = ch; c.appendChild(inner); sp.appendChild(c);
            });
            return sp;
          });
          const frag = document.createDocumentFragment();
          made.forEach((m, x) => { if (x) frag.appendChild(document.createTextNode(' ')); frag.appendChild(m); });
          const last = kids[j];
          h.insertBefore(frag, run[0]);
          for (let x = i; x <= j; x++) h.removeChild(kids[x]);
          void last; n++;
          break;                                   // the heading changed: look at the next heading
        }
        i = j;
      }
    });
    return n;
  }
  function change(c) {
    const to = String(c.replace);
    for (const from of [norm(c.find), norm(c.was)].filter(Boolean)) {
      if (from === norm(to)) continue;
      const n = swapNode(from, to) + swapSplit(from, to);
      if (n) {
        document.querySelectorAll('[aria-label]').forEach(e => { const v = e.getAttribute('aria-label'); if (v && v.indexOf(from) >= 0) e.setAttribute('aria-label', v.split(from).join(to)); });
        return;
      }
    }
  }

  /* ---- title and description ---- */
  function meta(sel, v) { const m = document.querySelector(sel); if (m && m.getAttribute('content') !== v) m.setAttribute('content', v); }
  /* a page made a draft or deleted in the admin: send the visitor to "Page not found" */
  const gone = () => { try { document.documentElement.style.visibility = 'hidden'; } catch (e) {} location.replace(root + '404'); };
  function apply(d) {
    if (!d) return;
    if (d.hidden) return gone();
    if (d.title && document.title !== d.title) {
      document.title = d.title;
      meta('meta[property="og:title"]', d.title); meta('meta[name="twitter:title"]', d.title);
    }
    if (d.description) {
      meta('meta[name="description"]', d.description); meta('meta[property="og:description"]', d.description); meta('meta[name="twitter:description"]', d.description);
    }
    (d.changes || []).forEach(change);
  }

  /* ---- start ---- */
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  // the last build marked this page hidden: keep it out of sight until the server says otherwise
  const markedHidden = !!document.querySelector('meta[name="rg-hidden"]');
  if (markedHidden) { try { document.documentElement.style.visibility = 'hidden'; } catch (e) {} }
  const run = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn();
  run(() => {
    apply(cached);
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl && setTimeout(() => ctl.abort(), 6000);
    fetch(root + 'api/live/page?p=' + encodeURIComponent(addr), { headers: { accept: 'application/json' }, signal: ctl ? ctl.signal : undefined })
      .then(r => r.ok && /json/.test(r.headers.get('content-type') || '') ? r.json() : null)
      .then(d => {
        if (!d) { if (markedHidden) gone(); return; }
        if (d.hidden) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} return gone(); }
        if (markedHidden) { try { document.documentElement.style.visibility = ''; } catch (e) {} }   // put back on the website since the last build
        const now = JSON.stringify(d), was = cached ? JSON.stringify(cached) : '';
        if (now === was || (!was && !d.title && !d.description && !(d.changes || []).length)) return;
        try { localStorage.setItem(KEY, now); } catch (e) {}
        // wording shown from the saved copy that has since changed or been removed: start again from the page's own text
        if (cached && cached.changes && cached.changes.length && !sessionStorage.getItem(KEY)) { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} location.reload(); return; }
        apply(d);
      })
      .catch(() => { if (markedHidden) gone(); })
      .then(() => { if (timer) clearTimeout(timer); });
  });
})();
