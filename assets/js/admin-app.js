/* =====================================================================
   REACHGIANT ADMIN PANEL (admin/index.html)
   Screens: Dashboard, Blog posts, Pages, Menu & footer, Pictures, Accounts.
   Data: /api/cms/* (netlify/functions/admin-api.mjs), stored in the database.
   "Publish" turns the saved content into the website (tools/build.js).
   ===================================================================== */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = $('#apView');
/* Handlers a screen puts on the shared main area are removed when another screen opens,
   so opening a screen twice never makes one click count twice. */
const viewOn = [];
const onView = (type, fn, opt) => { view.addEventListener(type, fn, opt); viewOn.push([type, fn, opt]); };
const offView = () => viewOn.splice(0).forEach(([type, fn, opt]) => view.removeEventListener(type, fn, opt));

const ICON = {
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.4-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', chev: '<path d="M6 9l6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', save: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', up: '<path d="M12 19V5M5 12l7-7 7 7"/>', down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  page: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>', desk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
};
const ico = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

/* ---------- server ---------- */
async function api(path, opt = {}) {
  const init = { credentials: 'same-origin', cache: 'no-store', method: opt.method || 'GET', headers: {} };
  if (opt.body !== undefined) { init.body = JSON.stringify(opt.body); init.headers['Content-Type'] = 'application/json'; }
  // On your computer the local Netlify server restarts its functions for a moment after each publish;
  // a request that lands in that moment gets no proper answer, so it is sent again (saving twice is harmless).
  for (let tryNo = 1; ; tryNo++) {
    let r, d = null;
    try { r = await fetch('/api/cms/' + path, init); } catch (e) { r = null; }
    if (r && r.status === 401) { toLogin(); throw new Error('Please log in again.'); }
    if (r) d = await r.json().catch(() => null);
    if (r && d && r.ok) return d;
    if (r && d && r.status < 500) throw new Error(d.error || 'Error ' + r.status);
    if (tryNo >= 4) throw new Error(r ? (d && d.error) || 'The server didn’t answer properly (' + r.status + '). Please try again.' : 'Can’t reach the server. Is it running?');
    await new Promise(res => setTimeout(res, 900 * tryNo));
  }
}

/* ---------- small UI helpers ---------- */
function toast(msg, kind = 'ok', ms = 3800) {
  const t = document.createElement('div');
  t.className = 'ap-toast ' + kind;
  t.innerHTML = `<i>${ico(kind === 'err' ? 'x' : kind === 'info' ? 'bolt' : 'save')}</i><span></span>`;
  t.querySelector('span').textContent = msg;
  $('#apToasts').appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 500); }, ms);
}
function modal({ title, body = '', ok = 'OK', cancel = 'Cancel', danger = false, form = false, wide = false, onOpen = null }) {
  return new Promise(res => {
    const m = document.createElement('div');
    m.className = 'ap-modal';
    m.innerHTML = `<div class="ap-mbox" role="dialog" aria-modal="true" aria-labelledby="apMh"><h3 id="apMh"></h3><div class="ap-mbody">${body}</div><p class="ap-merr" role="alert"></p>
      <div class="ap-mact"><button type="button" class="ap-btn ghost" data-x>${esc(cancel)}</button><button type="button" class="ap-btn ${danger ? 'danger' : 'red'}" data-ok>${esc(ok)}</button></div></div>`;
    m.querySelector('h3').textContent = title;
    if (wide) m.querySelector('.ap-mbox').classList.add('wide');
    document.body.appendChild(m);
    if (onOpen) onOpen(m);
    requestAnimationFrame(() => m.classList.add('in'));
    const close = v => { m.classList.remove('in'); setTimeout(() => m.remove(), 300); document.removeEventListener('keydown', key); res(v); };
    const done = async () => {
      if (!form) return close(true);
      const vals = Object.fromEntries($$('input,select,textarea', m).filter(i => i.type !== 'radio' || i.checked).map(i => [i.name, i.type === 'checkbox' ? i.checked : i.value]));
      const err = typeof form === 'function' ? await form(vals) : '';
      if (err) { $('.ap-merr', m).textContent = err; return; }
      close(vals);
    };
    const key = e => { if (e.key === 'Escape') close(false); if (e.key === 'Enter' && form && e.target.tagName === 'INPUT') done(); };
    document.addEventListener('keydown', key);
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) close(false); if (e.target.closest('[data-ok]')) done(); });
    setTimeout(() => (m.querySelector('input,select,textarea') || m.querySelector('[data-ok]')).focus(), 60);
  });
}
const confirmBox = (title, body, ok = 'Delete') => modal({ title, body: `<p>${body}</p>`, ok, danger: true });
function countUp(el, to) {
  if (reduce) { el.textContent = to; return; }
  const t0 = performance.now(), d = 900;
  const step = t => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const niceDate = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : 'No date'; };
const ago = iso => {
  const t = new Date(String(iso).replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')).getTime(); if (!t) return '';
  const s = (Date.now() - t) / 1000;
  return s < 60 ? 'just now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : s < 86400 ? Math.floor(s / 3600) + ' h ago' : Math.floor(s / 86400) + ' days ago';
};
const slugify = s => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const TOPICS = [['', 'Automatic (from the title)'], ['ai', 'AI'], ['seo', 'SEO'], ['google-ads', 'Google Ads'], ['meta-ads', 'Meta Ads'], ['web', 'Websites'], ['strategy', 'Strategy']];
const topicName = k => (TOPICS.find(t => t[0] === k) || ['', ''])[1];
/* Lists: load pictures as plain files (fast, cached); if one isn't on disk yet, fall back to the admin function once. */
/* Lists use small previews (assets/images/admin-thumbs/, made by tools/make-thumbs.js). If a preview is missing,
   the full picture file is used, then the admin function: each fallback is tried once. */
const isUp = p => /^assets\/images\/uploads\//.test(p || '');
const thumbSrc = p => !p ? '' : isUp(p) ? '/assets/images/admin-thumbs/' + p.split('/').pop().replace(/\.[a-z0-9]+$/i, '.webp') : imgSrc(p);
const thumbFb = p => isUp(p) ? ` data-fb="${esc('/' + p + ' ' + imgSrc(p))}"` : '';
document.addEventListener('error', e => { const im = e.target; if (im.tagName === 'IMG' && im.dataset.fb) { const [next, ...rest] = im.dataset.fb.split(' '); if (rest.length) im.dataset.fb = rest.join(' '); else delete im.dataset.fb; im.src = next; e.stopImmediatePropagation(); } }, true);
const imgSrc = p => !p ? '' : /^assets\/images\/uploads\//.test(p) ? '/api/cms/file?name=' + encodeURIComponent(p.split('/').pop()) : /^(https?:)?\/\//.test(p) ? p : '/' + p;
function grow(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 900) + 'px'; }
function stagger(root) { $$('[data-in]', root).forEach((el, i) => el.style.setProperty('--d', Math.min(i, 14) * 45 + 'ms')); }

/* ---------- state ---------- */
const S = { me: null, boot: null, blog: null, pages: null, site: null, index: null, dirty: false };
/* Roles. The server checks every request; this only hides what a role can't use. */
const ROLE_INFO = {
  admin: { label: 'Admin', note: 'Everything: all content, publishing, the menu and footer, redirects and accounts.' },
  editor: { label: 'Editor', note: 'Blog posts, all pages and pictures, and publishing. No accounts, menu or redirects.' },
  author: { label: 'Author', note: 'Writes blog posts and uploads pictures. Their changes wait for an admin or editor to publish. Can’t delete.' },
};
const ROLE_NAV = { admin: null, editor: ['dash', 'blog', 'pages', 'svc', 'ind', 'loc', 'work', 'forms', 'media'], author: ['dash', 'blog', 'media'] };
const myRole = () => (S.me && ROLE_INFO[S.me.role]) ? S.me.role : 'admin';
const canNav = key => !ROLE_NAV[myRole()] || ROLE_NAV[myRole()].includes(key);
/* Lists are kept in memory, so moving between screens is instant. A screen shows what is in memory
   straight away and quietly asks the server again in the background for the next visit.
   Anything saved from this admin clears the memory, so the next visit always loads fresh. */
const fresh = { blog: 0, pages: 0, media: 0 };
const getList = async (key, url, pick, force) => {
  const old = S[key];
  if (!old || force) { S[key] = pick(await api(url)); fresh[key] = Date.now(); return S[key]; }
  if (Date.now() - fresh[key] > 5000) { fresh[key] = Date.now(); api(url).then(r => { if (S[key] === old) S[key] = pick(r); }).catch(() => {}); }
  return old;
};
/* ---------- date / date-and-time picker (the browser's own calendar can't be styled) ----------
   The value lives in a hidden input: "YYYY-MM-DD" or, with data-time, "YYYY-MM-DDTHH:MM" (local time). */
const MONTHS_L = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad2 = n => String(n).padStart(2, '0');
function dtLabel(bt) {
  const inp = bt.parentElement.querySelector(`[name="${bt.dataset.dt}"]`), v = inp ? inp.value : '';
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(v || '');
  bt.innerHTML = ico(bt.dataset.time ? 'clock' : 'cal') + `<span>${m ? (+m[3]) + ' ' + MONTHS_L[+m[2] - 1].slice(0, 3) + ' ' + m[1] + (bt.dataset.time && m[4] ? ' · ' + m[4] + ':' + m[5] : '') : '<i>Pick a date</i>'}</span>` + ico('chev');
}
function dtPicker(bt, onPick) {
  document.querySelectorAll('.ap-dtpop').forEach(x => x.remove());
  const inp = bt.parentElement.querySelector(`[name="${bt.dataset.dt}"]`), withTime = !!bt.dataset.time;
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(inp.value || '');
  const now = new Date();
  let sel = m ? { y: +m[1], mo: +m[2] - 1, d: +m[3] } : null;
  let hh = m && m[4] ? +m[4] : 9, mm = m && m[5] ? +m[5] : 0;
  let view_ = sel ? { y: sel.y, mo: sel.mo } : { y: now.getFullYear(), mo: now.getMonth() };
  const pop = document.createElement('div'); pop.className = 'ap-dtpop' + (withTime ? ' time' : ''); pop.setAttribute('role', 'dialog');
  document.body.appendChild(pop);
  const place = () => { const r = bt.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    let top = r.bottom + 8; if (top + h > innerHeight - 8 && r.top - h - 8 > 8) top = r.top - h - 8;
    pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px'; };
  const commit = () => { if (!sel) { inp.value = ''; } else inp.value = sel.y + '-' + pad2(sel.mo + 1) + '-' + pad2(sel.d) + (withTime ? 'T' + pad2(hh) + ':' + pad2(mm) : ''); dtLabel(bt); onPick && onPick(); };
  const draw = () => {
    const first = new Date(view_.y, view_.mo, 1), lead = (first.getDay() + 6) % 7, days = new Date(view_.y, view_.mo + 1, 0).getDate();
    let cells = ''; for (let i = 0; i < lead; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const isT = d === now.getDate() && view_.mo === now.getMonth() && view_.y === now.getFullYear();
      const isS = sel && sel.d === d && sel.mo === view_.mo && sel.y === view_.y;
      const past = withTime && new Date(view_.y, view_.mo, d + 1) <= now;
      cells += `<button type="button" data-d="${d}" class="${isS ? 'on' : ''}${isT ? ' today' : ''}"${past ? ' disabled' : ''}>${d}</button>`;
    }
    pop.innerHTML = `<div class="ap-dt-cal"><div class="ap-dt-head"><button type="button" data-nav="-1" aria-label="Previous month">${ico('back')}</button><b>${MONTHS_L[view_.mo]} ${view_.y}</b><button type="button" data-nav="1" aria-label="Next month" class="fw">${ico('back')}</button></div>
      <div class="ap-dt-wk">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<span>${x}</span>`).join('')}</div><div class="ap-dt-days">${cells}</div>
      <div class="ap-dt-foot">${withTime ? '' : '<button type="button" data-clear>Clear</button>'}<button type="button" data-today>${withTime ? 'Tomorrow 9:00' : 'Today'}</button></div></div>
      ${withTime ? `<div class="ap-dt-time"><b>Time</b><div class="ap-dt-cols"><div class="ap-dt-col" data-col="h">${Array.from({ length: 24 }, (_, i) => `<button type="button" data-h="${i}" class="${i === hh ? 'on' : ''}">${pad2(i)}</button>`).join('')}</div>
        <div class="ap-dt-col" data-col="m">${[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map(i => `<button type="button" data-m="${i}" class="${i === mm ? 'on' : ''}">${pad2(i)}</button>`).join('')}</div></div>
        <button type="button" class="ap-btn red ap-dt-done" data-done>Done</button></div>` : ''}`;
    pop.querySelectorAll('.ap-dt-col .on').forEach(b => b.parentElement.scrollTop = b.offsetTop - b.parentElement.clientHeight / 2 + b.offsetHeight / 2);
    place();
  };
  const close = () => { pop.remove(); document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', key, true); removeEventListener('resize', place); bt.focus(); };
  const out = e => { if (!pop.contains(e.target) && e.target !== bt && !bt.contains(e.target)) close(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  pop.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.disabled) return;
    if (t.dataset.nav) { view_.mo += +t.dataset.nav; if (view_.mo < 0) { view_.mo = 11; view_.y--; } if (view_.mo > 11) { view_.mo = 0; view_.y++; } draw(); }
    else if (t.dataset.d) { sel = { y: view_.y, mo: view_.mo, d: +t.dataset.d }; commit(); if (withTime) draw(); else close(); }
    else if ('h' in t.dataset) { hh = +t.dataset.h; if (sel) commit(); draw(); }
    else if ('m' in t.dataset) { mm = +t.dataset.m; if (sel) commit(); draw(); }
    else if ('today' in t.dataset) { const d = withTime ? new Date(Date.now() + 864e5) : now; sel = { y: d.getFullYear(), mo: d.getMonth(), d: d.getDate() }; if (withTime) { hh = 9; mm = 0; } view_ = { y: sel.y, mo: sel.mo }; commit(); if (withTime) draw(); else close(); }
    else if ('clear' in t.dataset) { sel = null; commit(); close(); }
    else if ('done' in t.dataset) { if (sel) commit(); close(); }
  });
  draw();
  setTimeout(() => { document.addEventListener('mousedown', out, true); document.addEventListener('keydown', key, true); addEventListener('resize', place); });
}

/* ---------- dropdowns: every <select> in the panel gets the panel's own list (the native one stays, hidden, and keeps the value) ---------- */
function enhanceSelect(sel) {
  if (sel.dataset.dd || sel.multiple || sel.closest('.ap-dtpop')) return;
  sel.dataset.dd = '1';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ap-dd' + (sel.classList.contains('ap-select') ? ' tool' : '');
  btn.setAttribute('aria-haspopup', 'listbox'); if (sel.getAttribute('aria-label')) btn.setAttribute('aria-label', sel.getAttribute('aria-label'));
  const label = () => { const o = sel.options[sel.selectedIndex]; btn.innerHTML = `<span>${esc(o ? o.text : '')}</span>${ico('chev')}`; btn.disabled = sel.disabled; };
  label(); sel.classList.add('ap-native'); sel.after(btn);
  sel.addEventListener('change', label);
  new MutationObserver(label).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  btn.addEventListener('click', () => {
    if (document.querySelector('.ap-ddpop[data-for]') && btn.classList.contains('open')) return closeDD();
    closeDD();
    const pop = document.createElement('ul'); pop.className = 'ap-ddpop'; pop.setAttribute('role', 'listbox'); pop.dataset.for = '1';
    pop.innerHTML = [...sel.options].map((o, i) => `<li role="option" data-i="${i}" class="${i === sel.selectedIndex ? 'on' : ''}${o.disabled ? ' off' : ''}" aria-selected="${i === sel.selectedIndex}">${esc(o.text)}${i === sel.selectedIndex ? ico('save') : ''}</li>`).join('');
    document.body.appendChild(pop); btn.classList.add('open');
    const r = btn.getBoundingClientRect(); pop.style.minWidth = r.width + 'px';
    const h = pop.offsetHeight; let top = r.bottom + 6; if (top + h > innerHeight - 8 && r.top - h - 6 > 8) top = r.top - h - 6;
    pop.style.top = Math.max(8, top) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, innerWidth - pop.offsetWidth - 8)) + 'px';
    const on = pop.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    let at = sel.selectedIndex;
    const pick = i => { if (i < 0 || sel.options[i].disabled) return; sel.selectedIndex = i; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); closeDD(); btn.focus(); };
    pop.addEventListener('click', e => { const li = e.target.closest('li'); if (li) pick(+li.dataset.i); });
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); closeDD(); btn.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = Math.max(0, Math.min(sel.options.length - 1, at + (e.key === 'ArrowDown' ? 1 : -1))); pop.querySelectorAll('li').forEach((li, i) => li.classList.toggle('kb', i === at)); pop.children[at].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(at); }
    };
    const out = e => { if (!pop.contains(e.target) && !btn.contains(e.target)) closeDD(); };
    setTimeout(() => { document.addEventListener('mousedown', out, true); document.addEventListener('keydown', key, true); });
    closeDD.off = () => { document.removeEventListener('mousedown', out, true); document.removeEventListener('keydown', key, true); };
  });
}
function closeDD() { document.querySelectorAll('.ap-ddpop').forEach(x => x.remove()); document.querySelectorAll('.ap-dd.open').forEach(x => x.classList.remove('open')); if (closeDD.off) { closeDD.off(); closeDD.off = null; } }
addEventListener('scroll', e => { if (!(e.target.closest && e.target.closest('.ap-ddpop'))) closeDD(); }, true);
new MutationObserver(() => document.querySelectorAll('select:not([data-dd])').forEach(enhanceSelect)).observe(document.documentElement, { childList: true, subtree: true });

/* a post is a draft (hidden), scheduled (shown from publish_at) or live */
const postState = p => p.published === false ? 'draft' : (p.publish_at && Date.parse(p.publish_at) > Date.now() ? 'scheduled' : 'live');
const localDT = iso => { if (!iso) return ''; const d = new Date(iso); if (isNaN(d)) return ''; const z = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()); };
const niceDT = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
const loadBlog = force => getList('blog', 'items?c=blog&lite=1', r => r.items, force);
const loadPages = force => getList('pages', 'items?c=pages', r => r.items, force);
const loadMedia = force => getList('media', 'media', r => r.items || [], force);
const loadIndex = async () => { if (!S.index) { const r = await fetch('/content/page-index.json', { cache: 'no-store' }); S.index = r.ok ? await r.json() : []; } return S.index; };
function setPending(n) {
  S.boot.pending = n;
  $('#apPend').hidden = !(n > 0);
  $('#apPendN').textContent = n > 0 ? n : '';
  $('#apPub').classList.toggle('has', n > 0);
  $('#apProfBtn').title = n > 0 ? n + ' saved change(s) not on the website yet' : '';
}

/* ---------- navigation ----------
   Screens have clean addresses: /rg-admin/blog, /rg-admin/media, /rg-admin/blog/edit/<post> ...
   (the routes below still use the "#/blog" form inside the code; cur() and toUrl() convert) */
const BASE = location.pathname.replace(/\/rg-admin(\/.*)?$/, '') + '/rg-admin/';
// not logged in: remember the screen, show the login (its address bar then reads /rg-admin)
const toLogin = () => { try { sessionStorage.setItem('rgNext', location.pathname.slice(BASE.length)); } catch (x) {} location.replace(BASE + 'login'); };
const cur = () => '#/' + decodeURI(location.pathname.slice(BASE.length)).replace(/\/+$/, '');
const toUrl = h => BASE + String(h).replace(/^#?\/?/, '');
function goTo(h, replace) { history[replace ? 'replaceState' : 'pushState'](null, '', toUrl(h)); route(); }
// old links like /rg-admin/#/media still work
if (/^#\//.test(location.hash)) history.replaceState(null, '', toUrl(location.hash));
// links written as href="#/..." get their real address (so they also open in a new tab)
const fixLinks = el => (el.querySelectorAll ? el.querySelectorAll('a[href^="#/"]') : []).forEach(a => { a.setAttribute('href', toUrl(a.getAttribute('href'))); });
const ROUTES = [
  [/^#?\/?$/, 'dash', dash], [/^#\/blog$/, 'blog', blogList], [/^#\/blog\/new$/, 'blog', () => blogEdit(null)], [/^#\/blog\/edit\/(.+)$/, 'blog', m => blogEdit(decodeURIComponent(m[1]))],
  [/^#\/pages$/, 'pages', () => pageList('Main pages')], [/^#\/pages\/service$/, 'svc', () => pageList('Service pages')], [/^#\/pages\/industry$/, 'ind', () => pageList('Industry pages')], [/^#\/pages\/location$/, 'loc', () => pageList('Location pages')], [/^#\/pages\/work$/, 'work', () => pageList('Case studies')],
  [/^#\/pages\/edit\/(.+)$/, h => groupOf(decodeURIComponent(h.split('/edit/')[1])).nav, m => pageEdit(decodeURIComponent(m[1]))],
  [/^#\/menu$/, 'menu', menuEdit], [/^#\/redirects$/, 'redirects', redirectsEdit], [/^#\/media$/, 'media', mediaView], [/^#\/forms$/, 'forms', formsView], [/^#\/users$/, 'users', usersView], [/^#\/mcp$/, 'mcp', mcpView],
];
let lastHash = cur();
async function route() {
  if (S.dirty && cur() !== lastHash) {
    if (!(await modal({ title: 'Leave without saving?', body: '<p>You have changes on this screen that are not saved yet.</p>', ok: 'Leave', cancel: 'Stay', danger: true }))) { history.replaceState(null, '', toUrl(lastHash || '#/')); return; }
  }
  S.dirty = false; lastHash = cur(); closeRoleMenu();
  const h = cur();
  const r = ROUTES.find(x => x[0].test(h)) || ROUTES[0];
  const navKey = typeof r[1] === 'function' ? r[1](h) : r[1];
  $$('#apNav a').forEach(a => a.classList.toggle('on', a.dataset.r === navKey));
  moveInd();
  document.body.classList.remove('nav-open');
  offView();
  view.classList.remove('enter'); void view.offsetWidth;
  view.innerHTML = '<div class="ap-skel"><i></i><i></i><i></i><i></i></div>';
  view.classList.add('enter');
  if (!canNav(navKey)) { crumbs([['No access']]); view.innerHTML = `<div class="ap-empty"><h2>Your account can’t open this screen</h2><p>You’re signed in as <b>${esc(ROLE_INFO[myRole()].label)}</b>. ${esc(ROLE_INFO[myRole()].note)}</p><p><a class="ap-btn ghost" href="#/">Back to the dashboard</a></p></div>`; return; }
  try { await r[2](h.match(r[0])); } catch (e) { view.innerHTML = `<div class="ap-empty"><h2>Something went wrong</h2><p>${esc(e.message)}</p></div>`; }
  view.classList.remove('enter'); void view.offsetWidth; view.classList.add('enter');
  stagger(view);
  view.focus({ preventScroll: true }); window.scrollTo(0, 0);
}
function moveInd() {
  const a = $('#apNav a.on'), ind = $('.ap-ind');
  if (!a) { ind.style.opacity = 0; return; }
  ind.style.opacity = 1; ind.style.transform = `translateY(${a.offsetTop}px)`; ind.style.height = a.offsetHeight + 'px';
}
// the top bar names only the section that is open (e.g. "Location pages"), not the page inside it
function crumbs(parts) { $('#apCrumbs').innerHTML = `<b>${esc(parts[0][0])}</b>`; }
addEventListener('beforeunload', e => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* =====================================================================
   FORM ENTRIES (messages sent with the contact form)
   ===================================================================== */
function formsBadge(n) {
  const el = $('#apFormsN'); if (!el) return;
  n = +n || 0;
  const was = +el.dataset.n || 0; el.dataset.n = n;
  el.hidden = !n; el.textContent = n > 99 ? '99+' : n;
  if (n > was) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
}
/* New messages show up without reloading: the admin asks the server every 20 seconds while it is
   open (and straight away when you come back to its tab). */
let formsSeen = null, formsTimer = 0;
async function checkForms() {
  if (myRole() === 'author' || document.hidden) return;
  let r; try { r = await api('forms-count'); } catch (e) { return; }
  formsBadge(r.new);
  const id = r.latest && r.latest.id;
  if (formsSeen !== null && id && id !== formsSeen) {
    toast('New message from ' + (r.latest.name || 'the contact form') + '.', 'info', 6000);
    if (/^#\/forms$/.test(cur()) && !S.formsBusy) route();
  }
  if (id) formsSeen = id;
}
function watchForms() {
  clearInterval(formsTimer);
  formsTimer = setInterval(checkForms, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForms(); });
  addEventListener('focus', checkForms);
  checkForms();
}
const FSTATUS = { new: ['New', 'warn'], read: ['Read', ''], replied: ['Replied', 'ok'] };
const fullDate = iso => { const d = new Date(String(iso).replace(' ', 'T').replace(/([+-]\d\d)$/, '$1:00')); return isNaN(d) ? '' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }); };
const mailNote = v => !v ? '<span class="ap-pill">Not recorded</span>' : v === 'sent' ? '<span class="ap-pill ok">Sent</span>'
  : v === 'off' ? '<span class="ap-pill">Email not set up</span>' : /^saved/.test(v) ? '<span class="ap-pill">Saved to .data/outbox (this computer)</span>'
  : `<span class="ap-pill chg" title="${esc(v)}">Not sent</span>`;

async function formsView() {
  crumbs([['Form entries']]);
  const r = await api('forms');
  const items = r.items || [];
  formsBadge(items.filter(x => x.status === 'new').length);
  const st = { q: '', status: 'all', page: pageMem.forms || 1, open: null };
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>Form entries</h1><p class="ap-muted">Messages sent with the contact form on the website, newest first.</p></div>
    <div class="ap-headact">${myRole() === 'admin' ? `<button class="ap-btn ghost" type="button" data-mailset>${ico('key')}Email settings</button>` : ''}<button class="ap-btn ghost" type="button" data-csv ${items.length ? '' : 'disabled'}>${ico('down')}Download CSV</button></div></div>
  ${r.mail && !r.mail.ready ? `<div class="ap-fx-note" data-in>${ico('bolt')}<p><b>Email notifications are off.</b> Messages are saved here, but no emails go out until the email settings (SMTP) are added. Team emails go to <b>${esc((r.mail.to || []).join(', '))}</b>.</p>${myRole() === 'admin' ? `<button type="button" class="ap-btn red" data-mailset>Set up email</button>` : ''}</div>`
    : r.mail ? `<div class="ap-fx-note ok" data-in>${ico('save')}<p><b>Email notifications are on.</b> New messages are emailed to <b>${esc((r.mail.to || []).join(', '))}</b>, and the sender gets a confirmation.</p></div>` : ''}
  <div class="ap-tools" data-in>
    <label class="ap-search">${ico('search')}<input type="search" placeholder="Search names, emails, messages…" aria-label="Search messages"></label>
    <div class="ap-seg" role="tablist">${[['all', 'All'], ['new', 'New'], ['read', 'Read'], ['replied', 'Replied']].map(([k, t], i) => `<button type="button" data-s="${k}" class="${i ? '' : 'on'}">${t} <em data-n="${k}"></em></button>`).join('')}</div>
  </div>
  <div class="ap-fx" data-in>
    <div class="ap-fx-list"><ul id="apFL"></ul><div class="ap-pager" id="apFM"></div></div>
    <article class="ap-fx-card" id="apFD" aria-live="polite"></article>
  </div>`;
  const list = $('#apFL'), more = $('#apFM'), card = $('#apFD'), box = $('.ap-fx', view);
  const counts = () => { const c = { all: items.length, new: 0, read: 0, replied: 0 }; items.forEach(x => c[x.status] = (c[x.status] || 0) + 1);
    $$('[data-n]', view).forEach(e => e.textContent = c[e.dataset.n] || ''); formsBadge(c.new); };
  const match = () => { const q = st.q.toLowerCase();
    return items.filter(x => (st.status === 'all' || x.status === st.status) && (!q || [x.name, x.email, x.company, x.message, x.interests].join(' ').toLowerCase().includes(q))); };
  const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
  const draw = () => {
    const f = match(), pages = Math.max(1, Math.ceil(f.length / PER)); if (st.page > pages) st.page = pages;
    list.innerHTML = f.slice((st.page - 1) * PER, st.page * PER).map((x, i) => `
      <li style="--d:${Math.min(i, 12) * 30}ms"><button type="button" class="ap-fx-row${x.status === 'new' ? ' new' : ''}${st.open === x.id ? ' on' : ''}" data-id="${esc(x.id)}">
        <span class="ap-fx-av">${esc(initials(x.name))}</span>
        <span class="ap-fx-main"><b>${esc(x.name)}</b><small>${esc(x.email)}</small><span>${esc(String(x.message).slice(0, 110))}</span></span>
        <span class="ap-fx-meta"><time datetime="${esc(x.created_at)}">${esc(ago(x.created_at))}</time>${x.status === 'new' ? '<i class="ap-fx-dot" aria-label="New"></i>' : x.status === 'replied' ? '<span class="ap-pill ok">Replied</span>' : ''}</span>
      </button></li>`).join('') || `<li class="ap-empty"><p>${items.length ? 'No messages match.' : 'No messages yet. They show up here as soon as someone sends the contact form.'}</p></li>`;
    pager(more, 'forms', f.length, st.page, n => { st.page = pageMem.forms = n; draw(); });
    counts();
  };
  const show = x => {
    st.open = x ? x.id : null; box.classList.toggle('open', !!x);
    $$('.ap-fx-row', list).forEach(b => b.classList.toggle('on', b.dataset.id === st.open));
    if (!x) { card.innerHTML = `<div class="ap-fx-empty">${ico('page')}<p>Pick a message to read it.</p></div>`; return; }
    const chips = String(x.interests || '').split(',').map(s => s.trim()).filter(Boolean);
    card.innerHTML = `
      <div class="ap-fx-top"><button type="button" class="ap-btn ghost ap-fx-back" data-back>${ico('back')}All messages</button>
        <span class="ap-pill ${FSTATUS[x.status] ? FSTATUS[x.status][1] : ''}">${FSTATUS[x.status] ? FSTATUS[x.status][0] : esc(x.status)}</span></div>
      <div class="ap-fx-who"><span class="ap-fx-av big">${esc(initials(x.name))}</span><div><h2>${esc(x.name)}</h2><a href="mailto:${esc(x.email)}">${esc(x.email)}</a><small>${esc(fullDate(x.created_at))}</small></div></div>
      <dl class="ap-fx-kv">
        <div><dt>Business or website</dt><dd>${esc(x.company || '-')}</dd></div>
        <div><dt>Monthly budget</dt><dd>${esc(x.budget || 'Not sure yet')}</dd></div>
        <div class="wide"><dt>Interested in</dt><dd>${chips.length ? chips.map(c => `<span class="ap-fx-chip">${esc(c)}</span>`).join('') : 'Not specified'}</dd></div>
      </dl>
      <div class="ap-fx-msg">${esc(x.message)}</div>
      <div class="ap-fx-mail"><span>Team email ${mailNote(x.mail_admin)}</span><span>Confirmation to sender ${mailNote(x.mail_user)}</span></div>
      <div class="ap-fx-acts">
        <a class="ap-btn red" href="mailto:${esc(x.email)}?subject=${encodeURIComponent('Re: your message to ReachGiant')}" data-reply>${ico('ext')}Reply by email</a>
        ${x.status !== 'replied' ? `<button type="button" class="ap-btn ghost" data-st="replied">${ico('save')}Mark as replied</button>` : ''}
        ${x.status !== 'new' ? `<button type="button" class="ap-btn ghost" data-st="new">Mark as unread</button>` : ''}
        <button type="button" class="ap-btn ghost danger-t" data-del>${ico('trash')}Delete</button>
      </div>`;
    card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  };
  const setStatus = async (x, status, quiet) => {
    const was = x.status; x.status = status; draw(); if (st.open === x.id) show(x);
    try { const res = await api('forms', { method: 'POST', body: { action: 'status', ids: [x.id], status } }); if (res.forms) formsBadge(res.forms.new); if (!quiet) toast(status === 'replied' ? 'Marked as replied.' : status === 'new' ? 'Marked as unread.' : 'Marked as read.'); }
    catch (e) { x.status = was; draw(); if (st.open === x.id) show(x); toast(e.message, 'err'); }
  };
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-id]'); if (!b) return;
    const x = items.find(i => i.id === b.dataset.id); if (!x) return;
    show(x); if (x.status === 'new') setStatus(x, 'read', true);
    if (matchMedia('(max-width:1000px)').matches) window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  card.addEventListener('click', async e => {
    const x = items.find(i => i.id === st.open); if (!x) return;
    if (e.target.closest('[data-back]')) return show(null);
    if (e.target.closest('[data-reply]') && x.status !== 'replied') setTimeout(() => setStatus(x, 'replied', true), 400);
    const sb = e.target.closest('[data-st]'); if (sb) return setStatus(x, sb.dataset.st);
    if (e.target.closest('[data-del]')) {
      if (!(await confirmBox('Delete this message?', `The message from “${esc(x.name)}” will be deleted from the admin. This can’t be undone.`))) return;
      try { const res = await api('forms', { method: 'POST', body: { action: 'delete', ids: [x.id] } }); items.splice(items.indexOf(x), 1); if (res.forms) formsBadge(res.forms.new); show(null); draw(); toast('Message deleted.'); }
      catch (err) { toast(err.message, 'err'); }
    }
  });
  $('.ap-search input', view).addEventListener('input', e => { st.q = e.target.value.trim(); st.page = 1; draw(); });
  $('.ap-seg', view).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; $$('.ap-seg button', view).forEach(x => x.classList.toggle('on', x === b)); st.status = b.dataset.s; st.page = 1; draw(); });
  $('[data-csv]', view).addEventListener('click', () => {
    const cols = [['created_at', 'Date'], ['name', 'Name'], ['email', 'Email'], ['company', 'Business or website'], ['budget', 'Budget'], ['interests', 'Interested in'], ['message', 'Message'], ['status', 'Status'], ['page', 'Page']];
    const cell = v => { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    const csv = '﻿' + [cols.map(c => cell(c[1])).join(','), ...match().map(x => cols.map(c => cell(x[c[0]])).join(','))].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'reachgiant-form-entries-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  $$('[data-mailset]', view).forEach(b => b.addEventListener('click', async () => { if (await mailSettings()) route(); }));
  draw(); show(null);
}

/* Email settings: the mailbox that sends the form emails (admins only) */
async function mailSettings() {
  let cur;
  try { cur = await api('mail-settings'); } catch (e) { toast(e.message, 'err'); return false; }
  const PRESETS = [['', 'Choose your email provider…'], ['smtp.gmail.com|465', 'Google Workspace / Gmail', 'G', '#EA4335'], ['smtp.office365.com|587', 'Microsoft 365 / Outlook', 'M', '#0F6CBD'], ['smtp.zoho.com|465', 'Zoho Mail', 'Z', '#E42527'], ['smtp.sendgrid.net|587', 'SendGrid', 'S', '#1A82E2'], ['smtp.resend.com|465', 'Resend', 'R', '#111111'], ['smtp.mailgun.org|587', 'Mailgun', 'M', '#C02126']];
  const curPreset = (PRESETS.find(x => x[0] && x[0] === cur.host + '|' + cur.port) || [''])[0];
  const saved = await modal({ title: 'Email settings', ok: 'Save settings', wide: true, form: async v => {
      try { await api('mail-settings', { method: 'POST', body: { host: v.host, port: v.port, user: v.user, pass: v.pass, fromName: v.fromName, fromEmail: v.fromEmail, to: v.to, confirm: v.confirm } }); return ''; }
      catch (e) { return e.message; }
    }, body: `
    <p class="ap-muted small" style="margin:0 0 14px">The mailbox that sends the contact form emails. ${cur.ready ? `<span class="ap-pill ok">Working${cur.source === 'environment' ? ': from the server settings' : ''}</span>` : '<span class="ap-pill warn">Not set up</span>'}</p>
    <div class="ap-ms">
      <label class="ap-f wide"><span>Provider <small>fills in the server and port</small></span><select class="ap-select" data-preset>${PRESETS.map(([v, l, i, c]) => `<option value="${v}"${v === curPreset ? ' selected' : ''}${i ? ` data-ini="${i}" data-col="${c}" data-hint="${v.replace('|', ' · port ')}"` : ''}>${l}</option>`).join('')}</select></label>
      <label class="ap-f"><span>SMTP server</span><input name="host" value="${esc(cur.host)}" placeholder="smtp.gmail.com" autocomplete="off" spellcheck="false"></label>
      <label class="ap-f"><span>Port</span><select class="ap-select" name="port">${[465, 587, 2525, 25].map(n => `<option value="${n}"${+cur.port === n ? ' selected' : ''} data-hint="${n === 465 ? 'SSL, most common' : n === 587 ? 'STARTTLS' : n === 2525 ? 'alternative' : 'plain, rarely allowed'}">${n}${n === 465 ? ' (SSL)' : n === 587 ? ' (STARTTLS)' : ''}</option>`).join('')}</select></label>
      <label class="ap-f"><span>User name <small>usually the full email address</small></span><input name="user" value="${esc(cur.user)}" placeholder="big@reachgiant.com" autocomplete="off" spellcheck="false"></label>
      <label class="ap-f"><span>Password <small>${cur.passSet ? 'saved: leave empty to keep it' : 'for Google: an App Password'}</small></span><input name="pass" type="password" placeholder="${cur.passSet ? '••••••••••••' : ''}" autocomplete="new-password"></label>
      <label class="ap-f"><span>Sender name</span><input name="fromName" value="${esc(cur.fromName)}" placeholder="ReachGiant"></label>
      <label class="ap-f"><span>Sender email <small>empty: the user name</small></span><input name="fromEmail" value="${esc(cur.fromEmail)}" placeholder="big@reachgiant.com" spellcheck="false"></label>
      <label class="ap-f wide"><span>Send new messages to <small>separate several with commas</small></span><input name="to" value="${esc(cur.to)}" placeholder="big@reachgiant.com" spellcheck="false"></label>
      <label class="ap-check wide"><input type="checkbox" name="confirm"${cur.confirm ? ' checked' : ''}><span>Send a “thanks, we got your message” email to the person who filled in the form</span></label>
    </div>
    <div class="ap-ms-test"><input type="email" data-testto value="${esc((S.me && S.me.email) || '')}" aria-label="Send the test to"><button type="button" class="ap-btn ghost" data-test>${ico('ext')}Send a test email</button><span data-testmsg></span></div>
    <p class="ap-muted small" style="margin:12px 0 0">${ico('lock')} The password is stored encrypted and is never shown again. Save first, then send a test.</p>`,
    onOpen: m => {
      const portSel = fancySelect($('[name="port"]', m));
      fancySelect($('[data-preset]', m));
      $('[data-preset]', m).addEventListener('change', e => { const [h, pt] = e.target.value.split('|'); if (!h) return; const hi = $('[name="host"]', m); hi.value = h; hi.classList.remove('ap-flash'); void hi.offsetWidth; hi.classList.add('ap-flash'); portSel.set(pt); });
      $('[data-test]', m).addEventListener('click', async e => {
        const b = e.currentTarget, out = $('[data-testmsg]', m); b.classList.add('busy'); out.className = ''; out.textContent = 'Sending…';
        try { const r = await api('mail-settings', { method: 'POST', body: { action: 'test', to: $('[data-testto]', m).value } }); out.className = 'ok'; out.textContent = 'Sent to ' + r.to + '. Check the inbox (and spam).'; }
        catch (err) { out.className = 'err'; out.textContent = err.message; }
        b.classList.remove('busy');
      });
    } });
  if (saved) toast('Email settings saved. Use “Send a test email” to check them.');
  return !!saved;
}

/* =====================================================================
   DASHBOARD
   ===================================================================== */
async function dash() {
  crumbs([['Dashboard']]);
  const b = S.boot = await api('bootstrap');
  if (b.forms) formsBadge(b.forms.new);
  setPending(b.pending);
  const hour = new Date().getHours(), hi = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const label = { blog: 'Blog post', pages: 'Page', settings: 'Menu & footer' };
  const link = r => r.collection === 'blog' ? '#/blog/edit/' + encodeURIComponent(r.slug) : r.collection === 'pages' ? '#/pages/edit/' + encodeURIComponent(r.slug) : '#/menu';
  view.innerHTML = `
  <section class="ap-hello" data-in>
    <div><p class="ap-eye"><span class="dot"></span>${esc(hi)}</p><h1>${esc((b.me.name || 'there').split(' ')[0])}, here’s your website.</h1>
    <p class="ap-lead">Write blog posts, change the text on any page, and edit the menu and footer. <b>Save &amp; publish</b> puts a change on the website straight away.</p></div>
    <svg class="ap-hello-mark" viewBox="522 320 184 156" aria-hidden="true"><use href="#rmark"/></svg>
  </section>
  <section class="ap-stats">
    ${[['posts', 'Blog posts', '#/blog'], ['live', 'Live on the website', '#/blog'], ['drafts', 'Drafts', '#/blog'], ['pagesEdited', 'Pages with text changes', '#/pages']].map(([k, t, h]) =>
      `<a class="ap-stat" href="${h}" data-in><b data-n="${b.counts[k]}">0</b><span>${t}</span></a>`).join('')}
  </section>
  <div class="ap-grid2">
    <section class="ap-card ap-pubcard ${b.pending ? 'has' : ''}" data-in>
      <h2>${b.pending ? `<b>${b.pending}</b> saved change${b.pending > 1 ? 's' : ''} waiting` : 'Everything is published'}</h2>
      <p>${b.pending ? 'Some saved changes aren’t on the website yet (for example new copies). Press Publish to put them all live.' : 'The website shows everything that has been saved.'}</p>
      <p class="ap-muted">${b.lastPublish ? 'Last published ' + esc(ago(b.lastPublish.at)) + (b.lastPublish.by_user ? ' by ' + esc(b.lastPublish.by_user) : '') : 'Not published from the admin yet.'}
      · ${b.publishMode === 'local' ? 'On this computer, Publish updates the site straight away.' : b.publishMode === 'netlify' ? 'On Netlify, Publish also starts a new deploy; the website updates about a minute after.' : 'On Netlify, Publish shows on the website within about a minute (no deploy needed).'}</p>
      <button type="button" class="ap-btn red" data-pub>${ico('up')}Publish now</button>
    </section>
    <section class="ap-card" data-in>
      <h2>Quick actions</h2>
      <div class="ap-quick">
        <a href="#/blog/new">${ico('plus')}<span><b>Write a blog post</b><small>With pictures and its own page</small></span></a>
        <a href="#/pages">${ico('page')}<span><b>Change text on a page</b><small>Click any text in the preview</small></span></a>
        <a href="#/menu">${ico('edit')}<span><b>Edit the menu or footer</b><small>Links, email, social</small></span></a>
      </div>
    </section>
  </div>
  <section class="ap-card" data-in>
    <h2>Recent changes</h2>
    ${b.recent.length ? `<ul class="ap-recent">${b.recent.map(r => `<li><a href="${link(r)}"><span class="ap-pill">${esc(label[r.collection] || r.collection)}</span><b>${esc(r.slug)}</b><small>${esc(ago(r.updated_at))}${r.updated_by ? ' · ' + esc(r.updated_by) : ''}</small></a></li>`).join('')}</ul>` : '<p class="ap-muted">Nothing edited yet. Your changes will show up here.</p>'}
  </section>`;
  $$('[data-n]', view).forEach(e => countUp(e, +e.dataset.n));
  $('[data-pub]', view).addEventListener('click', publish);
  if (b.imported) toast(`Imported ${b.imported} items from the website into the database.`, 'info', 6000);
}

/* =====================================================================
   PUBLISH
   ===================================================================== */
async function publish(e) {
  const btn = (e && e.currentTarget) || $('#apPub');
  closeProf();
  if (btn.classList.contains('busy')) return;
  if (S.dirty && !(await modal({ title: 'Publish without the unsaved changes?', body: '<p>This screen has changes that are not saved. Only saved changes are published.</p>', ok: 'Publish anyway' }))) return;
  btn.classList.add('busy');
  try {
    const r = await api('publish', { method: 'POST' });
    btn.classList.remove('busy');
    if (!r.ok) throw new Error(r.message);
    btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1800);
    toast(r.message, 'ok', 5000);
    S.index = null;
    if (typeof r.pending === 'number') setPending(r.pending);
    if (cur() === '#/') setTimeout(route, 900);
  } catch (err) { btn.classList.remove('busy'); toast(err.message, 'err', 8000); }
}

/* after "Save & publish": say whether the website is updated */
function savedToast(r, what) {
  const p = r && r.published;
  if (!p) return toast(what + ' saved.');
  if (!p.ok) return toast(what + ' saved, but the website didn’t update: ' + p.message, 'err', 9000);
  toast(p.mode === 'local' ? what + ' saved and live on the website.' : what + ' saved and published. It shows on the website within about a minute.', 'ok', 5000);
}

/* ---------- Edit / Duplicate / Publish / Delete on every row ---------- */
const STATE_PILL = { draft: '<span class="ap-pill warn">Not published</span>', changed: '<span class="ap-pill chg">Unpublished changes</span>' };
function rowActs(editHref, state, del, vis) {
  return `<span class="ap-acts">
    ${vis ? `<button type="button" class="ap-act vis${vis.hidden ? ' off' : ''}" data-act="vis" data-tip="${vis.hidden ? 'Put it back on the website' : 'Take it off the website (visitors get “Page not found”)'}">${ico(vis.hidden ? 'eye' : 'eyeoff')}<span>${vis.hidden ? 'Put live' : 'Move to draft'}</span></button>` : '<span class="ap-act-gap" aria-hidden="true"></span>'}
    <a class="ap-act" href="${editHref}" data-tip="Edit" aria-label="Edit">${ico('edit')}</a>
    <button type="button" class="ap-act" data-act="dup" data-tip="Duplicate" aria-label="Duplicate">${ico('copy')}</button>
    <button type="button" class="ap-act del" data-act="del" data-tip="${esc(del.tip || 'Delete')}" aria-label="Delete"${del.off ? ' disabled' : ''}>${ico('trash')}</button>
  </span>`;
}
async function publishOne(c, s, btn) {
  if (btn) btn.classList.add('busy');
  try {
    const r = await api('publish', { method: 'POST', body: { c, s } });
    if (!r.ok) throw new Error(r.message);
    toast(r.message, 'ok', 5000); S.index = null;
    if (typeof r.pending === 'number') setPending(r.pending);
    return true;
  } catch (e) { toast(e.message, 'err', 8000); return false; } finally { if (btn) btn.classList.remove('busy'); }
}
// an unused address: about-copy, about-copy-2, …
function freeSlug(base, taken) { let s = base + '-copy', n = 1; while (taken.has(s)) s = `${base}-copy-${++n}`; return s; }

/* numbered pages under a list: « 1 2 3 … 12 » plus "Showing 1–20 of 238".
   The page you were on is remembered, so coming back from an editor lands on it again. */
const PER = 20;
const pageMem = {};
function pager(box, key, total, page, go) {
  const pages = Math.max(1, Math.ceil(total / PER));
  if (total <= PER) { box.innerHTML = total ? `<p class="ap-pginfo">${total} ${total === 1 ? 'item' : 'items'}</p>` : ''; return; }
  const nums = [];
  for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1 || (page <= 3 && i <= 4) || (page >= pages - 2 && i >= pages - 3)) nums.push(i);
  let html = '', last = 0;
  nums.forEach(i => { if (i - last > 1) html += '<span class="ap-pgdots">…</span>'; html += `<button type="button" data-pg="${i}" class="${i === page ? 'on' : ''}" ${i === page ? 'aria-current="page"' : ''}>${i}</button>`; last = i; });
  const from = (page - 1) * PER + 1, to = Math.min(total, page * PER);
  box.innerHTML = `<p class="ap-pginfo">Showing <b>${from}–${to}</b> of <b>${total}</b></p>
    <nav class="ap-pg" aria-label="Pages"><button type="button" class="ap-pgarr" data-pg="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Previous page">${ico('back')}</button>${html}<button type="button" class="ap-pgarr nx" data-pg="${page + 1}" ${page === pages ? 'disabled' : ''} aria-label="Next page">${ico('back')}</button></nav>`;
  box.onclick = e => { const b = e.target.closest('[data-pg]'); if (!b || b.disabled) return; const n = +b.dataset.pg; if (n < 1 || n > pages || n === page) return; pageMem[key] = n; go(n); view.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); };
}

/* =====================================================================
   BLOG LIST
   ===================================================================== */
async function blogList() {
  crumbs([['Blog posts']]);
  const items = (await loadBlog()).map(x => ({ slug: x.slug, ...x.data, _u: x.updated_at, _st: x.state }));
  // newest first; posts without a date keep the old blog's order
  items.sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.order || 0) - (b.order || 0));
  const st = { q: '', status: 'all', topic: '', page: pageMem.blog || 1 };
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>Blog posts</h1><p class="ap-muted">${items.length} posts · ${items.filter(p => String(p.body || '').trim()).length} with their own page on this site</p></div>
    <a class="ap-btn red" href="#/blog/new">${ico('plus')}New post</a></div>
  <div class="ap-tools" data-in>
    <label class="ap-search">${ico('search')}<input type="search" placeholder="Search titles, authors…" aria-label="Search posts"></label>
    <div class="ap-seg" role="tablist">${[['all', 'All'], ['live', 'Live'], ['draft', 'Draft'], ['scheduled', 'Scheduled']].map(([k, t], i) => `<button type="button" data-s="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
    <select class="ap-select" aria-label="Topic"><option value="">All topics</option>${TOPICS.slice(1).map(t => `<option value="${t[0]}">${t[1]}</option>`).join('')}</select>
  </div>
  <ul class="ap-list" id="apBL"></ul>
  <div class="ap-pager" id="apBM"></div>`;
  const list = $('#apBL'), more = $('#apBM');
  const draw = () => {
    const q = st.q.toLowerCase();
    const f = items.filter(p => (!q || (p.title + ' ' + p.author + ' ' + p.slug).toLowerCase().includes(q))
      && (st.status === 'all' || postState(p) === st.status)
      && (!st.topic || p.topic === st.topic));
    const pages = Math.max(1, Math.ceil(f.length / PER)); if (st.page > pages) st.page = pages;
    list.innerHTML = f.slice((st.page - 1) * PER, st.page * PER).map((p, i) => `
      <li class="ap-row" data-slug="${esc(p.slug)}" style="--d:${Math.min(i, 12) * 30}ms"><a href="#/blog/edit/${encodeURIComponent(p.slug)}">
        <span class="ap-thumb">${p.image ? `<img src="${esc(thumbSrc(p.image))}"${thumbFb(p.image)} alt="" loading="lazy" decoding="async" onerror="if(!this.dataset.fb)this.remove()">` : ''}<svg viewBox="522 320 184 156"><use href="#rmark"/></svg></span>
        <span class="ap-li-main"><b>${esc(p.title)}</b><small>${esc(niceDate(p.date))}${p.author ? ' · ' + esc(p.author) : ''}${p.topic ? ' · ' + esc(topicName(p.topic)) : ''}</small></span>
        <span class="ap-li-tags">${String(p.body || '').trim() ? '' : '<span class="ap-pill">Links out</span>'}${postState(p) === 'draft' ? '<span class="ap-pill warn">Draft</span>' : postState(p) === 'scheduled' ? `<span class="ap-pill sched" title="Goes live ${esc(niceDT(p.publish_at))}">Scheduled · ${esc(niceDT(p.publish_at))}</span>` : '<span class="ap-pill ok">Live</span>'}</span>
      </a>${rowActs('#/blog/edit/' + encodeURIComponent(p.slug), p._st, {}, { hidden: p.published === false })}</li>`).join('') || '<li class="ap-empty"><p>No posts match.</p></li>';
    pager(more, 'blog', f.length, st.page, n => { st.page = n; draw(); });
  };
  draw();
  list.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || b.classList.contains('busy')) return;
    const li = b.closest('[data-slug]'), slug = li.dataset.slug, p = items.find(x => x.slug === slug);
    if (b.dataset.act === 'vis') {
      b.classList.add('busy');
      try {
        const full = (await api('item?c=blog&s=' + encodeURIComponent(slug))).data;
        const toDraft = full.published !== false;
        const data = { ...full, published: !toDraft }; if (toDraft) delete data.publish_at;
        const r = await api('item?c=blog&s=' + encodeURIComponent(slug), { method: 'PUT', body: { data, publish: true } });
        setPending(r.pending); S.blog = null; p.published = !toDraft; if (toDraft) delete p.publish_at; p._st = 'live'; draw();
        toast(toDraft ? 'Moved to drafts: it’s off the website.' : 'Published: it’s on the website.', 'ok', 4000);
      } catch (err) { b.classList.remove('busy'); toast(err.message, 'err'); }
    } else if (b.dataset.act === 'pub') {
      if (await publishOne('blog', slug, b)) { p._st = 'live'; draw(); }
    } else if (b.dataset.act === 'del') {
      const live = p._st !== 'draft';
      if (!(await confirmBox('Delete this post?', `“${esc(p.title)}” will be deleted${live ? ' and taken off the website' : ''}. This can’t be undone.`))) return;
      b.classList.add('busy');
      try {
        const r = await api('item?c=blog&s=' + encodeURIComponent(slug), { method: 'DELETE' });
        setPending(r.pending); S.blog = null; items.splice(items.indexOf(p), 1);
        li.classList.add('out'); setTimeout(draw, 320);
        toast(r.published && !r.published.ok ? 'Deleted, but the website didn’t update: ' + r.published.message : 'Post deleted.', r.published && !r.published.ok ? 'err' : 'ok', 5000);
      } catch (err) { b.classList.remove('busy'); toast(err.message, 'err'); }
    } else if (b.dataset.act === 'dup') {
      const taken = new Set(items.map(x => x.slug));
      const res = await modal({ title: 'Duplicate post', ok: 'Duplicate', form: true, body: `
        <label class="ap-f"><span>Title</span><input name="title" value="${esc(p.title + ' (copy)')}" required></label>
        <label class="ap-slug"><span>reachgiant.com/blog-post/</span><input name="slug" value="${esc(freeSlug(slug, taken))}" aria-label="Address" spellcheck="false"></label>
        <p class="ap-muted small">The copy starts as a <b>Draft</b>. Open it, turn on “Show on the website” and press Save &amp; publish when it’s ready.</p>` });
      if (!res) return;
      const ns = slugify(res.slug || res.title);
      if (taken.has(ns)) return toast('Another post already uses that address.', 'err');
      const { slug: _s, _u, _st, ...data } = p;
      try {
        // the list holds no article text, so read the full post before copying it
        const full = await api('item?c=blog&s=' + encodeURIComponent(slug)); data.body = (full.item && full.item.data && full.item.data.body) || '';
        const r = await api('item?c=blog&s=' + encodeURIComponent(ns), { method: 'PUT', body: { create: true, publish: true, data: { ...data, title: res.title.trim() || p.title, published: false } } });
        setPending(r.pending); S.blog = null;
        items.unshift({ slug: ns, ...r.item.data, _u: r.item.updated_at, _st: r.item.state });
        st.q = ''; st.page = pageMem.blog = 1; $('.ap-search input', view).value = ''; draw();
        toast('Copy made. It’s hidden until you show it and save.');
      } catch (err) { toast(err.message, 'err'); }
    }
  });
  let tm; $('.ap-search input', view).addEventListener('input', e => { clearTimeout(tm); tm = setTimeout(() => { st.q = e.target.value; st.page = pageMem.blog = 1; draw(); }, 150); });
  $('.ap-seg', view).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('.ap-seg button', view).forEach(x => x.classList.toggle('on', x === b)); st.status = b.dataset.s; st.page = pageMem.blog = 1; draw(); });
  $('.ap-select', view).addEventListener('change', e => { st.topic = e.target.value; st.page = pageMem.blog = 1; draw(); });
}

/* =====================================================================
   BLOG EDITOR
   ===================================================================== */
async function blogEdit(slug) {
  const isNew = !slug;
  let item = { title: '', date: new Date().toISOString().slice(0, 10), author: S.me.name || '', topic: '', image: '', image_alt: '', excerpt: '', link: '', published: true, body: '' };
  if (!isNew) { const r = await api('item?c=blog&s=' + encodeURIComponent(slug)); item = { ...item, ...r.data }; }
  let slugTouched = !isNew;
  crumbs([['Blog posts', '#/blog'], [isNew ? 'New post' : 'Edit post']]);
  view.innerHTML = `
  <div class="ap-head" data-in>
    <div><a class="ap-back" href="#/blog">${ico('back')}All posts</a><h1>${isNew ? 'New post' : 'Edit post'}</h1></div>
    <div class="ap-headact">
      ${isNew ? '' : `<button type="button" class="ap-btn ghost danger-t" data-del>${ico('trash')}Delete</button>`}
      ${isNew ? '' : `<a class="ap-btn ghost" target="_blank" rel="noopener" href="${String(item.body || '').trim() ? '/blog-post/' + esc(slug) : esc(item.link || '/blog')}">${ico('ext')}View</a>`}
      <button type="button" class="ap-btn red" data-save>${ico('save')}<span>${myRole() === 'author' ? 'Save for review' : 'Save &amp; publish'}</span></button>
    </div>
  </div>
  <div class="ap-edit">
    <div class="ap-col">
      <section class="ap-card" data-in>
        <input class="ap-title" name="title" placeholder="Post title" value="${esc(item.title)}" aria-label="Title">
        <label class="ap-slug ap-slug-edit"><span>reachgiant.com/blog-post/</span><input name="slug" value="${esc(slug || '')}" aria-label="Address" spellcheck="false"><i>${ico('edit')}Edit address</i></label>
        <p class="ap-slug-note" data-slugnote hidden>${ico('bolt')}<span>The old address <b>/blog-post/${esc(slug || '')}</b> will forward to the new one automatically.</span></p>
        <label class="ap-f"><span>Short summary <small>shown under the title and in Google</small></span><textarea name="excerpt" rows="2" maxlength="400">${esc(item.excerpt)}</textarea></label>
      </section>
      <section class="ap-card ap-seo" data-in>
        <div class="ap-seo-h"><h3>Google search</h3><span class="ap-muted small">Leave empty to use the title and summary</span></div>
        <label class="ap-f"><span>Meta title <small data-c="seo_title"></small></span><input name="seo_title" value="${esc(item.seo_title || '')}" maxlength="120"></label>
        <label class="ap-f"><span>Meta description <small data-c="seo_description"></small></span><textarea name="seo_description" rows="2" maxlength="300">${esc(item.seo_description || '')}</textarea></label>
        <div class="ap-serp"><small data-serp-u></small><b data-serp-t></b><p data-serp-d></p></div>
      </section>
      <section class="ap-card ap-md" data-in>
        <div class="ap-mdbar">
          <div class="ap-mdtools">
            <button type="button" data-md="h2" title="Section heading">H2</button><button type="button" data-md="h3" title="Smaller heading">H3</button>
            <button type="button" data-md="b" title="Bold (Ctrl+B)"><b>B</b></button><button type="button" data-md="i" title="Italic (Ctrl+I)"><i>I</i></button>
            <button type="button" data-md="ul" title="List">• List</button><button type="button" data-md="ol" title="Numbered list">1. List</button>
            <button type="button" data-md="q" title="Quote">“ ”</button><button type="button" data-md="a" title="Link">Link</button>
            <button type="button" data-md="img" title="Picture">${ico('img')}</button><button type="button" data-md="hr" title="Divider">—</button>
          </div>
          <div class="ap-seg small" data-mode><button type="button" data-m="write" class="on" title="Write like in Google Docs. Paste from Docs or Word and the formatting stays.">Write</button><button type="button" data-m="code" title="The article as text with formatting marks">Code</button><button type="button" data-m="preview" title="How the article looks on the website">Preview</button></div>
        </div>
        <div class="ap-mdwrap" data-view="write">
          <div class="ap-rich" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Article text" data-ph="Write the article here, or paste it from Google Docs or Word. Headings, bold, links, lists, tables and pictures keep their formatting."></div>
          <textarea name="body" class="ap-mdta" placeholder="Write the article here.&#10;&#10;## A section heading&#10;&#10;Plain paragraphs, **bold**, *italic*, [links](https://…) and lists.&#10;&#10;Leave it empty to link to an article on another site instead.">${esc(item.body)}</textarea>
          <article class="ap-mdprev ba-body"></article>
        </div>
        <p class="ap-mdfoot"><span data-words></span><span>Ctrl+S saves</span></p>
      </section>
    </div>
    <aside class="ap-col side">
      <section class="ap-card" data-in>
        <h3>Publishing</h3>
        <input type="checkbox" name="published" hidden ${item.published !== false ? 'checked' : ''}><input type="checkbox" name="schedule" hidden ${item.publish_at && Date.parse(item.publish_at) > Date.now() ? 'checked' : ''}>
        <div class="ap-status" role="radiogroup" aria-label="Status">${[['live', 'eye', 'Live'], ['scheduled', 'clock', 'Scheduled'], ['draft', 'eyeoff', 'Draft']].map(([k, ic, t]) => `<button type="button" role="radio" data-status="${k}">${ico(ic)}${t}</button>`).join('')}</div>
        <div class="ap-f" data-schedat hidden><span>Go live on</span><input type="hidden" name="publish_at" value="${esc(localDT(item.publish_at))}"><button type="button" class="ap-dtbtn" data-dt="publish_at" data-time="1"></button></div>
        <p class="ap-muted small ap-schednote" data-schednote></p>
        <div class="ap-f"><span>Date</span><input type="hidden" name="date" value="${esc(item.date)}"><button type="button" class="ap-dtbtn" data-dt="date"></button></div>
        <label class="ap-f"><span>Author</span><input name="author" value="${esc(item.author)}"></label>
        <label class="ap-f"><span>Topic</span><select name="topic">${TOPICS.map(t => `<option value="${t[0]}" ${t[0] === (item.topic || '') ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></label>
      </section>
      <section class="ap-card" data-in>
        <h3>Picture</h3>
        <div class="ap-drop ${item.image ? 'has' : ''}" tabindex="0" role="button" aria-label="Choose a picture">
          <img alt="" ${item.image ? `src="${esc(imgSrc(item.image))}"` : ''}>
          <span class="ap-drop-t">${ico('img')}<b>Choose from Pictures</b><small>or drop a new picture here · wide pictures work best</small></span>
          <button type="button" class="ap-drop-x" aria-label="Remove the picture">${ico('x')}</button>
          <i class="ap-drop-bar"></i>
        </div>
        <input type="file" accept="image/*" hidden data-file>
        <label class="ap-f"><span>Or paste a picture address</span><input name="image" value="${esc(item.image)}" placeholder="https://…"></label>
        <label class="ap-f"><span>Picture description <small>for screen readers and Google</small></span><input name="image_alt" value="${esc(item.image_alt)}"></label>
      </section>
      <section class="ap-card" data-in>
        <h3>Article elsewhere</h3>
        <p class="ap-muted small">Only used when the article text is empty: the card on the Blog page opens this address.</p>
        <label class="ap-f"><input name="link" value="${esc(item.link)}" placeholder="https://www.reachgiant.com/blog-post/…"></label>
      </section>
    </aside>
  </div>`;
  const f = n => $(`[name="${n}"]`, view);
  const ta = f('body'), prev = $('.ap-mdprev', view), wrap = $('.ap-mdwrap', view);
  const schedUI = () => {
    const on = f('published').checked, sch = on && f('schedule').checked;
    view.querySelectorAll('[data-status]').forEach(b => { const k = b.dataset.status, act = k === (!on ? 'draft' : sch ? 'scheduled' : 'live'); b.classList.toggle('on', act); b.setAttribute('aria-checked', act); });
    $('[data-schedat]', view).hidden = !sch;
    if (sch && !f('publish_at').value) { const d = new Date(Date.now() + 864e5); d.setHours(9, 0, 0, 0); f('publish_at').value = localDT(d.toISOString()); }
    const t = sch && f('publish_at').value ? new Date(f('publish_at').value) : null;
    $('[data-schednote]', view).textContent = !on ? 'Draft: only people in this admin panel can see it.'
      : sch ? (t && t > new Date() ? 'Stays hidden until ' + niceDT(t.toISOString()) + ', then appears on the website and the Blog page by itself.' : 'Pick a time in the future.')
      : 'Live: shown on the website as soon as you save.';
    view.querySelectorAll('[data-dt]').forEach(dtLabel);
  };
  view.querySelectorAll('[data-status]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.status;
    f('published').checked = k !== 'draft'; f('schedule').checked = k === 'scheduled';
    schedUI(); f('published').dispatchEvent(new Event('change', { bubbles: true }));
  }));
  view.querySelectorAll('[data-dt]').forEach(bt => bt.addEventListener('click', () => dtPicker(bt, () => { schedUI(); f(bt.dataset.dt).dispatchEvent(new Event('change', { bubbles: true })); })));
  ['published', 'schedule', 'publish_at'].forEach(n => { f(n).addEventListener('input', schedUI); f(n).addEventListener('change', schedUI); });
  schedUI();
  const words = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; $('[data-words]', view).textContent = n + ' words · ' + Math.max(1, Math.round(n / 220)) + ' min read'; };
  const render = () => { prev.innerHTML = window.RGMarkdown.markdown(ta.value).replace(/src="(assets\/images\/uploads\/[^"]+)"/g, (_, p) => `src="${imgSrc(p)}"`) || '<p class="ap-muted">Nothing written yet.</p>'; };
  const dirty = () => { S.dirty = true; $('[data-save]', view).classList.add('pulse'); };
  // visual editor: shows the article formatted, like a document; the text behind it stays the same format as before
  const rich = $('.ap-rich', view);
  const toHtml = md => window.RGMarkdown.markdown(md).replace(/src="(assets\/images\/uploads\/[^"]+)"/g, (_, p) => `src="${imgSrc(p)}"`);
  const drawRich = () => { rich.innerHTML = ta.value.trim() ? toHtml(ta.value) : ''; };
  let syncT = 0, syncing = null;
  const fromRich = async () => {
    const c = rich.cloneNode(true);
    c.querySelectorAll('img').forEach(i => { const s = i.getAttribute('src') || '', m = /\/api\/cms\/file\?name=([^&]+)/.exec(s); if (m) i.setAttribute('src', 'assets/images/uploads/' + decodeURIComponent(m[1])); else if (/^\/assets\//.test(s)) i.setAttribute('src', s.slice(1)); });
    c.querySelectorAll('h1').forEach(h => { const n = document.createElement('h2'); n.innerHTML = h.innerHTML; h.replaceWith(n); });
    const r = await RGDoc.fromHtml(c.innerHTML, null);
    ta.value = r.md.trim() ? r.md : ''; words();
  };
  const flush = async () => { clearTimeout(syncT); if (syncing) await syncing; if (rich.dataset.changed) { delete rich.dataset.changed; syncing = fromRich(); await syncing; syncing = null; } };
  rich.addEventListener('input', () => { dirty(); rich.dataset.changed = 1; clearTimeout(syncT); syncT = setTimeout(flush, 400); rich.classList.toggle('empty', !rich.textContent.trim() && !rich.querySelector('img,hr,table')); });
  drawRich(); rich.classList.toggle('empty', !ta.value.trim());
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) {}
  words(); grow(ta);
  onView('input', e => { if (e.target.name) dirty(); if (e.target === ta) { words(); grow(ta); if (wrap.dataset.view === 'preview') render(); } });
  onView('change', e => { if (e.target.name) dirty(); });
  f('title').addEventListener('input', () => { if (!slugTouched) f('slug').value = slugify(f('title').value); });
  f('slug').addEventListener('input', () => { slugTouched = true; });
  f('slug').addEventListener('blur', () => { f('slug').value = slugify(f('slug').value); });
  f('image').addEventListener('input', () => setImg(f('image').value));
  $('[data-mode]', view).addEventListener('click', async e => { const b = e.target.closest('button'); if (!b) return; $$('[data-mode] button', view).forEach(x => x.classList.toggle('on', x === b)); const was = wrap.dataset.view; await flush(); wrap.dataset.view = b.dataset.m; if (b.dataset.m === 'preview') render(); if (b.dataset.m === 'write' && was === 'code') drawRich(); if (b.dataset.m === 'code') grow(ta); });

  // formatting buttons
  const wrapSel = (a, b = a, ph = 'text') => { const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.slice(s, e) || ph; ta.setRangeText(a + sel + b, s, e, 'end'); ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true })); };
  const linePre = pre => { const s = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1; ta.setRangeText(pre, s, s, 'end'); ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true })); };
  $('.ap-mdtools', view).addEventListener('click', async e => {
    const k = (e.target.closest('[data-md]') || {}).dataset; if (!k) return;
    if (wrap.dataset.view === 'preview') { $('[data-m="write"]', view).click(); return; }
    if (wrap.dataset.view === 'write') return richCmd(k.md);
    ({ h2: () => linePre('## '), h3: () => linePre('### '), b: () => wrapSel('**'), i: () => wrapSel('*'), ul: () => linePre('- '), ol: () => linePre('1. '), q: () => linePre('> '), hr: () => wrapSel('\n\n---\n\n', '', ''),
      a: async () => { const v = await modal({ title: 'Add a link', body: '<label class="ap-f"><span>Address</span><input name="url" placeholder="https://"></label>', ok: 'Add link', form: x => /^(https?:\/\/|\/|#|mailto:)/.test(x.url) ? '' : 'Start the address with https://' }); if (v) wrapSel('[', '](' + v.url + ')', 'link text'); },
      img: async () => { const p = await pickAndUpload(); if (p) wrapSel('\n\n![' + (f('title').value || 'Picture') + '](' + p + ')\n\n', '', ''); },
    })[k.md]?.();
  });
  // toolbar buttons in the visual editor
  let savedRange = null;
  const keepSel = () => { const s = getSelection(); if (s.rangeCount && rich.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); };
  const backSel = () => { rich.focus(); if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } };
  rich.addEventListener('keyup', keepSel); rich.addEventListener('mouseup', keepSel); rich.addEventListener('blur', keepSel);
  const block = () => { const s = getSelection(); let n = s.anchorNode; while (n && n !== rich) { if (n.nodeType === 1 && /^(H2|H3|BLOCKQUOTE)$/.test(n.tagName)) return n.tagName; n = n.parentNode; } return ''; };
  const exec = (c, v = null) => { document.execCommand(c, false, v); rich.dispatchEvent(new Event('input')); };
  async function richCmd(c) {
    backSel();
    if (c === 'h2' || c === 'h3' || c === 'q') { const tag = { h2: 'H2', h3: 'H3', q: 'BLOCKQUOTE' }[c]; return exec('formatBlock', block() === tag ? 'P' : tag); }
    if (c === 'b') return exec('bold');
    if (c === 'i') return exec('italic');
    if (c === 'ul') return exec('insertUnorderedList');
    if (c === 'ol') return exec('insertOrderedList');
    if (c === 'hr') return exec('insertHorizontalRule');
    if (c === 'a') {
      const sel = String(getSelection());
      const v = await modal({ title: 'Add a link', body: `<label class="ap-f"><span>Address</span><input name="url" placeholder="https://"></label>${sel ? '' : '<label class="ap-f"><span>Link text</span><input name="text"></label>'}`, ok: 'Add link', form: x => /^(https?:\/\/|\/|#|mailto:)/.test(x.url) || /^[a-z0-9-]+$/.test(x.url) ? '' : 'Start the address with https://' });
      if (!v) return; backSel();
      return sel ? exec('createLink', v.url) : exec('insertHTML', `<a href="${esc(v.url)}">${esc(v.text || v.url)}</a>`);
    }
    if (c === 'img') { const p = await pickAndUpload(); if (!p) return; backSel(); return exec('insertHTML', `<figure><img src="${imgSrc(p)}" alt="${esc(f('title').value || 'Picture')}"></figure><p><br></p>`); }
  }
  rich.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); keepSel(); richCmd('a'); } });
  rich.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });

  // documents: paste from Google Docs / Word (or drop a .docx) and it keeps its formatting
  const bodyWrap = ta.closest('.ap-md');
  async function putDoc(res, how) {
    if (!res || !res.md.trim()) return toast('Nothing to import from that document.', 'err');
    if (res.title && !f('title').value.trim() && !ta.value.trim()) { f('title').value = res.title; f('title').dispatchEvent(new Event('input', { bubbles: true })); }
    else if (res.title) res = { ...res, md: '## ' + res.title + '\n\n' + res.md };
    if (wrap.dataset.view === 'write') {
      if (how === 'replace') { ta.value = res.md; drawRich(); }
      else { backSel(); document.execCommand('insertHTML', false, toHtml(res.md)); }
      rich.dispatchEvent(new Event('input')); await flush(); rich.focus();
      bodyWrap.classList.remove('docin'); void bodyWrap.offsetWidth; bodyWrap.classList.add('docin');
      const n = (res.md.match(/^#{2,3} /gm) || []).length, im = (res.md.match(/!\[/g) || []).length;
      if (n || im) toast(`Pasted with its formatting: ${n} heading${n === 1 ? '' : 's'}${im ? `, ${im} picture${im === 1 ? '' : 's'}` : ''}.`, 'ok', 3500);
      return;
    }
    if (how === 'replace') ta.value = res.md;
    else { const s = ta.selectionStart, e = ta.selectionEnd, pre = ta.value.slice(0, s); ta.setRangeText((pre && !/\n\n$/.test(pre) ? (pre.endsWith('\n') ? '\n' : '\n\n') : '') + res.md, s, e, 'end'); }
    ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus();
    const n = (res.md.match(/^#{2,3} /gm) || []).length, im = (res.md.match(/!\[/g) || []).length;
    toast(`Document added: ${n} heading${n === 1 ? '' : 's'}${im ? `, ${im} picture${im === 1 ? '' : 's'}` : ''}.`, 'ok', 5000);
    bodyWrap.classList.remove('docin'); void bodyWrap.offsetWidth; bodyWrap.classList.add('docin');
  }
  async function importFile(fl) {
    const name = fl.name.toLowerCase();
    bodyWrap.classList.add('busy-doc');
    try {
      let res;
      if (/\.docx$/.test(name)) res = await RGDoc.fromDocx(await fl.arrayBuffer(), uploadImage);
      else if (/\.html?$/.test(name)) res = await RGDoc.fromHtml(await fl.text(), uploadImage);
      else if (/\.(md|markdown|txt)$/.test(name)) res = RGDoc.fromText(await fl.text());
      else if (/\.doc$/.test(name)) throw new Error('Old .doc files can’t be read. In Word choose File > Save As > Word Document (.docx), or copy the text and paste it here.');
      else throw new Error('Choose a Word document (.docx), a web page (.html) or a text file.');
      await flush();
      const how = ta.value.trim() ? await modal({ title: 'Add the document', body: '<p>The article already has text. Replace it with the document, or add the document where the cursor is?</p>', ok: 'Replace the article', cancel: 'Add at the cursor' }) : true;
      await putDoc(res, how ? 'replace' : 'insert');
    } catch (e) { toast(e.message, 'err', 7000); }
    bodyWrap.classList.remove('busy-doc');
  }
  rich.addEventListener('paste', async e => {
    e.preventDefault(); keepSel();
    const html = e.clipboardData.getData('text/html'), txt = e.clipboardData.getData('text/plain');
    const img = [...e.clipboardData.files].find(x => /^image\//.test(x.type));
    if (!html && img) { bodyWrap.classList.add('busy-doc'); try { const p = await uploadImage(img); await putDoc({ md: `![${f('title').value || 'Picture'}](${p})\n`, title: '' }, 'insert'); } catch (x) { toast(x.message, 'err'); } bodyWrap.classList.remove('busy-doc'); return; }
    if (!html) { backSel(); exec('insertText', txt); return; }
    bodyWrap.classList.add('busy-doc');
    try { await putDoc(await RGDoc.fromHtml(html, uploadImage), 'insert'); } catch (x) { toast('Couldn’t read the pasted text: ' + x.message, 'err'); }
    bodyWrap.classList.remove('busy-doc');
  });
  ['dragenter', 'dragover'].forEach(t => rich.addEventListener(t, e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); bodyWrap.classList.add('over-doc'); } }));
  ['dragleave', 'drop'].forEach(t => rich.addEventListener(t, () => bodyWrap.classList.remove('over-doc')));
  rich.addEventListener('drop', e => { const fl = e.dataTransfer.files[0]; if (!fl) return; e.preventDefault(); keepSel(); if (/^image\//.test(fl.type)) uploadImage(fl).then(p => putDoc({ md: `![${f('title').value || 'Picture'}](${p})\n`, title: '' }, 'insert')).catch(x => toast(x.message, 'err')); else importFile(fl); });
  ta.addEventListener('paste', async e => {
    const html = e.clipboardData && e.clipboardData.getData('text/html');
    // only formatted content is converted; Ctrl+Shift+V pastes plain text as usual
    if (!html || !/<(h[1-6]|p|li|b|strong|em|i|a|table|ul|ol|img|br)[\s>]/i.test(html)) return;
    e.preventDefault();
    bodyWrap.classList.add('busy-doc');
    try { await putDoc(await RGDoc.fromHtml(html, uploadImage), 'insert'); } catch (x) { toast('Couldn’t read the pasted text: ' + x.message, 'err'); }
    bodyWrap.classList.remove('busy-doc');
  });
  ['dragenter', 'dragover'].forEach(t => ta.addEventListener(t, e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); bodyWrap.classList.add('over-doc'); } }));
  ['dragleave', 'drop'].forEach(t => ta.addEventListener(t, () => bodyWrap.classList.remove('over-doc')));
  ta.addEventListener('drop', e => { const fl = e.dataTransfer.files[0]; if (!fl) return; e.preventDefault(); if (/^image\//.test(fl.type)) uploadImage(fl).then(p => putDoc({ md: `![${f('title').value || 'Picture'}](${p})\n`, title: '' }, 'insert')).catch(x => toast(x.message, 'err')); else importFile(fl); });
  ta.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'b') { e.preventDefault(); wrapSel('**'); } if ((e.ctrlKey || e.metaKey) && e.key === 'i') { e.preventDefault(); wrapSel('*'); } });

  // picture
  const drop = $('.ap-drop', view), file = $('[data-file]', view);
  function setImg(p) { const img = $('img', drop); if (p) { img.src = imgSrc(p); drop.classList.add('has'); } else { img.removeAttribute('src'); drop.classList.remove('has'); } }
  async function uploadFile(fl) {
    drop.classList.add('up');
    try { const p = await uploadImage(fl, pct => $('.ap-drop-bar', drop).style.transform = `scaleX(${pct})`); f('image').value = p; setImg(p); dirty(); toast('Picture uploaded.'); }
    catch (e) { toast(e.message, 'err', 6000); }
    drop.classList.remove('up'); $('.ap-drop-bar', drop).style.transform = '';
  }
  const choose = async () => { const r = await pickMedia(); if (!r) return; f('image').value = r.path; setImg(r.path); if (r.alt && !f('image_alt').value.trim()) f('image_alt').value = r.alt; dirty(); };
  drop.addEventListener('click', e => { if (e.target.closest('.ap-drop-x')) { f('image').value = ''; setImg(''); dirty(); return; } choose(); });
  drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } });
  file.addEventListener('change', () => file.files[0] && uploadFile(file.files[0]));
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => { const fl = e.dataTransfer.files[0]; if (fl) uploadFile(fl); });

  // save / delete
  const save = async () => {
    const btn = $('[data-save]', view); if (btn.classList.contains('busy')) return;
    await flush();
    const newSlug = slugify(f('slug').value || f('title').value);
    if (!f('title').value.trim()) { toast('Give the post a title.', 'err'); f('title').focus(); return; }
    if (!newSlug) { toast('Give the post an address.', 'err'); f('slug').focus(); return; }
    const data = { ...item, title: f('title').value.trim(), excerpt: f('excerpt').value.trim(), body: ta.value, published: f('published').checked, date: f('date').value, author: f('author').value.trim(), topic: f('topic').value, image: f('image').value.trim(), image_alt: f('image_alt').value.trim(), link: f('link').value.trim() };
    data.seo_title = f('seo_title').value.trim(); data.seo_description = f('seo_description').value.trim();
    delete data.publish_at;
    if (data.published && f('schedule').checked) {
      const t = new Date(f('publish_at').value);
      if (!f('publish_at').value || isNaN(t)) { toast('Pick the date and time the post should go live.', 'err'); f('publish_at').focus(); return; }
      if (t.getTime() <= Date.now()) { toast('The scheduled time has passed. Pick a time in the future, or turn off “Schedule for later”.', 'err'); f('publish_at').focus(); return; }
      data.publish_at = t.toISOString();
    }
    btn.classList.add('busy');
    try {
      const r = await api('item?c=blog&s=' + encodeURIComponent(newSlug), { method: 'PUT', body: { data, oldSlug: isNew ? undefined : slug, create: isNew, publish: true } });
      S.dirty = false; btn.classList.remove('pulse'); setPending(r.pending); S.blog = null;
      btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400);
      if (myRole() === 'author') toast('Post saved. An admin or editor will put it on the website.', 'ok', 5000);
      else savedToast(r, data.published === false ? 'Post (draft)' : data.publish_at ? 'Post (scheduled for ' + niceDT(data.publish_at) + ')' : 'Post');
      if (r.moved) toast('The old address now forwards to /blog-post/' + newSlug + '.', 'info', 5000);
      if (isNew || newSlug !== slug) { lastHash = '#/blog/edit/' + encodeURIComponent(newSlug); history.replaceState(null, '', toUrl(lastHash)); setTimeout(route, 500); }
    } catch (e) { toast(e.message, 'err', 6000); }
    btn.classList.remove('busy');
  };
  $('[data-save]', view).addEventListener('click', save);
  bindSaveKey(save);
  // Google preview, character counts, and the note about the old address
  const seoT = f('seo_title'), seoD = f('seo_description'), slugIn = f('slug');
  const seoDraw = () => {
    const tt = seoT.value.trim() || ((f('title').value.trim() || 'Post title') + ' | ReachGiant Blog');
    const dd = seoD.value.trim() || f('excerpt').value.trim();
    $('[data-c="seo_title"]', view).textContent = tt.length + ' / 60'; $('[data-c="seo_title"]', view).classList.toggle('over', tt.length > 60);
    $('[data-c="seo_description"]', view).textContent = dd.length + ' / 160'; $('[data-c="seo_description"]', view).classList.toggle('over', dd.length > 160);
    seoT.placeholder = (f('title').value.trim() || 'Post title') + ' | ReachGiant Blog'; seoD.placeholder = f('excerpt').value.trim() || 'Uses the short summary';
    $('[data-serp-u]', view).textContent = 'reachgiant.com › blog-post › ' + (slugify(slugIn.value || f('title').value) || '…');
    $('[data-serp-t]', view).textContent = tt; $('[data-serp-d]', view).textContent = dd;
    const note = $('[data-slugnote]', view); if (note) note.hidden = isNew || !slug || slugify(slugIn.value) === slug || !slugify(slugIn.value);
  };
  [seoT, seoD, slugIn, f('title'), f('excerpt')].forEach(i => i.addEventListener('input', () => { seoDraw(); if (i === seoT || i === seoD) dirty(); }));
  slugIn.addEventListener('blur', () => { const v = slugify(slugIn.value); if (v) slugIn.value = v; seoDraw(); });
  seoDraw();
  const del = $('[data-del]', view);
  del && del.addEventListener('click', async () => {
    if (!(await confirmBox('Delete this post?', `“${esc(item.title)}” will be deleted and taken off the website. This can’t be undone.`))) return;
    try { const r = await api('item?c=blog&s=' + encodeURIComponent(slug), { method: 'DELETE' }); setPending(r.pending); S.dirty = false; S.blog = null; toast('Post deleted.'); goTo('#/blog'); }
    catch (e) { toast(e.message, 'err'); }
  });
  if (isNew) setTimeout(() => f('title').focus(), 200);
}
let saveKey = null;
function bindSaveKey(fn) { if (saveKey) removeEventListener('keydown', saveKey); saveKey = e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); fn(); } }; addEventListener('keydown', saveKey); }

/* pictures: shrink big photos in the browser, then upload */
function readAsDataURL(b) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); }); }
/* what kind of file: image / video / audio / doc, from its type or extension */
const MEDIA_ACCEPT = 'image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.rtf,.txt,.csv,.json,.zip,.epub,.woff,.woff2,.ttf,.otf';
const mediaKind = m => { const t = (m.mime || '') + ' ' + (m.name || '').toLowerCase();
  return /^image\//.test(t) || /\.(jpe?g|png|webp|gif|svg|avif|ico|bmp|tiff?|heic)$/.test(t) ? 'image' : /^video\//.test(t) || /\.(mp4|webm|mov|ogv|m4v|mpeg|avi)$/.test(t) ? 'video' : /^audio\//.test(t) || /\.(mp3|wav|ogg|m4a|aac|weba|flac)$/.test(t) ? 'audio' : 'doc'; };
const fmtSize = b => b >= 1048576 ? (b / 1048576).toFixed(b >= 10485760 ? 0 : 1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
async function uploadImage(fl, progress = () => {}) { return uploadFile(fl, progress); }
async function uploadFile(fl, progress = () => {}) {
  const kind = mediaKind({ mime: fl.type, name: fl.name });
  if (fl.size > 50 * 1024 * 1024) throw new Error('That file is too large (50 MB at most).');
  progress(.1);
  let blob = fl, type = fl.type;
  if (kind === 'image' && /jpeg|png|webp/.test(type) && fl.size > 600 * 1024) {   // shrink big photos in the browser
    const bmp = await createImageBitmap(fl);
    const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    type = type === 'image/png' && fl.size < 1.5e6 ? 'image/png' : 'image/webp';
    blob = await new Promise(r => c.toBlob(r, type, .86));
  }
  const PART = 3 * 1024 * 1024, parts = Math.max(1, Math.ceil(blob.size / PART));   // a multiple of 3 bytes: the parts join as one file
  const upload = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  let r;
  for (let i = 0; i < parts; i++) {
    const data = await readAsDataURL(blob.slice(i * PART, (i + 1) * PART));
    r = await api('media', { method: 'POST', body: { name: fl.name, type, data, ...(parts > 1 ? { upload, part: i, parts } : {}) } });
    progress(.1 + .9 * (i + 1) / parts);
  }
  S.media = null;
  return r.path;
}
/* Choose a picture: the Pictures library first, with search; upload a new one from the same window. */
function pickMedia() {
  return new Promise(async res => {
    let items = [], chosen = null, shown = 40, q = '', finish;
    const tile = (m, i) => { const pth = 'assets/images/uploads/' + m.name;
      return `<button type="button" class="ap-lib-t" style="--d:${Math.min(i, 20) * 22}ms" data-p="${esc(pth)}" data-n="${esc(m.name)}" aria-pressed="${chosen === pth}" title="${esc(m.title || m.name)}"><span><img src="${esc(thumbSrc(pth))}"${thumbFb(pth)} alt="" loading="lazy" decoding="async"></span><small>${esc(m.title || m.name)}</small><i>${ico('save')}</i></button>`; };
    const body = `<div class="ap-lib-bar"><label class="ap-lib-q">${ico('search')}<input type="search" placeholder="Search pictures…" aria-label="Search pictures" data-q></label>
        <button type="button" class="ap-btn red small" data-lup>${ico('plus')}<span>Upload new</span></button></div>
      <div class="ap-lib" data-lg><p class="ap-lib-msg">Loading pictures…</p></div>
      <i class="ap-lib-bar2" data-lbar></i>`;
    const m0 = modal({ title: 'Choose a picture', body, ok: 'Use this picture', wide: true, onOpen: m => {
      m.classList.add('lib');
      const grid = $('[data-lg]', m), okb = $('[data-ok]', m), bar = $('[data-lbar]', m);
      okb.disabled = true;
      const list = () => items.filter(x => !q || (x.name + ' ' + (x.title || '') + ' ' + (x.alt || '')).toLowerCase().includes(q));
      const draw = () => { const L = list();
        grid.innerHTML = L.length ? L.slice(0, shown).map(tile).join('') + (L.length > shown ? `<button type="button" class="ap-btn ghost small ap-lib-more" data-more>Show more (${L.length - shown})</button>` : '')
          : `<div class="ap-lib-msg">${ico('img')}<b>${items.length ? 'No pictures match “' + esc(q) + '”' : 'No pictures in the library yet'}</b><span>Upload a new one with the button above, or drop it here.</span></div>`; };
      const pick = (pth, go) => { chosen = pth; $$('.ap-lib-t', grid).forEach(b => b.setAttribute('aria-pressed', b.dataset.p === pth)); okb.disabled = false; if (go) okb.click(); };
      const up = async fl => { if (!fl || !/^image\//.test(fl.type)) return; m.classList.add('busy');
        try { const pth = await uploadImage(fl, pct => bar.style.transform = `scaleX(${pct})`); const name = pth.split('/').pop();
          items = items.filter(x => x.name !== name); items.unshift({ name, title: fl.name.replace(/\.[^.]+$/, ''), alt: '' }); q = ''; $('[data-q]', m).value = ''; draw(); toast('Picture uploaded.'); pick(pth, true); }
        catch (e) { toast(e.message, 'err', 6000); }
        m.classList.remove('busy'); bar.style.transform = ''; };
      m.addEventListener('click', e => {
        const b = e.target.closest('.ap-lib-t'); if (b) { pick(b.dataset.p, e.detail > 1); return; }
        if (e.target.closest('[data-more]')) { shown += 40; draw(); return; }
        if (e.target.closest('[data-lup]')) { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => up(i.files[0]); i.click(); }
      });
      $('[data-q]', m).addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); shown = 40; draw(); });
      m.addEventListener('dragover', e => { e.preventDefault(); m.classList.add('drag'); });
      m.addEventListener('dragleave', e => { if (e.target === m || !m.contains(e.relatedTarget)) m.classList.remove('drag'); });
      m.addEventListener('drop', e => { e.preventDefault(); m.classList.remove('drag'); up(e.dataTransfer.files[0]); });
      finish = () => chosen ? { path: chosen, alt: (items.find(x => chosen.endsWith('/' + x.name)) || {}).alt || '' } : null;
      loadMedia().then(list => { items = list.filter(x => mediaKind(x) === 'image'); draw(); setTimeout(() => $('[data-q]', m).focus(), 50); }).catch(e => { grid.innerHTML = `<p class="ap-lib-msg">${esc(e.message)}</p>`; });
    } });
    res((await m0) ? finish() : null);
  });
}
async function pickAndUpload() { const r = await pickMedia(); return r ? r.path : null; }

/* =====================================================================
   PAGES LIST
   ===================================================================== */
const GROUPS = { 'Main pages': { nav: 'pages', hash: '#/pages' }, 'Service pages': { nav: 'svc', hash: '#/pages/service' }, 'Industry pages': { nav: 'ind', hash: '#/pages/industry' }, 'Location pages': { nav: 'loc', hash: '#/pages/location' }, 'Case studies': { nav: 'work', hash: '#/pages/work' } };
function groupOf(slug) { const g = /^services\//.test(slug) ? 'Service pages' : /^industries\//.test(slug) ? 'Industry pages' : /^locations\//.test(slug) ? 'Location pages' : /^case-detail-/.test(slug) ? 'Case studies' : 'Main pages'; return { name: g, ...GROUPS[g] }; }
async function pageList(group) {
  crumbs([[group]]);
  const [, saved] = await Promise.all([loadIndex(), loadPages()]);
  const index = await allPages();
  const edited = new Map(saved.map(p => [p.slug, p.data])), stateOf = new Map(saved.map(p => [p.slug, p.state]));
  const list = index.filter(p => p.group === group);
  const st = { q: '', page: pageMem[group] || 1, status: 'all' };
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>${esc(group)}</h1><p class="ap-muted">${list.length} pages. Open one to change its text, browser title and Google description; click any text in the preview to edit it.</p></div></div>
  <div class="ap-tools" data-in>
    <label class="ap-search">${ico('search')}<input type="search" placeholder="Search ${esc(group.toLowerCase())}…" aria-label="Search pages"></label>
    <div class="ap-seg" role="tablist" data-pseg>${[['all', 'All'], ['live', 'Live'], ['draft', 'Draft']].map(([k, t], i) => `<button type="button" data-s="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>
  </div>
  <ul class="ap-list pages" id="apPL"></ul>
  <div class="ap-pager" id="apPP"></div>`;
  const draw = () => {
    const q = st.q.toLowerCase();
    const isDraft = p => { const d = edited.get(p.slug); return !!(d && d.hidden); };
    const f = list.filter(p => (!q || (p.title + ' ' + p.slug).toLowerCase().includes(q)) && (st.status === 'all' || (st.status === 'draft') === isDraft(p)));
    const pages = Math.max(1, Math.ceil(f.length / PER)); if (st.page > pages) st.page = pages;
    $('#apPL').innerHTML = f.slice((st.page - 1) * PER, st.page * PER).map((p, i) => {
      const d = edited.get(p.slug), n = d && (d.changes || []).length;
      const stt = stateOf.get(p.slug), copy = d && d.copyOf;
      return `<li class="ap-row" data-slug="${esc(p.slug)}" style="--d:${Math.min(i, 14) * 25}ms"><a href="#/pages/edit/${encodeURIComponent(p.slug)}">
        <span class="ap-pico">${ico(copy ? 'copy' : 'page')}</span>
        <span class="ap-li-main"><b>${esc(p.title.replace(/\s*\|\s*ReachGiant.*$/i, '') || p.slug)}</b><small>/${esc(p.slug === 'index' ? '' : p.slug)}</small></span>
        <span class="ap-li-tags">${copy ? '<span class="ap-pill">Copy</span>' : ''}${n ? `<span class="ap-pill dark">${n} text change${n > 1 ? 's' : ''}</span>` : ''}${d && d.removed ? '<span class="ap-pill del">Deleted · off the website</span>' : d && d.hidden ? '<span class="ap-pill warn">Draft</span>' : (STATE_PILL[stt] || '<span class="ap-pill ok">Live</span>')}</span></a>
        ${rowActs('#/pages/edit/' + encodeURIComponent(p.slug), stt, ['index', '404'].includes(p.slug) ? { off: true, tip: 'The home page and the error page can’t be deleted' } : d && d.removed ? { off: true, tip: 'Already deleted: use the eye to put it back' } : {}, ['index', '404'].includes(p.slug) ? null : { hidden: !!(d && d.hidden) })}</li>`;
    }).join('') || '<li class="ap-empty"><p>No pages match.</p></li>';
    pager($('#apPP'), group, f.length, st.page, n => { st.page = n; draw(); });
  };
  draw();
  $('.ap-search input', view).addEventListener('input', e => { st.q = e.target.value; st.page = pageMem[group] = 1; draw(); });
  view.querySelectorAll('[data-pseg] [data-s]').forEach(b => b.addEventListener('click', () => {
    view.querySelectorAll('[data-pseg] [data-s]').forEach(x => x.classList.toggle('on', x === b)); st.status = b.dataset.s; st.page = 1; draw();
  }));
  $('#apPL').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled || b.classList.contains('busy')) return;
    const li = b.closest('[data-slug]'), slug = li.dataset.slug, p = list.find(x => x.slug === slug), d = edited.get(slug);
    const name = p.title.replace(/\s*\|\s*ReachGiant.*$/i, '') || slug;
    const base = () => d ? { ...d } : { name, file: p.file || slug + '.html', title: '', description: '', changes: [] };
    const setPage = async (data, msg) => {
      b.classList.add('busy');
      try {
        const r = await api('item?c=pages&s=' + encodeURIComponent(slug), { method: 'PUT', body: { data, publish: true } });
        setPending(r.pending); S.pages = null; S.index = null; edited.set(slug, r.item.data); stateOf.set(slug, r.item.state); draw();
        const bad = r.published && !r.published.ok;
        toast(bad ? 'Saved, but the website didn’t update: ' + r.published.message : msg, bad ? 'err' : 'ok', 5000);
      } catch (err) { b.classList.remove('busy'); toast(err.message, 'err'); }
    };
    if (b.dataset.act === 'vis') {
      const hidden = !!(d && d.hidden), data = base();
      if (hidden) { delete data.hidden; delete data.removed; } else data.hidden = true;
      await setPage(data, hidden ? '“' + name + '” is back on the website.' : '“' + name + '” is a draft now: visitors get “Page not found”.');
    } else if (b.dataset.act === 'pub') {
      if (await publishOne('pages', slug, b)) stateOf.set(slug, 'live'), draw();
    } else if (b.dataset.act === 'del' && !(d && d.copyOf)) {
      if (!(await confirmBox('Delete this page from the website?', `“${esc(name)}” (/${esc(slug)}) is taken off the website straight away: visitors get “Page not found”. It stays listed here as <b>Deleted</b>, so you can put it back with the eye button.`))) return;
      await setPage({ ...base(), hidden: true, removed: true }, '“' + name + '” is deleted from the website.');
    } else if (b.dataset.act === 'del') {
      const copy = d && d.copyOf, live = stateOf.get(slug) !== 'draft';
      const ok = await confirmBox(copy ? 'Delete this page?' : 'Delete your changes to this page?', copy
        ? `“${esc(name)}” (/${esc(slug)}) will be deleted${live ? ' and taken off the website' : ''}. This can’t be undone.`
        : `“${esc(name)}” is one of the site’s built-in pages, so the page itself stays. Your saved text, title and description changes are deleted and it goes back to the original wording${live ? ' on the website straight away' : ''}.`);
      if (!ok) return;
      b.classList.add('busy');
      try {
        const r = await api('item?c=pages&s=' + encodeURIComponent(slug), { method: 'DELETE' });
        setPending(r.pending); S.pages = null; S.index = null; edited.delete(slug); stateOf.delete(slug);
        if (copy) { list.splice(list.indexOf(p), 1); li.classList.add('out'); setTimeout(draw, 320); } else draw();
        const bad = r.published && !r.published.ok;
        toast(bad ? 'Deleted, but the website didn’t update: ' + r.published.message : copy ? 'Page deleted.' : 'Changes deleted. The page is back to the original.', bad ? 'err' : 'ok', 5000);
      } catch (err) { b.classList.remove('busy'); toast(err.message, 'err'); }
    } else if (b.dataset.act === 'dup') {
      const all = await allPages(), taken = new Set(all.map(x => x.slug));
      const folder = slug.includes('/') ? slug.slice(0, slug.lastIndexOf('/') + 1) : '';
      const base = slug.slice(folder.length) === 'index' ? 'home' : slug.slice(folder.length);
      const res = await modal({ title: 'Duplicate page', ok: 'Duplicate', form: true, body: `
        <label class="ap-f"><span>Name in the admin</span><input name="name" value="${esc(name + ' (copy)')}" required></label>
        <label class="ap-slug"><span>reachgiant.com/${esc(folder)}</span><input name="slug" value="${esc(freeSlug(base, new Set([...taken].filter(s => s.startsWith(folder)).map(s => s.slice(folder.length)))))}" aria-label="Address" spellcheck="false"></label>
        <p class="ap-muted small">The copy has the same design and text, which you can then change. It starts as a <b>Draft</b>: press the eye button in the list to put it on the website.</p>` });
      if (!res) return;
      const ns = folder + slugify(res.slug || res.name);
      if (!slugify(res.slug || res.name)) return toast('Give the copy an address.', 'err');
      if (taken.has(ns)) return toast('Another page already uses that address.', 'err');
      const src = d && d.copyOf ? d.copyOf : p.file;
      const data = { name: res.name.trim(), file: ns + '.html', copyOf: src, title: (d && d.title) || '', description: (d && d.description) || '', changes: (d && d.changes) || [], hidden: true };
      try {
        const r = await api('item?c=pages&s=' + encodeURIComponent(ns), { method: 'PUT', body: { create: true, publish: true, data } });
        setPending(r.pending); S.pages = null;
        edited.set(ns, r.item.data); stateOf.set(ns, r.item.state);
        list.splice(list.indexOf(p) + 1, 0, { slug: ns, file: data.file, title: data.name, group, copy: true });
        draw(); toast('Copy made. Open it, change the text and press Save & publish.');
      } catch (err) { toast(err.message, 'err'); }
    }
  });
}

/* the page list plus copies made with Duplicate that aren't published yet */
async function allPages() {
  const [index, saved] = await Promise.all([loadIndex(), loadPages()]);
  const have = new Set(index.map(p => p.slug));
  const extra = saved.filter(p => p.data && p.data.copyOf && !have.has(p.slug))
    .map(p => ({ slug: p.slug, file: p.data.file, title: p.data.title || p.data.name || p.slug, group: groupOf(p.slug).name, copy: true }));
  return index.concat(extra);
}

/* =====================================================================
   PAGE EDITOR: live preview, click a text to edit it
   ===================================================================== */
const TEXT_TAGS = new Set(['H1', 'H2', 'H3', 'H4', 'H5', 'P', 'LI', 'A', 'BUTTON', 'SPAN', 'SMALL', 'B', 'STRONG', 'EM', 'I', 'BLOCKQUOTE', 'FIGCAPTION', 'LABEL', 'DT', 'DD', 'TD', 'TH', 'SUMMARY', 'CITE', 'Q', 'LEGEND', 'TIME']);
const KIND = { H1: 'Main heading', H2: 'Heading', H3: 'Small heading', H4: 'Small heading', H5: 'Small heading', P: 'Paragraph', LI: 'List item', A: 'Link / button', BUTTON: 'Button', SUMMARY: 'Question', BLOCKQUOTE: 'Quote', DD: 'Answer' };
async function pageEdit(slug) {
  const savedItem = await api('item?c=pages&s=' + encodeURIComponent(slug)).catch(() => null);
  S.pages = null;
  const info = (await allPages()).find(p => p.slug === slug);
  if (!info) throw new Error('That page was not found.');
  const data = savedItem ? { ...savedItem.data } : { name: info.title, file: info.file, title: '', description: '', changes: [] };
  data.changes = data.changes || [];
  const fileStem = String(data.file || info.file || '').replace(/\.html$/, '');
  const url = fileStem === 'index' ? '/' : '/' + (data.path || info.path || fileStem);
  const folder = fileStem.includes('/') ? fileStem.replace(/\/[^/]*$/, '/') : '';
  const fixedAddr = ['index', '404'].includes(fileStem) || data.copyOf;
  // a copy that isn't on the website yet: show (and read the text of) the page it was copied from
  const srcUrl = data.copyOf && savedItem && savedItem.state === 'draft' ? '/' + data.copyOf.replace(/\.html$/, '').replace(/^index$/, '') : url;
  const grp = groupOf(slug);
  crumbs([[grp.name, grp.hash], [info.title.replace(/\s*\|\s*ReachGiant.*$/i, '') || slug]]);
  view.innerHTML = `
  <div class="ap-head" data-in>
    <div><a class="ap-back" href="${grp.hash}">${ico('back')}All ${esc(grp.name.toLowerCase())}</a><h1>${esc(info.title.replace(/\s*\|\s*ReachGiant.*$/i, '') || slug)}</h1></div>
    <div class="ap-headact"><span class="ap-pgstate" data-pgstate></span><a class="ap-btn ghost" href="${esc(url)}" target="_blank" rel="noopener">${ico('ext')}Open page</a>${['index', '404'].includes(fileStem) ? '' : `<button type="button" class="ap-btn ghost ap-draftbtn" data-savedraft>${ico('eyeoff')}<span>Save as draft</span></button>`}<button type="button" class="ap-btn red" data-save>${ico('save')}<span>Save &amp; publish</span></button></div>
  </div>
  <div class="ap-pe">
    <div class="ap-pe-side">
      <section class="ap-card" data-in>
        <h3>Google &amp; browser tab</h3>
        ${fixedAddr ? '' : `<label class="ap-f"><span>Page address</span></label>
        <label class="ap-slug ap-slug-edit"><span>reachgiant.com/${esc(folder)}</span><input name="addr" value="${esc(url.slice(1).slice(folder.length))}" aria-label="Page address" spellcheck="false"><i>${ico('edit')}Edit</i></label>
        <p class="ap-slug-note" data-addrnote hidden>${ico('bolt')}<span>The old address <b>${esc(url)}</b> will forward to the new one automatically.</span></p>`}
        <label class="ap-f"><span>Browser title <small data-c="title"></small></span><input name="title"></label>
        <label class="ap-f"><span>Google description <small data-c="description"></small></span><textarea name="description" rows="3"></textarea></label>
        <div class="ap-serp"><small>reachgiant.com${esc(url === '/' ? '' : url)}</small><b data-serp-t></b><p data-serp-d></p></div>
      </section>
      <section class="ap-card ap-texts" data-in>
        <div class="ap-texts-h"><h3>Text on this page</h3><span class="ap-muted small" data-tc>Loading the page…</span></div>
        <label class="ap-search small">${ico('search')}<input type="search" placeholder="Find text…" aria-label="Find text" data-tq></label>
        <div class="ap-tlist" data-tl></div>
      </section>
    </div>
    <div class="ap-pe-prev" data-in>
      <div class="ap-prevbar"><span class="ap-dots"><i></i><i></i><i></i></span><span class="ap-url">${esc(location.host + url)}</span>
        <div class="ap-seg small" data-dev><button type="button" data-w="1280" class="on">${ico('desk')}</button><button type="button" data-w="390">${ico('phone')}</button></div></div>
      <div class="ap-frame"><iframe title="Page preview" src="${esc(srcUrl)}" data-fr></iframe><div class="ap-frame-load"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></div></div>
      <p class="ap-muted small ap-hint">${ico('edit')} Click a text in the preview to edit it. Texts added by the page’s scripts (like some lists and counters) are not listed.</p>
    </div>
  </div>`;
  const fr = $('[data-fr]', view), frameBox = $('.ap-frame', view);
  const dirty = () => { S.dirty = true; $('[data-save]', view).classList.add('pulse'); };
  let W = 1280;
  const fit = () => {
    const bw = frameBox.clientWidth, bh = frameBox.clientHeight;
    if (W < 600) { // phone: shown at real size (smaller if the box is narrow), centred in a phone frame
      const k = Math.min(1, (bw - 48) / W), h = Math.min(bh - 48, 844 * k);
      fr.style.width = W + 'px'; fr.style.height = (h / k) + 'px'; fr.style.transform = `scale(${k})`;
      fr.style.left = Math.round((bw - W * k) / 2) + 'px'; fr.style.top = Math.round((bh - h) / 2) + 'px';
    } else {
      const k = bw / W; fr.style.width = W + 'px'; fr.style.height = (bh / k) + 'px'; fr.style.transform = `scale(${k})`; fr.style.left = '0px'; fr.style.top = '0px';
    }
  };
  new ResizeObserver(fit).observe(frameBox); fit();
  $('[data-dev]', view).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('[data-dev] button', view).forEach(x => x.classList.toggle('on', x === b)); W = +b.dataset.w; frameBox.classList.toggle('phone', W < 600); fit(); });

  // source HTML: only texts written in the page file can be changed
  const src = await (await fetch(srcUrl, { cache: 'no-store' })).text();
  const inSrc = t => { const e = esc(t); return [t, e, e.replace(/&quot;/g, '"').replace(/&#39;/g, "'"), e.replace(/&#39;/g, '’'), t.replace(/'/g, '’'), e.replace(/&quot;/g, '"')].some(v => src.includes(v)); };
  const origTitle = (/<title>([^<]*)<\/title>/.exec(src) || [, ''])[1], origDesc = (/<meta name="description" content="([^"]*)"/.exec(src) || [, ''])[1];
  const un = s => { const d = document.createElement('textarea'); d.innerHTML = s; return d.value; };
  const tIn = $('[name="title"]', view), dIn = $('[name="description"]', view);
  tIn.value = data.title || un(origTitle); dIn.value = data.description || un(origDesc);
  const counts = () => {
    $('[data-c="title"]', view).textContent = tIn.value.length + ' / 60'; $('[data-c="title"]', view).classList.toggle('over', tIn.value.length > 60);
    $('[data-c="description"]', view).textContent = dIn.value.length + ' / 160'; $('[data-c="description"]', view).classList.toggle('over', dIn.value.length > 160);
    $('[data-serp-t]', view).textContent = tIn.value; $('[data-serp-d]', view).textContent = dIn.value;
  };
  counts(); grow(dIn);
  const addrIn = $('[name="addr"]', view);
  if (addrIn) {
    const orig = addrIn.value;
    addrIn.addEventListener('input', () => { dirty(); $('[data-addrnote]', view).hidden = slugify(addrIn.value) === orig || !slugify(addrIn.value); $('.ap-serp small', view).textContent = 'reachgiant.com/' + folder + (slugify(addrIn.value) || '…'); });
    addrIn.addEventListener('blur', () => { const v = slugify(addrIn.value); if (v) addrIn.value = v; });
  }
  [tIn, dIn].forEach(i => i.addEventListener('input', () => { counts(); dirty(); if (i === dIn) grow(dIn); }));

  let fields = []; // { nodes, els, orig, served, shown, kind, part, sec, where }
  // each band of the page (a direct child of <main>, or of <body>) is one section, titled by its heading
  const blocks = new Map(), parts = new Map();
  const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
  function blockOf(el) {
    let b = el;
    while (b.parentElement && !/^(MAIN|BODY)$/.test(b.parentElement.tagName)) b = b.parentElement;
    if (blocks.has(b)) return blocks.get(b);
    const h = b.querySelector('h1,h2,h3');
    const eye = b.querySelector('[class*=eye],[class*=kicker],[class*=label]');
    let title = clean(h && (h.innerText || h.textContent)) || clean(eye && (eye.innerText || eye.textContent));
    const i = blocks.size + 1;
    if (!title) title = i === 1 ? 'Top of the page' : 'Section ' + i;
    const info = { i, title: title.length > 60 ? title.slice(0, 58) + '…' : title, hero: !!b.querySelector('h1') };
    blocks.set(b, info); return info;
  }
  function labelOf(el) {
    const c = s => el.closest(s);
    let kind, owner;
    if ((owner = c('h1'))) kind = 'Main heading';
    else if ((owner = c('h2'))) kind = 'Section heading';
    else if ((owner = c('h3,h4,h5,h6'))) kind = 'Sub-heading';
    else if ((owner = c('nav[aria-label*="read" i],[class*=crumb]'))) kind = 'Breadcrumb';
    else if ((owner = c('summary'))) kind = 'Question';
    else if ((owner = c('details'))) kind = 'Answer';
    else if ((owner = c('a,button'))) kind = /btn|button|cta/i.test(owner.className + ' ' + (owner.getAttribute('role') || '')) || owner.tagName === 'BUTTON' ? 'Button' : 'Link';
    else if ((owner = c('blockquote,q'))) kind = 'Quote';
    else if ((owner = c('figcaption'))) kind = 'Caption';
    else if ((owner = c('li,dd'))) kind = 'List item';
    else if ((owner = c('[class*=eye],[class*=kicker],[class*=badge],[class*=pill],[class*=tag],label,small'))) kind = 'Label';
    else if ((owner = c('p'))) kind = 'Paragraph';
    else { owner = el; kind = 'Short text'; }
    const n = (parts.get(owner) || 0) + 1; parts.set(owner, n);
    return { kind, part: n, owner };
  }
  const setNode = (n, v) => { const m = /^(\s*)[\s\S]*?(\s*)$/.exec(n.nodeValue); n.nodeValue = m[1] + v + m[2]; };
  fr.addEventListener('load', () => {
    const d = fr.contentDocument; if (!d) return;
    $('.ap-frame-load', view).classList.add('gone');
    const st = d.createElement('style');
    st.textContent = `[data-rgk]{cursor:text;transition:outline-color .2s,background-color .2s;outline:2px dashed transparent;outline-offset:3px;border-radius:3px}
      [data-rgk]:hover{outline-color:rgba(217,31,15,.55)} [data-rgk].rg-on{outline:2px solid #D91F0F;background-color:rgba(217,31,15,.12)}
      [data-rgk].rg-ch{box-shadow:inset 0 -2px 0 rgba(217,31,15,.7)} .ed-toggle{display:none!important}
      .up,.sl,.rv,.reveal,.rv2,.ip-r,.ba-r,.bl-card{opacity:1!important;transform:none!important;filter:none!important}`;
    d.head.appendChild(st);
    // Some pages animate headings word by word, so their words arrive here as separate pieces.
    // Put each heading's words back together: words in the same colour and style become one field,
    // and only a part styled differently (e.g. a red second line) stays a field of its own.
    $$('h1,h2,h3,h4,h5,h6', d.body).forEach(h => {
      const W = 'span.w,span.wd,span.hw,span.ch';
      const bits = $$(W, h);
      if (!bits.length) return;
      bits.forEach(s => { if (s.isConnected && !s.parentElement.closest(W)) s.replaceWith(d.createTextNode(s.textContent)); });
      $$('[aria-hidden="true"]', h).forEach(x => x.removeAttribute('aria-hidden'));
      h.normalize(); h.removeAttribute('aria-label'); h.classList.remove('sw', 'hsplit');
    });
    // collect every piece of text, outside the shared header/footer. The same text in several
    // places is one field: the build changes it everywhere on the page.
    const byText = new Map(); fields = [];
    const SKIP = 'script,style,svg,noscript,template,.top,[data-site-header],.site-foot,[data-site-footer],.ed-bar,.ed-toggle,.skip,.sr,.sr-only,.visually-hidden';
    // hidden from screen readers is usually decoration, except inside a heading (its words are shown, its label is read)
    const hiddenDeco = el => { const h = el.closest('[aria-hidden="true"]'); return h && !h.closest('h1,h2,h3,h4,h5,h6'); };
    const walk = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement;
      const t = n.nodeValue.replace(/\s+/g, ' ').trim();
      if (t.length < 2 || !/[A-Za-z0-9]/.test(t) || !el || el.closest(SKIP) || hiddenDeco(el)) continue;
      // which saved change (if any) is about this text
      const ch = data.changes.find(c => c.replace === t || c.was === t) || data.changes.find(c => c.find === t);
      const orig = ch ? ch.find : t;
      if (!inSrc(t) && !inSrc(orig)) continue;
      let x = byText.get(orig);
      if (!x) {
        const sec = blockOf(el);
        const lab = labelOf(el);
        x = { nodes: [], els: [], orig, served: t, shown: ch ? ch.replace : t, kind: lab.kind, part: lab.part, sec: sec.i, where: sec.title };
        byText.set(orig, x); fields.push(x);
      } else {
        // the same words are also a heading (e.g. a label above the main heading): show the field as that heading
        const lab = labelOf(el);
        if (/heading/i.test(lab.kind) && !/heading/i.test(x.kind)) { const sec = blockOf(el); Object.assign(x, { kind: lab.kind, part: lab.part, sec: sec.i, where: sec.title }); }
      }
      x.nodes.push(n); x.els.push(el);
      if (el.dataset.rgk == null) el.dataset.rgk = fields.indexOf(x);
      if (ch) { setNode(n, x.shown); el.classList.add('rg-ch'); }
    }
    drawFields();
    d.addEventListener('click', e => {
      const el = e.target.closest('[data-rgk]');
      if (e.target.closest('a,button')) e.preventDefault();
      if (!el) return;
      e.preventDefault();
      focusField(+el.dataset.rgk);
    }, true);
  });
  function drawFields() {
    const tl = $('[data-tl]', view);
    $('[data-tc]', view).textContent = fields.length + ' texts';
    // "Main heading" made of several pieces (e.g. a coloured second line) reads as part 1, part 2…
    const multi = new Set(fields.filter(x => x.part > 1).map(x => x.sec + x.kind));
    const groups = [];
    const bySec = new Map();
    fields.forEach((x, i) => { let g = bySec.get(x.sec); if (!g) { bySec.set(x.sec, g = { sec: x.sec, title: x.where, items: [] }); groups.push(g); } g.items.push(i); });
    groups.sort((a, b) => a.sec - b.sec);
    tl.innerHTML = groups.map((g, gi) => {
      const ch = g.items.filter(i => fields[i].shown !== fields[i].orig).length;
      return `<details class="ap-tgrp" data-g="${g.sec}" ${gi === 0 ? 'open' : ''}><summary><span class="ap-tgn">${gi + 1}</span><b>${esc(g.title)}</b><em>${g.items.length}</em>${ch ? `<i class="ap-tgc">${ch} changed</i>` : ''}<svg class="ap-tgx" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></summary><div class="ap-tgb">` +
        g.items.map(i => { const x = fields[i]; const kind = x.kind + (multi.has(x.sec + x.kind) && /heading/i.test(x.kind) ? ', part ' + x.part : '');
          return `<label class="ap-t ${x.shown !== x.orig ? 'ch' : ''}" data-i="${i}"><span>${esc(kind)}<button type="button" class="ap-treset" data-reset title="Back to the original text">Undo change</button></span><textarea rows="1">${esc(x.shown)}</textarea></label>`; }).join('') + '</div></details>';
    }).join('') || '<p class="ap-muted">No editable text found on this page.</p>';
    $$('.ap-tgrp[open] textarea', tl).forEach(grow);
    tl.addEventListener('toggle', e => { if (e.target.open) $$('textarea', e.target).forEach(grow); }, true);
  }
  const tl = $('[data-tl]', view);
  tl.addEventListener('input', e => {
    const lab = e.target.closest('.ap-t'); if (!lab) return;
    const x = fields[+lab.dataset.i]; x.shown = e.target.value.replace(/\s+/g, ' ').trimStart();
    x.nodes.forEach(n => setNode(n, e.target.value)); x.els.forEach(el => el.classList.toggle('rg-ch', x.shown.trim() !== x.orig)); lab.classList.toggle('ch', x.shown.trim() !== x.orig);
    grow(e.target); dirty();
    const g = lab.closest('.ap-tgrp'), n = $$('.ap-t.ch', g).length; let c = $('.ap-tgc', g);
    if (n && !c) { c = document.createElement('i'); c.className = 'ap-tgc'; $('summary em', g).after(c); }
    if (c) { if (n) c.textContent = n + ' changed'; else c.remove(); }
  });
  tl.addEventListener('focusin', e => { const lab = e.target.closest('.ap-t'); if (lab) highlight(+lab.dataset.i, true); });
  tl.addEventListener('click', e => {
    if (!e.target.closest('[data-reset]')) return; e.preventDefault();
    const lab = e.target.closest('.ap-t'), x = fields[+lab.dataset.i], t = $('textarea', lab);
    t.value = x.orig; t.dispatchEvent(new Event('input', { bubbles: true }));
  });
  $('[data-tq]', view).addEventListener('input', e => {
    const q = e.target.value.toLowerCase();
    $$('.ap-t', tl).forEach(l => l.hidden = !!q && !$('textarea', l).value.toLowerCase().includes(q));
    $$('.ap-tgrp', tl).forEach((g, gi) => { const hit = $$('.ap-t', g).some(l => !l.hidden); g.hidden = !!q && !hit; g.open = q ? hit : gi === 0; if (g.open) $$('textarea', g).forEach(grow); });
  });
  function highlight(i, scroll) {
    fields.forEach((x, j) => x.els.forEach(el => el.classList.toggle('rg-on', j === i)));
    if (scroll && fields[i]) fields[i].els[0].scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }
  function focusField(i) {
    const lab = $(`.ap-t[data-i="${i}"]`, tl); if (!lab) return;
    const grp = lab.closest('.ap-tgrp'); grp.hidden = false; if (!grp.open) { grp.open = true; $$('textarea', grp).forEach(grow); }
    lab.hidden = false; lab.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    lab.classList.remove('flash'); void lab.offsetWidth; lab.classList.add('flash');
    $('textarea', lab).focus({ preventScroll: true }); highlight(i, false);
  }

  // Draft = off the website (visitors get "Page not found"); Save & publish always puts the page live
  const pgState = () => { const el = $('[data-pgstate]', view); if (!el) return; const dr = !!data.hidden;
    el.className = 'ap-pgstate ' + (dr ? 'draft' : 'live'); el.innerHTML = dr ? ico('eyeoff') + 'Draft · not on the website' : ico('eye') + 'Live on the website'; };
  pgState();
  const save = async (asDraft) => {
    asDraft = asDraft === true;
    const btn = $(asDraft ? '[data-savedraft]' : '[data-save]', view); if (!btn || btn.classList.contains('busy')) return;
    // keep saved changes for texts not on the page right now (e.g. added by scripts), replace the rest
    const onPage = new Set(fields.map(x => x.orig));
    const changes = data.changes.filter(c => !onPage.has(c.find));
    fields.forEach(x => { const v = x.shown.replace(/\s+/g, ' ').trim(); if (v && v !== x.orig) changes.push({ find: x.orig, replace: v, ...(x.served !== x.orig ? { was: x.served } : {}) }); });
    const addrIn = $('[name="addr"]', view);
    if (addrIn) { const a = slugify(addrIn.value); if (!a) { toast('Give the page an address.', 'err'); addrIn.focus(); return; } addrIn.value = a; data.path = folder + a === fileStem ? '' : folder + a; }
    const body = { ...data, name: data.name || info.title, file: info.file, title: tIn.value.trim() === un(origTitle) && !data.title ? '' : tIn.value.trim(), description: dIn.value.trim() === un(origDesc) && !data.description ? '' : dIn.value.trim(), changes };
    delete body.removed; if (asDraft) body.hidden = true; else delete body.hidden;
    btn.classList.add('busy');
    try {
      const r = await api('item?c=pages&s=' + encodeURIComponent(slug), { method: 'PUT', body: { data: body, publish: true } });
      data.changes = r.item.data.changes; data.title = r.item.data.title; data.description = r.item.data.description; data.path = r.item.data.path || '';
      if (r.item.data.hidden) data.hidden = true; else delete data.hidden; delete data.removed; pgState();
      if (r.moved) { toast('Saved. ' + r.moved[0] + ' now forwards to ' + r.moved[1] + '.', 'info', 6000); S.index = null; setTimeout(() => route(), 900); }
      S.dirty = false; btn.classList.remove('pulse'); setPending(r.pending); S.pages = null;
      btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400);
      if (asDraft) toast(r.published && !r.published.ok ? 'Saved as a draft, but the website didn’t update: ' + r.published.message : 'Saved as a draft: the page is off the website (visitors get “Page not found”). Save & publish puts it back.', r.published && !r.published.ok ? 'err' : 'ok', 6000);
      else savedToast(r, 'Page');
    } catch (e) { toast(e.message, 'err', 6000); }
    btn.classList.remove('busy');
  };
  $('[data-save]', view).addEventListener('click', () => save(false));
  const sd = $('[data-savedraft]', view); if (sd) sd.addEventListener('click', () => save(true));
  bindSaveKey(save);
}

/* =====================================================================
   MENU & FOOTER
   ===================================================================== */
/* Social network picker: the footer's own icons, so the admin and the site always match. */
const NETS = () => { const i = (window.SiteLayout && SiteLayout.icons) || {}; const k = Object.keys(i); return { icons: i, names: k.length ? k : ['YouTube', 'LinkedIn', 'Facebook'] }; };
const netIco = n => `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${NETS().icons[n] || ''}</svg>`;
const netPick = cur => { const { names } = NETS(); cur = names.includes(cur) ? cur : names[0];
  return `<div class="ap-net" data-net><input type="hidden" data-k="name" value="${esc(cur)}">
    <button type="button" class="ap-net-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Social network: ${esc(cur)}"><span class="ap-net-ic">${netIco(cur)}</span><span class="ap-net-tx">${esc(cur)}</span><svg class="ap-net-ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    <div class="ap-net-menu" role="listbox">${names.map(n => `<button type="button" role="option" data-pick="${esc(n)}" aria-selected="${n === cur}"><span class="ap-net-ic">${netIco(n)}</span><span>${esc(n)}</span><svg class="ap-net-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>`).join('')}</div></div>`; };
const netClose = except => $$('.ap-net.open').forEach(w => { if (w !== except) { w.classList.toggle('open', false); $('.ap-net-btn', w).setAttribute('aria-expanded', 'false'); } });
const netSet = (w, n) => { $('[data-k="name"]', w).value = n; $('.ap-net-btn .ap-net-ic', w).innerHTML = netIco(n); $('.ap-net-tx', w).textContent = n; $('.ap-net-btn', w).setAttribute('aria-label', 'Social network: ' + n); $$('[data-pick]', w).forEach(b => b.setAttribute('aria-selected', b.dataset.pick === n)); w.dispatchEvent(new Event('input', { bubbles: true })); };

async function menuEdit() {
  crumbs([['Menu & footer']]);
  const r = await api('item?c=settings&s=site');
  const s = r.data;
  const row = (l, fields) => `<div class="ap-row" data-row>${fields.map(([k, ph, w]) => k === 'name' ? netPick(l.name) : `<input data-k="${k}" value="${esc(l[k] || '')}" placeholder="${ph}" style="${w ? 'flex:' + w : ''}">`).join('')}
    <span class="ap-rowact"><button type="button" data-mv="-1" title="Move up">${ico('up')}</button><button type="button" data-mv="1" title="Move down">${ico('down')}</button><button type="button" data-rm title="Remove">${ico('x')}</button></span></div>`;
  const LINK = [['text', 'Text', 1], ['href', 'Page name or https:// address', 1.4]];
  const listBlock = (id, title, arr, fields, add, hint = '') => `<section class="ap-card" data-in data-list="${id}"><div class="ap-cardh"><h3>${title}</h3><button type="button" class="ap-btn ghost small" data-add>${ico('plus')}${add}</button></div>${hint ? `<p class="ap-muted small">${hint}</p>` : ''}<div class="ap-rows">${arr.map(l => row(l, fields)).join('')}</div></section>`;
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>Menu &amp; footer</h1><p class="ap-muted">Shown on every page. For a page of this website write its name (for example <code>about</code>, home is <code>./</code>); for another website the full <code>https://</code> address.</p></div>
    <div class="ap-headact"><button type="button" class="ap-btn red" data-save>${ico('save')}<span>Save &amp; publish</span></button></div></div>
  <div class="ap-grid2 top">
    <div class="ap-col">
      ${listBlock('menu', 'Header menu', s.menu || [], LINK, 'Add link')}
      <section class="ap-card" data-in><h3>Red header button</h3><div class="ap-row"><input data-cta="text" value="${esc(s.cta.text)}" placeholder="Text"><input data-cta="href" value="${esc(s.cta.href)}" placeholder="Address" style="flex:1.4"></div><p class="ap-muted small">A Calendly address opens the booking popup.</p></section>
      <section class="ap-card" data-in><h3>Footer details</h3>
        ${[['tagline', 'Tagline'], ['email', 'Email'], ['location', 'Location'], ['copyright', 'Copyright line'], ['slogan', 'Slogan']].map(([k, t]) => `<label class="ap-f"><span>${t}</span><input data-ft="${k}" value="${esc(s.footer[k] || '')}"></label>`).join('')}
      </section>
      <section class="ap-card" data-in><h3>Custom code</h3>
        <p class="ap-muted" style="margin:-4px 0 14px">Paste meta tags, verification tags, analytics or other scripts here. They are added to every page of the website, so nobody has to edit the code.</p>
        <label class="ap-f"><span>Header code <small>goes inside &lt;head&gt;</small></span><textarea data-code="head" class="ap-codebox" rows="6" spellcheck="false" autocomplete="off" placeholder="&lt;meta name=&quot;google-site-verification&quot; content=&quot;...&quot;&gt;&#10;&lt;script async src=&quot;https://www.googletagmanager.com/gtag/js?id=G-XXXX&quot;&gt;&lt;/script&gt;">${esc((s.code || {}).head || '')}</textarea></label>
        <label class="ap-f"><span>Footer code <small>goes at the end of &lt;body&gt;</small></span><textarea data-code="footer" class="ap-codebox" rows="6" spellcheck="false" autocomplete="off" placeholder="&lt;script&gt;...&lt;/script&gt;">${esc((s.code || {}).footer || '')}</textarea></label>
        <p class="ap-muted" style="margin:0;font-size:12.5px">Only add code you trust: it runs for every visitor. A change reaches visitors on their next page load.</p>
      </section>
    </div>
    <div class="ap-col">
      <section class="ap-card" data-in data-cols><div class="ap-cardh"><h3>Footer link columns</h3><button type="button" class="ap-btn ghost small" data-addcol>${ico('plus')}Add column</button></div>
        <div class="ap-colsw">${(s.footer.columns || []).map(c => colBlock(c)).join('')}</div></section>
      ${listBlock('legal', 'Small bottom links', s.footer.legal || [], LINK, 'Add link')}
      ${listBlock('social', 'Social links', s.footer.social || [], [['name'], ['href', 'https://', 1.4]], 'Add network')}
    </div>
  </div>`;
  function colBlock(c) { return `<div class="ap-fcol" data-col><div class="ap-row"><input data-ct value="${esc(c.title)}" placeholder="Column title"><span class="ap-rowact"><button type="button" data-mvc="-1" title="Move up">${ico('up')}</button><button type="button" data-mvc="1" title="Move down">${ico('down')}</button><button type="button" data-rmc title="Remove column">${ico('trash')}</button></span></div><div class="ap-rows">${(c.links || []).map(l => row(l, LINK)).join('')}</div><button type="button" class="ap-btn ghost small" data-addl>${ico('plus')}Add link</button></div>`; }
  const dirty = () => { S.dirty = true; $('[data-save]', view).classList.add('pulse'); };
  onView('input', dirty);
  onView('click', e => {
    const pick = e.target.closest('[data-pick]'), btn = e.target.closest('.ap-net-btn'), w = e.target.closest('[data-net]');
    if (pick && w) { netSet(w, pick.dataset.pick); netClose(); $('.ap-net-btn', w).focus(); return; }
    if (btn && w) { const open = !w.classList.contains('open'); netClose(w); if (open) { const r = btn.getBoundingClientRect(); w.classList.toggle('up', innerHeight - r.bottom < 260 && r.top > 260); } w.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); if (open) { const s = $('[aria-selected="true"]', w); (s || $('[data-pick]', w)).focus({ preventScroll: true }); } return; }
    if (!w) netClose();
  });
  onView('keydown', e => {
    const w = e.target.closest('[data-net]'); if (!w) return;
    if (e.key === 'Escape' && w.classList.contains('open')) { e.preventDefault(); netClose(); $('.ap-net-btn', w).focus(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const opts = $$('[data-pick]', w);
      if (!w.classList.contains('open')) { $('.ap-net-btn', w).click(); return; }
      const k = opts.indexOf(document.activeElement); opts[(k + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length].focus(); }
  });
  onView('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const rowEl = t.closest('[data-row]'), col = t.closest('[data-col]');
    const anim = el => { el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); };
    if (t.matches('[data-rm]')) { rowEl.classList.add('out'); setTimeout(() => rowEl.remove(), 250); dirty(); }
    else if (t.matches('[data-mv]')) { const sib = +t.dataset.mv < 0 ? rowEl.previousElementSibling : rowEl.nextElementSibling; if (sib) { +t.dataset.mv < 0 ? sib.before(rowEl) : sib.after(rowEl); anim(rowEl); dirty(); } }
    else if (t.matches('[data-add]')) { const box = t.closest('[data-list]'), id = box.dataset.list; $('.ap-rows', box).insertAdjacentHTML('beforeend', row({ name: id === 'social' ? (NETS().names.find(n => !$$('[data-k="name"]', box).some(i => i.value === n)) || NETS().names[0]) : '' }, id === 'social' ? [['name'], ['href', 'https://', 1.4]] : LINK)); const n = $('.ap-rows', box).lastElementChild; anim(n); $('input', n).focus(); dirty(); }
    else if (t.matches('[data-addl]')) { $('.ap-rows', col).insertAdjacentHTML('beforeend', row({}, LINK)); const n = $('.ap-rows', col).lastElementChild; anim(n); $('input', n).focus(); dirty(); }
    else if (t.matches('[data-addcol]')) { $('.ap-colsw', view).insertAdjacentHTML('beforeend', colBlock({ title: '', links: [] })); const n = $('.ap-colsw', view).lastElementChild; anim(n); $('input', n).focus(); dirty(); }
    else if (t.matches('[data-rmc]')) { col.classList.add('out'); setTimeout(() => col.remove(), 250); dirty(); }
    else if (t.matches('[data-mvc]')) { const sib = +t.dataset.mvc < 0 ? col.previousElementSibling : col.nextElementSibling; if (sib) { +t.dataset.mvc < 0 ? sib.before(col) : sib.after(col); anim(col); dirty(); } }
  });
  const readRows = box => $$(':scope > .ap-rows > [data-row]', box).map(r => Object.fromEntries($$('[data-k]', r).map(i => [i.dataset.k, i.value.trim()]))).filter(l => (l.text || l.name) && l.href);
  const save = async () => {
    const btn = $('[data-save]', view); if (btn.classList.contains('busy')) return;
    const L = id => readRows($(`[data-list="${id}"]`, view));
    const out = {
      code: { head: $('[data-code="head"]', view).value.trim(), footer: $('[data-code="footer"]', view).value.trim() },
      menu: L('menu'), cta: { text: $('[data-cta="text"]', view).value.trim(), href: $('[data-cta="href"]', view).value.trim() },
      footer: {
        ...Object.fromEntries($$('[data-ft]', view).map(i => [i.dataset.ft, i.value.trim()])),
        social: L('social'), columns: $$('[data-col]', view).map(c => ({ title: $('[data-ct]', c).value.trim(), links: readRows(c) })).filter(c => c.title), legal: L('legal'),
      },
    };
    if (!out.menu.length) { toast('The header menu needs at least one link.', 'err'); return; }
    btn.classList.add('busy');
    try { const r2 = await api('item?c=settings&s=site', { method: 'PUT', body: { data: out, publish: true } }); S.dirty = false; btn.classList.remove('pulse'); setPending(r2.pending); btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400); savedToast(r2, 'Menu and footer'); }
    catch (e) { toast(e.message, 'err', 6000); }
    btn.classList.remove('busy');
  };
  $('[data-save]', view).addEventListener('click', save);
  bindSaveKey(save);
}

/* =====================================================================
   PICTURES
   ===================================================================== */
async function mediaView() {
  crumbs([['Media']]);
  const items = (await loadMedia()).map(m => ({ ...m, key: m.name }));
  items.push(...await loadSiteMedia());
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>Media</h1><p class="ap-muted">Every picture and video of the website. Uploads (up to 50 MB each) are at <code>assets/images/uploads/</code>; files marked <b>Site file</b> are part of the website's own design.</p></div>
    <div class="ap-head-acts"><label class="ap-search ap-msearch">${ico('search')}<input type="search" placeholder="Search media by name or alt text…" aria-label="Search media" data-mq></label>
    <button type="button" class="ap-btn red" data-up>${ico('plus')}Upload media</button></div></div>
  <div class="ap-media" data-mg></div>
  <div class="ap-pager" id="apMP"></div>
  ${items.length ? '' : '<div class="ap-empty" data-in><svg viewBox="522 320 184 156"><use href="#rmark"/></svg><h2>No media yet</h2><p>Upload pictures, videos, audio or documents here, or add pictures while writing a blog post.</p></div>'}`;
  function card(m, i) {
    const p = m.site ? m.path : 'assets/images/uploads/' + m.name;
    const kind = mediaKind(m), ext = m.name.split('.').pop().toUpperCase();
    const thumb = kind === 'image' ? `<img src="${esc(thumbSrc(p))}"${thumbFb(p)} alt="${esc(m.alt || '')}" loading="lazy" decoding="async">`
      : kind === 'video' ? `<video src="${esc(imgSrc(p))}#t=0.5" muted playsinline preload="metadata"></video><i class="ap-mc-kind play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></i>`
      : `<i class="ap-mc-file ${kind}" aria-hidden="true">${kind === 'audio' ? '<svg viewBox="0 0 24 24"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg>'}<b>${esc(ext)}</b></i>`;
    return `<figure class="ap-mc" style="--d:${Math.min(i, 16) * 35}ms" data-name="${esc(m.key)}" data-kind="${kind}" tabindex="0" role="button" aria-label="Edit details of ${esc(m.name)}"><span>${thumb}<em class="ap-mc-edit">${ico('edit')}Edit details</em>${m.site ? '<s class="ap-mc-tag site">Site file</s>' : kind !== 'image' ? `<s class="ap-mc-tag">${esc(ext)}</s>` : ''}</span>
      <figcaption><b title="${esc(m.title || m.name)}">${esc(m.title || m.name)}</b><small>${fmtSize(m.size)} · ${m.site ? esc(m.path.split('/').slice(2, -1).join('/') || 'images') : esc(ago(m.created_at))}${m.alt || kind === 'doc' || kind === 'audio' ? '' : ' · <i class="ap-noalt">no alt text</i>'}</small></figcaption>
      <div class="ap-mca"><button type="button" data-cp="${esc(p)}" title="Copy the address">${ico('copy')}</button>${m.site ? '' : `<button type="button" data-rmm title="Delete">${ico('trash')}</button>`}</div></figure>`;
  }
  const st = { page: pageMem.media || 1, q: '', alt: 'all' };
  let shown = items;
  const draw = () => {
    const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
    shown = items.filter(m => words.every(w => ((m.path || m.name) + ' ' + (m.alt || '') + ' ' + (m.title || '') + (m.site ? ' site file' : '')).toLowerCase().includes(w)));
    const pages = Math.max(1, Math.ceil(shown.length / PER)); if (st.page > pages) st.page = pages;
    $('[data-mg]', view).innerHTML = shown.slice((st.page - 1) * PER, st.page * PER).map((m, i) => card(m, i)).join('')
      || (items.length ? '<p class="ap-empty-s">No pictures match.</p>' : '');
    pager($('#apMP'), 'media', shown.length, st.page, n => { st.page = n; draw(); });
  };
  let mqT; $('[data-mq]', view).addEventListener('input', e => { clearTimeout(mqT); mqT = setTimeout(() => { st.q = e.target.value.trim(); st.page = 1; draw(); }, 150); });

  draw();
  $('[data-up]', view).addEventListener('click', () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = MEDIA_ACCEPT; i.multiple = true;
    i.onchange = () => upMany([...i.files]);
    i.click();
  });
  const upBtn = $('[data-up]', view);
  async function upMany(files) {   // one after another, with the progress on the button
    if (!files.length) return;
    const label = upBtn.innerHTML; upBtn.disabled = true; let ok = 0;
    for (const [n, fl] of files.entries()) {
      const show = pct => { upBtn.innerHTML = `${ico('up')}${files.length > 1 ? (n + 1) + ' of ' + files.length + ' · ' : ''}${Math.round(pct * 100)}%`; };
      try { show(0); await uploadFile(fl, show); ok++; } catch (e) { toast(fl.name + ': ' + e.message, 'err', 6000); }
    }
    upBtn.disabled = false; upBtn.innerHTML = label;
    if (ok) toast(ok === 1 ? 'Uploaded ' + (files.length === 1 ? files[0].name : '1 file') : 'Uploaded ' + ok + ' files');
    route();
  }
  // drop files anywhere on the screen
  onView('dragover', e => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); view.classList.add('ap-drop'); } });
  onView('dragleave', e => { if (!view.contains(e.relatedTarget)) view.classList.remove('ap-drop'); });
  onView('drop', e => { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); view.classList.remove('ap-drop'); upMany([...e.dataTransfer.files]); });
  onView('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.ap-mc')) { e.preventDefault(); e.target.click(); } });
  onView('click', async e => {
    const cp = e.target.closest('[data-cp]'), rm = e.target.closest('[data-rmm]');
    const open = !cp && !rm && e.target.closest('.ap-mc[data-name]');
    if (open) {
      const list = shown.slice(); let at = list.findIndex(x => x.key === open.dataset.name); if (at < 0) return;
      for (;;) {   // the arrows in the window open the previous / next picture
        const m = list[at], r = await pictureDetails(m, { i: at, n: list.length });
        if (r && r.go) { at = Math.max(0, Math.min(list.length - 1, at + r.go)); continue; }
        if (r) { Object.assign(m, r); draw(); }
        break;
      }
      return;
    }
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.cp); toast('Address copied: ' + cp.dataset.cp, 'info'); } catch (x) { toast(cp.dataset.cp, 'info'); } }
    if (rm) {
      const fig = rm.closest('[data-name]');
      if (!(await confirmBox('Delete this file?', 'Posts and pages that use it will lose it after the next publish.'))) return;
      try { await api('media?name=' + encodeURIComponent(fig.dataset.name), { method: 'DELETE' }); S.media = null; fig.classList.add('out'); const at = items.findIndex(m => m.key === fig.dataset.name); if (at >= 0) items.splice(at, 1); setTimeout(draw, 300); toast('Picture deleted.'); } catch (x) { toast(x.message, 'err'); }
    }
  });
}

/* Edit picture: rotate, flip, crop, resize, brightness / contrast / colour. Done in the browser; the result is used
   like "Replace picture" and goes live when the picture is saved. Returns { type, data } or null. */
async function editImage(srcUrl, mime) {
  const loadImg = u => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('The picture could not be opened for editing.')); i.src = u; });
  let image; try { image = await loadImg(srcUrl); } catch (e) { toast(e.message, 'err'); return null; }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const clone = c => { const n = mk(c.width, c.height); n.getContext('2d').drawImage(c, 0, 0); return n; };
  let cv = mk(image.naturalWidth, image.naturalHeight); cv.getContext('2d').drawImage(image, 0, 0);
  const orig = clone(cv), hist = [], adj = { b: 100, c: 100, s: 100 };
  let crop = null, ratio = 0, result = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const tool = (k, label, d) => `<button type="button" class="ap-btn ghost small" data-t="${k}" title="${label}">${svg(d)}<span>${label}</span></button>`;
  const rng = (k, label) => `<label class="ap-ied-rng"><span>${label} <b data-v="${k}">100%</b></span><input type="range" min="40" max="160" value="100" data-adj="${k}"></label>`;
  const ok = await modal({
    title: 'Edit picture', ok: 'Apply to picture', wide: true,
    body: `<div class="ap-ied">
      <div class="ap-ied-stage"><div class="ap-ied-wrap"><canvas data-dc></canvas><div class="ap-ied-box" data-box hidden><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div></div></div>
      <div class="ap-ied-side">
        <section><h4>Rotate and flip</h4><div class="ap-ied-row">
          ${tool('rl', 'Rotate left', 'M4 4v6h6M4.5 14a8 8 0 1 0 2-7.5L4 10')}${tool('rr', 'Rotate right', 'M20 4v6h-6M19.5 14a8 8 0 1 1-2-7.5L20 10')}
          ${tool('fh', 'Flip left–right', 'M12 3v18M8 7l-5 5 5 5V7zM16 7l5 5-5 5V7z')}${tool('fv', 'Flip up–down', 'M3 12h18M7 8l5-5 5 5H7zM7 16l5 5 5-5H7z')}</div></section>
        <section><h4>Crop</h4><div class="ap-ied-row">
          <select data-asp aria-label="Crop shape"><option value="free">Free shape</option><option value="orig">Same as picture</option><option value="1">Square 1:1</option><option value="1.7778">Wide 16:9</option><option value="1.3333">Landscape 4:3</option><option value="1.5">Landscape 3:2</option><option value="0.75">Portrait 3:4</option></select>
          <button type="button" class="ap-btn ghost small" data-crop>Start crop</button>
          <button type="button" class="ap-btn red small" data-cropok hidden>Apply crop</button><button type="button" class="ap-btn ghost small" data-cropx hidden>Cancel crop</button></div>
          <p class="ap-muted small" data-croptip hidden>Drag the corners or the box, then press Apply crop.</p></section>
        <section><h4>Resize <small data-dims></small></h4><div class="ap-ied-row">
          <input type="number" min="16" max="8000" data-rw aria-label="Width in pixels"><span>×</span><input type="number" min="16" max="8000" data-rh aria-label="Height in pixels"><span>px</span>
          <button type="button" class="ap-btn ghost small" data-rsz>Resize</button></div></section>
        <section><h4>Adjust</h4>${rng('b', 'Brightness')}${rng('c', 'Contrast')}${rng('s', 'Colour')}</section>
        <section class="ap-ied-foot"><button type="button" class="ap-btn ghost small" data-t="undo">Undo</button><button type="button" class="ap-btn ghost small" data-t="reset">Back to original</button></section>
      </div></div>`,
    onOpen: box => {
      const dc = $('[data-dc]', box), cbox = $('[data-box]', box), rw = $('[data-rw]', box), rh = $('[data-rh]', box), dims = $('[data-dims]', box);
      const canFilter = 'filter' in dc.getContext('2d');
      if (!canFilter) $$('.ap-ied-rng', box).forEach(x => x.style.display = 'none');
      const filt = () => `brightness(${adj.b}%) contrast(${adj.c}%) saturate(${adj.s}%)`;
      const scale = () => dc.clientWidth / cv.width || 1;
      const place = () => {
        if (!crop) return;
        const k = scale();
        Object.assign(cbox.style, { left: crop.x * k + 'px', top: crop.y * k + 'px', width: crop.w * k + 'px', height: crop.h * k + 'px' });
      };
      const draw = () => {
        dc.width = cv.width; dc.height = cv.height;
        const x = dc.getContext('2d'); if (canFilter) x.filter = filt(); x.drawImage(cv, 0, 0);
        dims.textContent = cv.width + ' × ' + cv.height + ' px'; rw.value = cv.width; rh.value = cv.height; place();
      };
      const push = () => { hist.push(clone(cv)); if (hist.length > 15) hist.shift(); };
      const set = c => { cv = c; draw(); };
      const crops = on => { $('[data-crop]', box).hidden = on; $('[data-cropok]', box).hidden = !on; $('[data-cropx]', box).hidden = !on; $('[data-croptip]', box).hidden = !on; cbox.hidden = !on; if (!on) crop = null; };
      const fit = () => {   // the biggest centred box of the chosen shape
        let w = cv.width, h = cv.height;
        if (ratio) { if (w / h > ratio) w = h * ratio; else h = w / ratio; }
        else { w *= .8; h *= .8; }
        crop = { x: (cv.width - w) / 2, y: (cv.height - h) / 2, w, h }; place();
      };
      const applyCrop = () => {
        if (!crop) return; push();
        const n = mk(crop.w, crop.h); n.getContext('2d').drawImage(cv, crop.x, crop.y, crop.w, crop.h, 0, 0, n.width, n.height);
        crops(false); set(n);
      };
      box.addEventListener('click', e => {
        const t = e.target.closest('[data-t]'); 
        if (t) {
          const k = t.dataset.t;
          if (k === 'undo') { if (hist.length) { crops(false); set(hist.pop()); } return; }
          if (k === 'reset') { crops(false); hist.length = 0; adj.b = adj.c = adj.s = 100; $$('[data-adj]', box).forEach(r => { r.value = 100; $('[data-v=' + r.dataset.adj + ']', box).textContent = '100%'; }); set(clone(orig)); return; }
          crops(false); push();
          const w = cv.width, h = cv.height, n = (k === 'rl' || k === 'rr') ? mk(h, w) : mk(w, h), x = n.getContext('2d');
          if (k === 'rl') { x.translate(0, w); x.rotate(-Math.PI / 2); }
          if (k === 'rr') { x.translate(h, 0); x.rotate(Math.PI / 2); }
          if (k === 'fh') { x.translate(w, 0); x.scale(-1, 1); }
          if (k === 'fv') { x.translate(0, h); x.scale(1, -1); }
          x.drawImage(cv, 0, 0); set(n); return;
        }
        if (e.target.closest('[data-crop]')) { crops(true); fit(); }
        if (e.target.closest('[data-cropok]')) applyCrop();
        if (e.target.closest('[data-cropx]')) crops(false);
        if (e.target.closest('[data-rsz]')) {
          const w = clamp(+rw.value || cv.width, 16, 8000), h = clamp(+rh.value || cv.height, 16, 8000);
          if (w === cv.width && h === cv.height) return;
          crops(false); push();
          const n = mk(w, h), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, n.width, n.height); set(n);
        }
      });
      rw.addEventListener('input', () => { if (+rw.value) rh.value = Math.round(+rw.value * cv.height / cv.width); });   // keeps the shape
      rh.addEventListener('input', () => { if (+rh.value) rw.value = Math.round(+rh.value * cv.width / cv.height); });
      $('[data-asp]', box).addEventListener('change', e => { const v = e.target.value; ratio = v === 'free' ? 0 : v === 'orig' ? cv.width / cv.height : +v; if (crop) fit(); });
      box.addEventListener('input', e => { const r = e.target.closest('[data-adj]'); if (!r) return; adj[r.dataset.adj] = +r.value; $('[data-v=' + r.dataset.adj + ']', box).textContent = r.value + '%'; draw(); });
      cbox.addEventListener('pointerdown', e => {
        const h = e.target.dataset.h || 'move'; e.preventDefault(); cbox.setPointerCapture(e.pointerId);
        const sx = e.clientX, sy = e.clientY, c0 = { ...crop }, k = scale();
        const mv = ev => {
          const dx = (ev.clientX - sx) / k, dy = (ev.clientY - sy) / k;
          if (h === 'move') { crop.x = clamp(c0.x + dx, 0, cv.width - c0.w); crop.y = clamp(c0.y + dy, 0, cv.height - c0.h); place(); return; }
          let nw = c0.w + (h.includes('e') ? dx : -dx), nh = c0.h + (h.includes('s') ? dy : -dy);
          if (ratio) { if (Math.abs(nw / c0.w - 1) >= Math.abs(nh / c0.h - 1)) nh = nw / ratio; else nw = nh * ratio; }
          if (nw < 24 || nh < 24) return;
          const nx = h.includes('w') ? c0.x + c0.w - nw : c0.x, ny = h.includes('n') ? c0.y + c0.h - nh : c0.y;
          if (nx < -.5 || ny < -.5 || nx + nw > cv.width + .5 || ny + nh > cv.height + .5) return;   // stops at the edge
          Object.assign(crop, { x: nx, y: ny, w: nw, h: nh }); place();
        };
        const up = () => { cbox.removeEventListener('pointermove', mv); cbox.removeEventListener('pointerup', up); cbox.removeEventListener('pointercancel', up); };
        cbox.addEventListener('pointermove', mv); cbox.addEventListener('pointerup', up); cbox.addEventListener('pointercancel', up);
      });
      window.addEventListener('resize', place);
      /* Escape closes only this window, not the one behind it */
      const esc = e => { if (!document.body.contains(box)) return window.removeEventListener('keydown', esc, true); if (e.key === 'Escape') { e.stopPropagation(); $('[data-x]', box).click(); } };
      window.addEventListener('keydown', esc, true);
      /* Apply: runs before the window closes. A crop that is still open is applied first. */
      box.addEventListener('click', e => {
        if (!e.target.closest('[data-ok]')) return;
        if (crop) applyCrop();
        const out = mk(cv.width, cv.height), x = out.getContext('2d');
        if (mime === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height); }
        if (canFilter) x.filter = filt(); x.drawImage(cv, 0, 0);
        const lossy = mime === 'image/jpeg' || mime === 'image/webp';
        let q = .92, c = out, data = c.toDataURL(mime, q);
        const bytes = d => d.length * 3 / 4;
        for (let i = 0; bytes(data) > 2.9 * 1048576 && i < 12; i++) {   // the server accepts 3 MB at most
          if (lossy && q > .55) q -= .1;
          else { const n = mk(c.width * .85, c.height * .85); n.getContext('2d').drawImage(c, 0, 0, n.width, n.height); c = n; }
          data = c.toDataURL(mime, q);
        }
        if (!data.startsWith('data:' + mime)) { toast('This browser can’t save a ' + mime.replace('image/', '').toUpperCase() + ' picture. Try Chrome or Edge.', 'err', 6000); return; }
        result = { type: mime, data, w: c.width, h: c.height };
      });
      draw();
    }
  });
  return ok ? result : null;
}

/* Picture details: alt text, title, file name, replace the picture, and where it is used.
   Saving publishes, so posts that use a renamed picture keep showing it. */
/* the website's own pictures and videos (assets/data/site-media.json, made by tools/build.js), with the alt text saved for them */
async function loadSiteMedia() {
  try {
    const [list, alts] = await Promise.all([
      fetch('/assets/data/site-media.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : { files: [] }),
      api('item?c=settings&s=image-alts').then(r => (r && r.data && r.data.alts) || []).catch(() => []),
    ]);
    const A = new Map(alts.map(a => [a.src, a.alt]));
    const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml', avif: 'image/avif', ico: 'image/x-icon', mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', pdf: 'application/pdf' };
    return (list.files || []).map(f => { const name = f.path.split('/').pop(); return { key: f.path, path: f.path, name, site: true, size: f.size, mime: MIME[name.split('.').pop().toLowerCase()] || '', alt: A.get(f.path) || '', title: '' }; });
  } catch (e) { return []; }
}
/* details of a site file: alt text only (the file itself is part of the website's code) */
async function siteFileDetails(m, nav) {
  const kind = mediaKind(m), src = '/' + m.path;
  let go = 0, saved = null;
  const ok = await modal({
    title: (kind === 'video' ? 'Video' : 'Picture') + ' details', ok: 'Save & publish', wide: true,
    form: async v => {
      const alt = v.alt.trim();
      try {
        const cur = await api('item?c=settings&s=image-alts').catch(() => null);
        const list = ((cur && cur.data && cur.data.alts) || []).filter(a => a.src !== m.path);
        if (alt) list.push({ src: m.path, alt });
        const r = await api('item?c=settings&s=image-alts', { method: 'PUT', body: { data: { alts: list }, publish: true } });
        if (r.published && !r.published.ok) toast('Saved, but the website didn’t update: ' + r.published.message, 'err', 6000); else toast('Alt text saved.', 'ok', 3000);
        saved = { alt }; return '';
      } catch (e) { return e.message; }
    },
    body: `<div class="ap-pic">
      <div class="ap-pic-prev"><span class="ap-pic-img ${kind}">${kind === 'video' ? `<video src="${esc(src)}" controls playsinline preload="metadata"></video>` : `<img src="${esc(src)}" alt="" data-pv>`}</span>
        <dl class="ap-pic-meta"><div><dt>Size</dt><dd>${fmtSize(m.size)}</dd></div><div><dt>Dimensions</dt><dd data-dim>…</dd></div><div><dt>Type</dt><dd>${esc(m.name.split('.').pop().toUpperCase())}</dd></div><div><dt>Kind</dt><dd>Site file</dd></div></dl></div>
      <div class="ap-pic-f">
        <p class="ap-note">This file is part of the website's own design, so it can't be renamed, replaced or deleted here. Its alt text is written into every page that shows it, where the page has none of its own.</p>
        <label class="ap-f"><span>Alt text <small data-altn></small></span><textarea name="alt" rows="3" maxlength="300" placeholder="Describe what the picture shows">${esc(m.alt || '')}</textarea>
          <small>Read by Google and screen readers.</small></label>
        <div class="ap-f"><span>Address</span><span class="ap-pic-addr"><code>${esc(m.path)}</code><button type="button" class="ap-act" data-cpa title="Copy the address">${ico('copy')}</button></span></div>
      </div></div>`,
    onOpen: box => {
      const img = $('[data-pv]', box), dim = $('[data-dim]', box), alt = $('[name=alt]', box), altn = $('[data-altn]', box);
      if (img) { const sz = () => { dim.textContent = img.naturalWidth ? img.naturalWidth + ' × ' + img.naturalHeight + ' px' : '–'; }; img.complete ? sz() : img.addEventListener('load', sz); } else dim.textContent = '–';
      const cnt = () => { altn.textContent = alt.value.length + ' / 300'; }; cnt(); alt.addEventListener('input', cnt);
      $('[data-cpa]', box).addEventListener('click', async () => { try { await navigator.clipboard.writeText(m.path); toast('Address copied', 'info'); } catch (x) { toast(m.path, 'info'); } });
      if (nav && nav.n > 1) {
        $('h3', box).insertAdjacentHTML('beforeend', ` <small class="ap-pic-count">${nav.i + 1} of ${nav.n}</small>`);
        const arrow = (d, label, path) => `<button type="button" class="ap-pic-nav ${d < 0 ? 'prev' : 'next'}" data-nav="${d}" aria-label="${label}" title="${label}"${(d < 0 ? nav.i === 0 : nav.i === nav.n - 1) ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;
        box.insertAdjacentHTML('beforeend', arrow(-1, 'Previous', 'M15 5l-7 7 7 7') + arrow(1, 'Next', 'M9 5l7 7-7 7'));
        const step = async d => { if (d < 0 ? nav.i === 0 : nav.i === nav.n - 1) return; if (alt.value !== (m.alt || '') && !(await confirmBox('Discard your changes?', 'You changed the alt text but did not save.', 'Discard'))) return; go = d; $('[data-x]', box).click(); };
        box.addEventListener('click', e => { const b = e.target.closest('[data-nav]'); if (b) step(+b.dataset.nav); });
        const keys = e => { if (!document.body.contains(box)) return document.removeEventListener('keydown', keys); if (document.querySelectorAll('.ap-modal').length > 1 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); };
        document.addEventListener('keydown', keys);
      }
    }
  });
  if (go) return { go };
  return ok ? saved : null;
}
async function pictureDetails(m, nav) {
  if (m.site) return siteFileDetails(m, nav);
  const ext = m.name.split('.').pop(), base = m.name.slice(0, -(ext.length + 1));
  const path = 'assets/images/uploads/' + m.name, kind = mediaKind(m);
  const word = { image: 'picture', video: 'video', audio: 'audio file', doc: 'document' }[kind];
  const prev = kind === 'image' ? `<img src="${esc(imgSrc(path))}" alt="" data-pv>`
    : kind === 'video' ? `<video src="${esc(imgSrc(path))}" controls playsinline preload="metadata" data-pv></video>`
    : kind === 'audio' ? `<span class="ap-pic-file">${ico('img')}<b>${esc(ext.toUpperCase())}</b><audio src="${esc(imgSrc(path))}" controls preload="metadata" data-pv></audio></span>`
    : `<span class="ap-pic-file"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/></svg><b>${esc(ext.toUpperCase())}</b><a class="ap-btn ghost small" href="${esc(imgSrc(path))}" target="_blank" rel="noopener">Open file</a></span>`;
  let repl = null, result = null, go = 0;
  const ok = await modal({
    title: word[0].toUpperCase() + word.slice(1) + ' details', ok: 'Save & publish', wide: true, form: async v => {
      const body = { name: m.name, alt: v.alt.trim(), title: v.title.trim(), newName: v.newName.trim() || base };
      if (repl) Object.assign(body, repl);
      try {
        const r = await api('media', { method: 'PUT', body }); S.media = null;
        result = { name: r.name, alt: body.alt, title: body.title, size: repl ? Math.floor(repl.data.replace(/^data:[^,]+,/, '').length * 3 / 4) : m.size };
        if (r.published && !r.published.ok) toast('Saved, but the website didn’t update: ' + r.published.message, 'err', 6000);
        else toast(r.name !== m.name ? 'Saved. Renamed to ' + r.name + ' everywhere it is used.' : 'Details saved.', 'ok', 4000);
        return '';
      } catch (e) { return e.message; }
    },
    body: `<div class="ap-pic">
      <div class="ap-pic-prev"><span class="ap-pic-img ${kind}">${prev}</span>
        <div class="ap-pic-btns"><button type="button" class="ap-btn ghost small" data-repl>${ico('up')}Replace ${kind === 'image' ? 'picture' : 'file'}</button>${/^image\/(jpeg|png|webp)$/.test(m.mime) ? `<button type="button" class="ap-btn ghost small" data-edit>${ico('edit')}Edit picture</button>` : ''}</div>
        <dl class="ap-pic-meta"><div><dt>Size</dt><dd data-sz>${fmtSize(m.size)}</dd></div><div><dt>${kind === 'doc' ? 'Kind' : kind === 'audio' ? 'Length' : 'Dimensions'}</dt><dd data-dim>…</dd></div>
          <div><dt>Type</dt><dd>${esc(ext.toUpperCase())}</dd></div><div><dt>Uploaded</dt><dd>${esc(ago(m.created_at))}${m.created_by ? ' by ' + esc(m.created_by) : ''}</dd></div></dl></div>
      <div class="ap-pic-f">
        <label class="ap-f"><span>File name <small>used in the picture's address</small></span><span class="ap-pic-name"><input name="newName" value="${esc(base)}" spellcheck="false"><b>.${esc(ext)}</b></span></label>
        <label class="ap-f"><span>${kind === 'image' ? 'Alt text' : 'Description'} <small data-altn></small></span><textarea name="alt" rows="3" maxlength="300" placeholder="Describe what the picture shows, e.g. Laptop showing a Google Ads dashboard">${esc(m.alt || '')}</textarea>
          <small>Read by Google and screen readers. Used wherever this picture has no alt text of its own.</small></label>
        <label class="ap-f"><span>Title <small>optional, shown when someone hovers the picture</small></span><input name="title" maxlength="200" value="${esc(m.title || '')}"></label>
        <div class="ap-f"><span>Address</span><span class="ap-pic-addr"><code data-addr>${esc(path)}</code><button type="button" class="ap-act" data-cpa title="Copy the address">${ico('copy')}</button></span></div>
        <div class="ap-f"><span>Used in</span><ul class="ap-pic-use" data-use><li class="ap-muted small">Looking…</li></ul></div>
      </div></div>`,
    onOpen: box => {
      const img = $('[data-pv]', box), dim = $('[data-dim]', box), alt = $('[name=alt]', box), altn = $('[data-altn]', box);
      if (nav && nav.n > 1) {   // previous / next picture
        const h = $('h3', box); h.insertAdjacentHTML('beforeend', ` <small class="ap-pic-count">${nav.i + 1} of ${nav.n}</small>`);
        const arrow = (d, label, path) => `<button type="button" class="ap-pic-nav ${d < 0 ? 'prev' : 'next'}" data-nav="${d}" aria-label="${label}" title="${label}"${(d < 0 ? nav.i === 0 : nav.i === nav.n - 1) ? ' disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;
        box.insertAdjacentHTML('beforeend', arrow(-1, 'Previous picture', 'M15 5l-7 7 7 7') + arrow(1, 'Next picture', 'M9 5l7 7-7 7'));
        const dirty = () => repl || alt.value !== (m.alt || '') || $('[name=title]', box).value !== (m.title || '') || $('[name=newName]', box).value !== base;
        const step = async d => {
          if (d < 0 ? nav.i === 0 : nav.i === nav.n - 1) return;
          if (dirty() && !(await confirmBox('Discard your changes?', 'You changed this picture but did not save. Go to the next one anyway?', 'Discard'))) return;
          go = d; $('[data-x]', box).click();
        };
        box.addEventListener('click', e => { const b = e.target.closest('[data-nav]'); if (b) step(+b.dataset.nav); });
        const keys = e => {
          if (!document.body.contains(box)) return document.removeEventListener('keydown', keys);
          if (document.querySelectorAll('.ap-modal').length > 1 || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
          if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
        };
        document.addEventListener('keydown', keys);
      }
      const sizeIt = () => { dim.textContent = img.naturalWidth ? img.naturalWidth + ' × ' + img.naturalHeight + ' px' : img.videoWidth ? img.videoWidth + ' × ' + img.videoHeight + ' px' + (img.duration ? ' · ' + Math.floor(img.duration / 60) + ':' + String(Math.round(img.duration % 60)).padStart(2, '0') : '') : img.duration ? Math.floor(img.duration / 60) + ':' + String(Math.round(img.duration % 60)).padStart(2, '0') + ' long' : '–'; };
      if (kind === 'image') img.complete ? sizeIt() : img.addEventListener('load', sizeIt); else if (kind === 'doc') dim.textContent = ext.toUpperCase() + ' file'; else img.addEventListener('loadedmetadata', sizeIt);
      const cnt = () => { altn.textContent = alt.value.length + ' / 300'; }; cnt(); alt.addEventListener('input', cnt);
      $('[name=newName]', box).addEventListener('input', e => { const v = slugify(e.target.value) || base; $('[data-addr]', box).textContent = 'assets/images/uploads/' + v + '.' + ext; });
      $('[data-cpa]', box).addEventListener('click', async () => { const a = $('[data-addr]', box).textContent; try { await navigator.clipboard.writeText(a); toast('Address copied', 'info'); } catch (x) { toast(a, 'info'); } });
      $('[data-repl]', box).addEventListener('click', () => {
        const i = document.createElement('input'); i.type = 'file'; i.accept = m.mime;
        i.onchange = async () => {
          const fl = i.files[0]; if (!fl) return;
          if (fl.type && fl.type !== m.mime) return toast('Choose a ' + ext.toUpperCase() + ' file, the same type as this one.', 'err');
          if (fl.size > 3 * 1024 * 1024) return toast('Files over 3 MB can’t replace one here. Upload it as a new file instead.', 'err');
          const data = await readAsDataURL(fl);
          useNew(fl.type, data, fl.size);
        };
        i.click();
      });
      const useNew = (type, data, bytes) => {   // a replacement picture, or the edited one
        repl = { type, data };
        if (img) { img.src = data; if (kind === 'image') img.onload = sizeIt; } $('[data-sz]', box).textContent = fmtSize(bytes);
        box.querySelector('.ap-pic-img').classList.add('new');
        toast('New ' + word + ' ready. Press Save & publish to use it.', 'info');
      };
      const editBtn = $('[data-edit]', box);
      if (editBtn) editBtn.addEventListener('click', async () => {
        const r = await editImage(img.src, m.mime);
        if (r) useNew(r.type, r.data, Math.floor(r.data.replace(/^data:[^,]+,/, '').length * 3 / 4));
      });
      api('media-usage?name=' + encodeURIComponent(m.name)).then(r => {
        const u = $('[data-use]', box);
        u.innerHTML = r.items.length ? r.items.map(x => {
          const href = x.collection === 'blog' ? '#/blog/edit/' + encodeURIComponent(x.slug) : x.collection === 'pages' ? '#/pages/edit/' + encodeURIComponent(x.slug) : '#/menu';
          return `<li><a href="${href}" data-close>${ico('page')}<span>${esc(x.title || x.slug)}</span></a></li>`;
        }).join('') : '<li class="ap-muted small">Not used in any post or page yet.</li>';
        u.addEventListener('click', e => { if (e.target.closest('[data-close]')) $('[data-x]', box).click(); });
      }).catch(() => { $('[data-use]', box).innerHTML = '<li class="ap-muted small">Couldn’t check.</li>'; });
    }
  });
  if (go) return { go };
  return ok ? result : null;
}

/* =====================================================================
   REDIRECTS: old address -> new address
   ===================================================================== */
async function redirectsEdit() {
  crumbs([['Redirects']]);
  const r = await api('item?c=settings&s=redirects').catch(() => null);
  const rules = (r && r.data && r.data.rules) || [];
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>Redirects</h1><p class="ap-muted">Send visitors (and Google) from an old address to a new one. Write addresses as they appear after the domain, like <code>/old-page</code>, or a full <code>https://</code> address for another website.</p></div>
    <div class="ap-headact"><button type="button" class="ap-btn red" data-save>${ico('save')}<span>Save &amp; publish</span></button></div></div>
  <section class="ap-card ap-redir" data-in>
    <div class="ap-cardh"><h3>Redirects <span class="ap-muted small" data-n></span></h3>
      <div class="ap-rdtools"><label class="ap-search small">${ico('search')}<input type="search" placeholder="Find…" aria-label="Find a redirect" data-q></label>
      <button type="button" class="ap-btn ghost small" data-add>${ico('plus')}Add redirect</button></div></div>
    <div class="ap-rdhead"><span>Old address</span><span></span><span>New address</span><span>Type</span><span></span></div>
    <div class="ap-rdrows" data-rows></div>
    <div class="ap-rdempty" data-empty hidden><svg viewBox="0 0 24 24"><path d="M4 7h11a4 4 0 0 1 0 8H8"/><path d="M11 11l-4 4 4 4"/></svg><b>No redirects yet</b><p>Add one when a page moves or is removed, so old links and Google results still lead somewhere.</p></div>
  </section>
  <p class="ap-muted small ap-rdnote">${ico('bolt')} <b>Permanent (301)</b> tells Google the page has moved for good; use <b>Temporary (302)</b> for a short campaign or a page that will come back.</p>`;
  const box = $('[data-rows]', view);
  const row = (x = {}) => `<div class="ap-rd" data-row>
      <label class="ap-rdin"><span>reachgiant.com</span><input data-k="from" value="${esc(x.from || '')}" placeholder="/old-page" spellcheck="false" aria-label="Old address"></label>
      <svg class="ap-rdarrow" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      <input data-k="to" value="${esc(x.to || '')}" placeholder="/new-page or https://…" spellcheck="false" aria-label="New address">
      <select class="ap-select" data-k="code" aria-label="Type"><option value="301" ${+x.code === 302 ? '' : 'selected'}>Permanent (301)</option><option value="302" ${+x.code === 302 ? 'selected' : ''}>Temporary (302)</option></select>
      <span class="ap-rowact"><a class="ap-rdtest" data-test target="_blank" rel="noopener" title="Try the old address">${ico('ext')}</a><button type="button" data-rm title="Remove">${ico('x')}</button></span></div>`;
  const count = () => { const n = $$('[data-row]', box).length; $('[data-n]', view).textContent = n ? '· ' + n : ''; $('[data-empty]', view).hidden = !!n; $('.ap-rdhead', view).hidden = !n; };
  const testLinks = () => $$('[data-row]', box).forEach(r => { const f = $('[data-k="from"]', r).value.trim(); const a = $('[data-test]', r); a.href = /^\/\S+$/.test(f) ? f : '#'; a.classList.toggle('off', !/^\/\S+$/.test(f)); });
  box.innerHTML = rules.map(row).join(''); count(); testLinks();
  const dirty = () => { S.dirty = true; $('[data-save]', view).classList.add('pulse'); };
  const tidy = i => { if (i.dataset.k === 'from' && i.value.trim() && !/^\//.test(i.value.trim())) i.value = '/' + i.value.trim().replace(/^https?:\/\/[^/]+/i, '').replace(/^\/*/, ''); };
  box.addEventListener('input', e => { dirty(); testLinks(); e.target.closest('[data-row]').classList.remove('bad'); });
  box.addEventListener('change', e => { if (e.target.matches('input')) { tidy(e.target); testLinks(); } });
  onView('click', e => {
    const t = e.target.closest('[data-add],[data-rm],[data-test]'); if (!t) return;
    if (t.matches('[data-test]')) { if (t.classList.contains('off')) e.preventDefault(); return; }
    if (t.matches('[data-add]')) { box.insertAdjacentHTML('afterbegin', row()); const n = box.firstElementChild; n.classList.add('flash'); $('input', n).focus(); count(); testLinks(); dirty(); }
    else { const r = t.closest('[data-row]'); r.classList.add('out'); setTimeout(() => { r.remove(); count(); }, 250); dirty(); }
  });
  $('[data-q]', view).addEventListener('input', e => { const q = e.target.value.toLowerCase(); $$('[data-row]', box).forEach(r => r.hidden = !!q && !$$('input', r).some(i => i.value.toLowerCase().includes(q))); });
  const save = async () => {
    const btn = $('[data-save]', view); if (btn.classList.contains('busy')) return;
    $$('[data-row] input', box).forEach(tidy);
    const rows = $$('[data-row]', box), out = [];
    rows.forEach(r => { const v = Object.fromEntries($$('[data-k]', r).map(i => [i.dataset.k, i.value.trim()])); if (v.from || v.to) out.push({ from: v.from, to: v.to, code: +v.code }); });
    btn.classList.add('busy');
    try {
      const res = await api('item?c=settings&s=redirects', { method: 'PUT', body: { data: { rules: out }, publish: true } });
      S.dirty = false; btn.classList.remove('pulse'); setPending(res.pending); btn.classList.add('done'); setTimeout(() => btn.classList.remove('done'), 1400);
      savedToast(res, out.length === 1 ? '1 redirect' : out.length + ' redirects');
    } catch (err) {
      toast(err.message, 'err', 8000);
      const m = /^Redirect (\d+):/.exec(err.message); if (m) { const filled = rows.filter(r => $$('input', r).some(i => i.value.trim())); const bad = filled[+m[1] - 1]; if (bad) { bad.classList.add('bad'); bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    }
    btn.classList.remove('busy');
  };
  $('[data-save]', view).addEventListener('click', save);
  bindSaveKey(save);
}

/* =====================================================================
   ACCOUNTS
   ===================================================================== */
/* =====================================================================
   MCP: let an AI app (Claude and others) work on the website through netlify/functions/mcp.mjs
   ===================================================================== */
let mcpFresh = '';  // a token made on this screen, shown inside the setup snippets until the page is reloaded
async function mcpView() {
  crumbs([['MCP']]);
  const d = await api('mcp');
  const copyText = async t => { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove(); } toast('Copied.'); };
  const url = d.url, tk = mcpFresh || 'YOUR_TOKEN';
  const snip = {
    code: `claude mcp add --transport http reachgiant ${url} --header "Authorization: Bearer ${tk}"`,
    desktop: JSON.stringify({ mcpServers: { reachgiant: { command: 'npx', args: ['-y', 'mcp-remote', url, '--header', 'Authorization:${RG_AUTH}'], env: { RG_AUTH: 'Bearer ' + tk } } } }, null, 2),
    curl: `curl -X POST ${url} \\\n  -H "Authorization: Bearer ${tk}" -H "Content-Type: application/json" \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`,
  };
  const block = (title, note, key) => `<div class="ap-snip"><div class="ap-snip-h"><b>${title}</b><button type="button" class="ap-btn ghost small" data-copy="${key}">${ico('copy')}Copy</button></div>${note ? `<p class="ap-muted">${note}</p>` : ''}<pre class="ap-code"><code>${esc(snip[key])}</code></pre></div>`;
  const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>MCP</h1><p class="ap-muted">Connect an AI app such as Claude to this website. It can read and edit blog posts, page text and SEO titles and descriptions, the menu and footer, redirects, pictures and their alt text, and form messages, and publish them, with the same rules as this admin panel.</p></div></div>
  <section class="ap-card mcp-s" data-in><div class="ap-cardh"><h3>Connection address</h3><span class="ap-pill ok">Running</span></div>
    <div class="ap-mcp-url"><code data-url>${esc(url)}</code><button type="button" class="ap-btn ghost small" data-copy="url">${ico('copy')}Copy address</button></div>
    <p class="ap-muted" style="margin:10px 0 0">The app sends an access token with every request. This address is worked out from the domain you opened the admin on, so it changes by itself when the website moves to another domain: open the admin on the new domain and it shows the new address. Apps you already set up keep the old address, so change it there once (the tokens stay valid).${local ? ' You opened the admin on your own computer, so this address only works from this computer. On the live website it is <b>https://your-domain/mcp</b>.' : ''}</p></section>
  <section class="ap-card flush mcp-s" data-in><div class="ap-cardh" style="padding:18px 20px 0"><h3>Access tokens</h3><button type="button" class="ap-btn red small" data-new>${ico('plus')}Create token</button></div>
    ${d.tokens.length ? `<table class="ap-table"><thead><tr><th>Name</th><th>Token</th><th>Access</th><th>Acts as</th><th>Created</th><th>Last used</th><th></th></tr></thead><tbody>
    ${d.tokens.map(t => `<tr data-id="${esc(t.id)}" data-n="${esc(t.name)}"><td><b>${esc(t.name)}</b></td><td><code>${esc(t.prefix)}…</code></td><td>${t.scope === 'full' ? '<span class="ap-pill warn">Full access</span>' : '<span class="ap-pill ok">Content</span>'}</td><td>${esc(t.user_email)}</td><td>${esc(ago(t.created_at))}</td><td>${t.last_used ? esc(ago(t.last_used)) : 'Never'}</td><td class="r"><span class="ap-tkacts"><button type="button" class="ap-btn ghost small danger-t" data-revoke>${ico('x')}Revoke</button></span></td></tr>`).join('')}</tbody></table>`
    : `<p class="ap-muted" style="padding:6px 20px 20px">No tokens yet. Create one, then paste it into your AI app.</p>`}
    <p class="ap-muted" style="padding:0 20px 18px;margin:0;font-size:12.5px">A token has the same access as the admin who made it. Only the first characters are kept here; the full token is shown once. Revoke a token and it stops working at once. Give each app its own token.</p></section>
  <section class="ap-card mcp-s" data-in><h3>Connect your AI app</h3>
    ${mcpFresh ? `<p class="ap-mcp-fresh">${ico('key')}Your new token is filled in below. It disappears when you leave this page.</p>` : '<p class="ap-muted">Create a token first, then use one of these. Replace <code>YOUR_TOKEN</code> with it.</p>'}
    ${block('Claude Code', 'Run this in a terminal.', 'code')}
    ${block('Claude Desktop and other apps that start local tools', 'Add this to the app’s MCP settings file (it uses the free <code>mcp-remote</code> helper, which needs Node.js).', 'desktop')}
    ${block('Test with curl', 'Lists the tools, to check that the address and token work.', 'curl')}
    <p class="ap-muted" style="margin:8px 0 0;font-size:12.5px">Apps that only let you type an address and sign in with a login page (for example the web version of claude.ai connectors) can’t send an access token yet. Use Claude Code, Claude Desktop or any app that allows a header.</p></section>
  <section class="ap-card mcp-s" data-in><h3>What the AI app can do</h3>
    <div class="ap-mcptools">${d.tools.map(t => `<div class="ap-tool"><div><code>${esc(t.name)}</code><span class="ap-pill ${t.write ? 'warn' : 'ok'}">${t.write ? (t.scope === 'full' ? 'Changes settings' : 'Changes content') : 'Read only'}</span></div>${t.scope === 'full' ? '<p class="ap-tool-full">Full-access tokens only</p>' : ''}<p>${esc(t.description)}</p></div>`).join('')}</div>
    <p class="ap-muted" style="margin:14px 0 0;font-size:12.5px"><b>Content</b> tokens use the tools for posts, pages, SEO, the menu and footer, redirects, pictures and form messages. <b>Full access</b> tokens also get the tools marked above: accounts and passwords, email settings and other tokens. Only give full access to apps you completely trust.</p></section>`;
  onView('click', async e => {
    const cp = e.target.closest('[data-copy]');
    if (cp) { copyText(cp.dataset.copy === 'url' ? url : snip[cp.dataset.copy]); return; }
    if (e.target.closest('[data-new]')) {
      const v = await modal({ title: 'Create an access token', ok: 'Create token', body: `<label class="ap-f"><span>Name <small>the app or person that will use it</small></span><input name="name" maxlength="60" placeholder="Claude Code on my laptop" autocomplete="off"></label>
          <div class="ap-f"><span>Access</span><label class="ap-scope"><input type="radio" name="scope" value="full" checked><span><b>Full access</b> Everything in this admin panel: content and SEO, pictures, menu and footer, redirects, form messages, <b>and</b> accounts and passwords, email settings and other tokens.</span></label>
          <label class="ap-scope"><input type="radio" name="scope" value="content"><span><b>Content only</b> The same, but no accounts, passwords, email settings or tokens. Safer for most apps.</span></label></div>
          <p class="ap-muted" style="margin:0">It will act as <b>${esc(d.me)}</b>.</p>`,
        form: async x => { if (!x.name.trim()) return 'Give the token a name.'; try { const r = await api('mcp', { method: 'POST', body: { action: 'create', name: x.name.trim(), scope: x.scope === 'content' ? 'content' : 'full' } }); mcpFresh = r.token; return ''; } catch (err) { return err.message; } } });
      if (!v) return;
      await modal({ title: 'Copy your token now', ok: 'Done', cancel: 'Close', body: `<p>This is the only time the full token is shown.</p><div class="ap-mcp-url"><code style="word-break:break-all">${esc(mcpFresh)}</code></div><button type="button" class="ap-btn ghost small" data-copytk style="margin-top:10px">${ico('copy')}Copy token</button>`,
        onOpen: m => m.querySelector('[data-copytk]').addEventListener('click', () => copyText(mcpFresh)) });
      route();
      return;
    }
    const rv = e.target.closest('[data-revoke]');
    if (rv) {
      const tr = rv.closest('tr');
      if (!(await confirmBox('Revoke “' + tr.dataset.n + '”?', 'Any app using this token loses access right away. This can’t be undone.', 'Revoke'))) return;
      try { await api('mcp', { method: 'POST', body: { action: 'revoke', id: tr.dataset.id } }); toast('Token revoked.'); route(); } catch (err) { toast(err.message, 'err'); }
    }
  });
}

async function usersView() {
  crumbs([['Accounts']]);
  const items = (await api('users')).items;
  view.innerHTML = `
  <div class="ap-head" data-in><div><h1>Accounts</h1><p class="ap-muted">People who can log in to this admin panel, and what each one can do.</p></div>
    <button type="button" class="ap-btn red" data-add>${ico('plus')}Add account</button></div>
  <section class="ap-card flush" data-in><table class="ap-table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last login</th><th>Status</th><th></th></tr></thead><tbody>
  ${items.map((u, i) => { const on = u.active === true || u.active === 1 || u.active === 't' || u.active === '1'; return `<tr style="--d:${i * 40}ms" data-e="${esc(u.email)}">
    <td>${avatarHTML(u, 'sm')}${esc(u.name || '—')}</td><td>${esc(u.email)}</td><td>${roleCell(u)}</td><td>${u.last_login ? esc(ago(u.last_login)) : 'Never'}</td>
    <td>${on ? '<span class="ap-pill ok">Active</span>' : '<span class="ap-pill warn">Blocked</span>'}</td>
    <td class="r"><button type="button" class="ap-btn ghost small" data-pw>${ico('key')}New password</button>${u.email === S.me.email ? '' : `<button type="button" class="ap-btn ghost small" data-act="${on ? 0 : 1}">${ico('lock')}${on ? 'Block' : 'Unblock'}</button><button type="button" class="ap-btn ghost small ap-del-acct" data-delacct aria-label="Delete ${esc(u.email)}">${ico('trash')}Delete</button>`}</td></tr>`; }).join('')}
  </tbody></table></section>`;
  const pwField = '<label class="ap-f"><span>Password <small>at least 10 characters</small></span><input name="password" type="password" autocomplete="new-password"></label>';
  view.insertAdjacentHTML('beforeend', `<section class="ap-roles" data-in>${Object.entries(ROLE_INFO).map(([k, r]) => `<div class="ap-role ${k}"><b>${ico(k === 'admin' ? 'lock' : k === 'editor' ? 'edit' : 'save')}${esc(r.label)}</b><p>${esc(r.note)}</p></div>`).join('')}</section>`);
  $('[data-add]', view).addEventListener('click', addAdmin);
  onView('click', e => {
    const btn = e.target.closest('[data-rolebtn]'); if (!btn) return;
    if (S.roleMenu && S.roleMenu.btn === btn) { closeRoleMenu(); return; }
    const tr = btn.closest('tr[data-e]');
    openRoleMenu(btn, async k => {
      const prev = btn.dataset.was; btn.classList.add('busy');
      try { await api('users', { method: 'POST', body: { action: 'role', email: tr.dataset.e, role: k } }); btn.dataset.was = k; btn.className = 'ap-rolesel ' + k + ' pop'; btn.textContent = ROLE_INFO[k].label; toast(tr.dataset.e + ' is now ' + ROLE_INFO[k].label + '.'); }
      catch (err) { btn.dataset.was = prev; toast(err.message, 'err'); }
      btn.classList.remove('busy'); btn.focus();
    });
  });
  onView('click', async e => {
    const tr = e.target.closest('tr[data-e]'); if (!tr) return; const email = tr.dataset.e;
    if (e.target.closest('[data-pw]')) {
      const v = await modal({ title: 'New password for ' + email, ok: 'Set password', body: pwField, form: async x => { try { await api('users', { method: 'POST', body: { action: 'password', email, password: x.password } }); return ''; } catch (err) { return err.message; } } });
      if (v) toast('Password changed.');
    }
    if (e.target.closest('[data-delacct]')) {
      const name = tr.querySelector('td').textContent.trim() || email;
      if (!(await modal({ title: 'Delete this account?', body: `<p><b>${esc(name)}</b> (${esc(email)}) won’t be able to log in any more. Their posts and pictures stay on the website.</p><p class="ap-muted small">This can’t be undone. To stop them for a while instead, use <b>Block</b>.</p>`, ok: 'Delete account', danger: true }))) return;
      try { await api('users', { method: 'POST', body: { action: 'delete', email } }); tr.classList.add('ap-gone'); toast('Account deleted: ' + email); setTimeout(route, 350); } catch (err) { toast(err.message, 'err'); }
      return;
    }
    const a = e.target.closest('[data-act]');
    if (a) { try { await api('users', { method: 'POST', body: { action: 'active', email, active: a.dataset.act === '1' } }); toast(a.dataset.act === '1' ? 'Account unblocked.' : 'Account blocked.'); route(); } catch (err) { toast(err.message, 'err'); } }
  });
}

/* =====================================================================
   PROFILE MENU, MY DETAILS, NEW ADMIN
   ===================================================================== */
function roleCell(u) {
  const r = ROLE_INFO[u.role] ? u.role : 'admin';
  if (u.email === S.me.email) return `<span class="ap-rolesel ${r} me" title="You can’t change your own role">${esc(ROLE_INFO[r].label)}</span>`;
  return `<button type="button" class="ap-rolesel ${r}" data-rolebtn data-was="${r}" aria-haspopup="menu" aria-expanded="false" aria-label="Role of ${esc(u.email)}: ${esc(ROLE_INFO[r].label)}. Change">${esc(ROLE_INFO[r].label)}</button>`;
}
const roleIco = k => ico(k === 'admin' ? 'lock' : k === 'editor' ? 'edit' : 'save');
/* a styled dropdown on top of a native <select>: the select stays (hidden) so forms read it as before.
   Options may carry data-ini + data-col (a coloured badge) and data-hint (a second line). */
function fancySelect(sel) {
  if (!sel || sel.dataset.fancy) return { set() {} };
  sel.dataset.fancy = '1';
  const wrap = document.createElement('div'); wrap.className = 'ap-fs';
  sel.parentNode.insertBefore(wrap, sel); wrap.appendChild(sel); sel.classList.add('ap-fs-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ap-fs-btn'; btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  const list = document.createElement('div'); list.className = 'ap-fs-list'; list.setAttribute('role', 'listbox'); list.hidden = true;
  wrap.append(btn, list);
  const badge = o => o.dataset.ini ? `<i class="ap-fs-b" style="--c:${o.dataset.col}">${esc(o.dataset.ini)}</i>` : '';
  const opts = [...sel.options];
  list.innerHTML = opts.map((o, i) => `<button type="button" role="option" class="ap-fs-o${o.value ? '' : ' ph'}" data-i="${i}" style="--d:${i * 28}ms">${badge(o)}<span><b>${esc(o.textContent)}</b>${o.dataset.hint ? `<small>${esc(o.dataset.hint)}</small>` : ''}</span><svg class="ap-fs-tick" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`).join('');
  const draw = () => {
    const o = sel.options[sel.selectedIndex] || opts[0];
    btn.innerHTML = `${badge(o)}<span class="${o.value ? '' : 'ph'}">${esc(o.textContent)}</span><svg class="ap-fs-car" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>`;
    $$('.ap-fs-o', list).forEach((b, i) => { const on = i === sel.selectedIndex && !!opts[i].value; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
  };
  const close = () => { if (list.hidden) return; wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); list.classList.add('out'); setTimeout(() => { list.hidden = true; list.classList.remove('out'); }, 160); document.removeEventListener('pointerdown', outside, true); };
  const outside = e => { if (!wrap.contains(e.target)) close(); };
  const open = () => {
    list.hidden = false; list.classList.remove('out', 'up');
    const r = btn.getBoundingClientRect(); if (window.innerHeight - r.bottom < Math.min(list.scrollHeight, 380) + 16 && r.top > window.innerHeight - r.bottom) list.classList.add('up');
    wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    ($('.ap-fs-o.on', list) || $('.ap-fs-o:not(.ph)', list) || $('.ap-fs-o', list)).focus();
    document.addEventListener('pointerdown', outside, true);
  };
  const pick = i => { if (sel.selectedIndex !== i) { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); } draw(); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); close(); btn.focus(); };
  btn.addEventListener('click', () => list.hidden ? open() : close());
  btn.addEventListener('keydown', e => { if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); } });
  list.addEventListener('click', e => { const b = e.target.closest('.ap-fs-o'); if (b) pick(+b.dataset.i); });
  list.addEventListener('keydown', e => {
    const items = $$('.ap-fs-o', list), k = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(k + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length].focus(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); btn.focus(); }
    else if (e.key === 'Tab') close();
  });
  draw();
  return { set(v) { const i = opts.findIndex(o => o.value === String(v)); if (i >= 0) { sel.selectedIndex = i; draw(); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); } } };
}

/* the role menu that opens under a role button on the Accounts page */
function openRoleMenu(btn, onPick) {
  closeRoleMenu();
  const cur = btn.dataset.was, m = document.createElement('div');
  m.className = 'ap-rolemenu'; m.setAttribute('role', 'menu');
  m.innerHTML = Object.entries(ROLE_INFO).map(([k, x]) => `<button type="button" role="menuitemradio" aria-checked="${k === cur}" class="ap-rm ${k}" data-k="${k}"><i>${roleIco(k)}</i><span><b>${esc(x.label)}</b></span><em>${ico('save')}</em></button>`).join('');
  document.body.appendChild(m);
  const place = () => { const r = btn.getBoundingClientRect(), w = m.offsetWidth, h = m.offsetHeight; let top = r.bottom + 8, left = Math.min(Math.max(12, r.left), innerWidth - w - 12);
    if (top + h > innerHeight - 12 && r.top - h - 8 > 12) { top = r.top - h - 8; m.classList.add('up'); } m.style.top = top + 'px'; m.style.left = left + 'px'; };
  place(); requestAnimationFrame(() => m.classList.add('open'));
  btn.setAttribute('aria-expanded', 'true'); btn.classList.add('on');
  const items = [...m.querySelectorAll('.ap-rm')]; (items.find(i => i.dataset.k === cur) || items[0]).focus();
  m.addEventListener('click', e => { const it = e.target.closest('.ap-rm'); if (!it) return; closeRoleMenu(); if (it.dataset.k !== cur) onPick(it.dataset.k); });
  m.addEventListener('keydown', e => { const i = items.indexOf(document.activeElement); const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) { e.preventDefault(); items[(i + d + items.length) % items.length].focus(); } else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeRoleMenu(); btn.focus(); } });
  S.roleMenu = { m, btn, place };
}
function closeRoleMenu() { const r = S.roleMenu; if (!r) return; S.roleMenu = null; r.btn.setAttribute('aria-expanded', 'false'); r.btn.classList.remove('on'); r.m.classList.remove('open'); setTimeout(() => r.m.remove(), 200); }
document.addEventListener('click', e => { if (S.roleMenu && !e.target.closest('.ap-rolemenu, [data-rolebtn]')) closeRoleMenu(); });
addEventListener('resize', () => S.roleMenu && S.roleMenu.place()); addEventListener('scroll', () => S.roleMenu && S.roleMenu.place(), true);
addEventListener('popstate', closeRoleMenu);
function avatarHTML(u, size = '') {
  const letter = esc((u.name || u.email || '?').trim().slice(0, 1).toUpperCase());
  return `<span class="ap-av ${size}">${u.avatar ? `<img src="${esc(u.avatar)}" alt="">` : letter}</span>`;
}
function paintMe(me) {
  S.me = { ...S.me, ...me };
  const m = S.me, letter = (m.name || m.email).trim().slice(0, 1).toUpperCase();
  ['#apAv', '#apAv2', '#apAv3'].forEach(id => { const el = $(id); el.innerHTML = m.avatar ? `<img src="${esc(m.avatar)}" alt="">` : esc(letter); });
  $('#apName').textContent = $('#apName2').textContent = $('#apName3').textContent = m.name || m.email;
  $('#apEmail').textContent = $('#apEmail3').textContent = m.email;
  const rl = $('#apRole'); if (rl) rl.textContent = myRole() === 'admin' ? 'Administrator' : ROLE_INFO[myRole()].label;
}
function openProf() { $('#apProf').classList.add('open'); $('#apProfBtn').setAttribute('aria-expanded', 'true'); setTimeout(() => $('#apProfMenu [role=menuitem]').focus({ preventScroll: true }), 80); }
function closeProf() { const p = $('#apProf'); if (!p || !p.classList.contains('open')) return; p.classList.remove('open'); $('#apProfBtn').setAttribute('aria-expanded', 'false'); }

/* a square, small profile photo made in the browser */
async function avatarFrom(fl) {
  if (!/^image\/(png|jpeg|webp|gif)/.test(fl.type)) throw new Error('Choose a JPG, PNG or WebP picture.');
  const bmp = await createImageBitmap(fl);
  const s = Math.min(bmp.width, bmp.height), c = document.createElement('canvas'); c.width = c.height = 256;
  c.getContext('2d').drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, 256, 256);
  return c.toDataURL('image/jpeg', .86);
}
async function editMe() {
  const me = S.me;
  const v = await modal({
    title: 'Edit my details', ok: 'Save details', wide: true,
    body: `<div class="ap-mephoto"><span class="ap-av xl" data-ph>${me.avatar ? `<img src="${esc(me.avatar)}" alt="">` : esc((me.name || me.email).slice(0, 1).toUpperCase())}</span>
        <div><b>Profile photo</b><small>A square photo works best. It shows in the menu and the accounts list.</small>
        <span class="ap-mephoto-b"><button type="button" class="ap-btn ghost small" data-pick>${ico('img')}Upload photo</button><button type="button" class="ap-btn ghost small danger-t" data-rmph ${me.avatar ? '' : 'hidden'}>${ico('trash')}Remove</button></span></div>
        <input type="hidden" name="avatar" value="${esc(me.avatar || '')}"><input type="file" accept="image/*" hidden data-f></div>
      <div class="ap-two"><label class="ap-f"><span>Name</span><input name="name" value="${esc(me.name || '')}" autocomplete="name"></label>
      <label class="ap-f"><span>Email <small>used to log in</small></span><input name="email" type="email" value="${esc(me.email)}" autocomplete="email"></label></div>
      <p class="ap-msep">Change password <small>(leave empty to keep it; changing your email or password needs your current password)</small></p>
      <div class="ap-two"><label class="ap-f"><span>New password <small>10+ characters</small></span><input name="newPassword" type="password" autocomplete="new-password"></label>
      <label class="ap-f"><span>Current password <small>to confirm</small></span><input name="currentPassword" type="password" autocomplete="current-password"></label></div>`,
    onOpen: m => {
      const ph = $('[data-ph]', m), hid = $('[name=avatar]', m), f = $('[data-f]', m), rm = $('[data-rmph]', m);
      const set = url => { hid.value = url; ph.innerHTML = url ? `<img src="${url}" alt="">` : esc((me.name || me.email).slice(0, 1).toUpperCase()); rm.hidden = !url; ph.classList.remove('pop'); void ph.offsetWidth; ph.classList.add('pop'); };
      $('[data-pick]', m).addEventListener('click', () => f.click());
      ph.addEventListener('click', () => f.click());
      f.addEventListener('change', async () => { if (!f.files[0]) return; try { set(await avatarFrom(f.files[0])); } catch (e) { $('.ap-merr', m).textContent = e.message; } });
      rm.addEventListener('click', () => set(''));
    },
    form: async x => {
      try { const r = await api('profile', { method: 'POST', body: x }); paintMe(r.me); return ''; }
      catch (e) { return e.message; }
    },
  });
  if (v) { toast('Your details are saved.'); if (/#\/users/.test(cur())) route(); }
}
async function addAdmin() {
  const v = await modal({
    title: 'Add an account', ok: 'Add account', wide: true,
    body: `<p>They log in at <b>/rg-admin</b> with this email and password.</p>
      <div class="ap-two"><label class="ap-f"><span>Name</span><input name="name" autocomplete="off"></label>
      <label class="ap-f"><span>Email</span><input name="email" type="email" autocomplete="off"></label></div>
      <div class="ap-f"><span>Role</span><input type="hidden" name="role" value="editor">
        <div class="ap-rolepick" role="radiogroup" aria-label="Role">${Object.entries(ROLE_INFO).map(([k, r]) => `<button type="button" class="ap-rp ${k}" role="radio" data-rp="${k}" aria-checked="${k === 'editor'}" tabindex="${k === 'editor' ? 0 : -1}"><i>${ico(k === 'admin' ? 'lock' : k === 'editor' ? 'edit' : 'save')}</i><b>${esc(r.label)}</b><small>${esc(r.note)}</small><em aria-hidden="true"></em></button>`).join('')}</div></div>
      <label class="ap-f"><span>Password <small>at least 10 characters</small></span><span class="ap-pwrow"><input name="password" type="text" autocomplete="new-password" spellcheck="false"><button type="button" class="ap-btn ghost small" data-gen>${ico('key')}Make one</button></span></label>
      <p class="ap-muted small">Send the password to them privately; they can change it under <b>Edit my details</b>.</p>`,
    onOpen: m => {
      const cards = $$('[data-rp]', m), pick = c => { cards.forEach(x => { const on = x === c; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }); $('[name=role]', m).value = c.dataset.rp; };
      cards.forEach((c, i) => { c.addEventListener('click', () => pick(c)); c.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = cards[(i + d + cards.length) % cards.length]; pick(n); n.focus(); }); });
      $('[data-gen]', m).addEventListener('click', () => {
      const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', a = crypto.getRandomValues(new Uint32Array(14));
      const p = [...a].map(n => c[n % c.length]).join(''); $('[name=password]', m).value = p.slice(0, 4) + '-' + p.slice(4, 9) + '-' + p.slice(9);
    }); },
    form: async x => { if (!x.name.trim()) return 'Give their name.'; try { await api('users', { method: 'POST', body: { action: 'add', ...x } }); return ''; } catch (e) { return e.message; } },
  });
  if (v) { toast((ROLE_INFO[v.role] || ROLE_INFO.editor).label + ' added: ' + v.email); if (/#\/users/.test(cur())) route(); }
}

/* =====================================================================
   START
   ===================================================================== */
(async () => {
  let b;
  try { b = await api('bootstrap'); }
  catch (e) {
    $('#apBoot .ap-msg').innerHTML = /reach the server|404/.test(e.message) ? 'The admin panel needs its server. On your computer run <b>netlify dev</b> and open <b>http://localhost:8888/rg-admin/</b>.' : esc(e.message);
    return;
  }
  S.boot = b; S.me = b.me;
  if (b.forms) { formsBadge(b.forms.new); watchForms(); }
  document.body.dataset.role = myRole();
  paintMe(b.me);
  setPending(b.pending);
  $('#apBoot').classList.add('gone'); $('#app').hidden = false;
  // load the lists in the background once the first screen is up, so the other tabs open at once
  setTimeout(() => { loadIndex().catch(() => {}); loadBlog().catch(() => {}); loadMedia().catch(() => {}); if (canNav('pages')) loadPages().catch(() => {}); }, 900);
  setTimeout(() => $('#apBoot').remove(), 700);
  $('#apPub').addEventListener('click', publish);
  $('#apProfBtn').addEventListener('click', e => { e.stopPropagation(); $('#apProf').classList.contains('open') ? closeProf() : openProf(); });
  document.addEventListener('click', e => { if (!e.target.closest('#apProf')) closeProf(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#apProf').classList.contains('open')) { closeProf(); $('#apProfBtn').focus(); } });
  $('#apProfMenu').addEventListener('click', e => { if (e.target.closest('a')) closeProf(); });
  $('#apMeEdit').addEventListener('click', () => { closeProf(); editMe(); });
  $('#apAddAdmin').addEventListener('click', () => { closeProf(); addAdmin(); });
  $('#apOut2').addEventListener('click', () => { closeProf(); $('#apOut').click(); });
  $('#apOut').addEventListener('click', async () => { if (S.dirty && !(await modal({ title: 'Log out without saving?', body: '<p>Changes on this screen are not saved.</p>', ok: 'Log out', danger: true }))) return; S.dirty = false; await fetch('/api/admin/logout', { method: 'POST' }); try { sessionStorage.removeItem('rgNext'); } catch (x) {} location.replace(BASE + 'login'); });
  $('#apBurger').addEventListener('click', () => document.body.classList.toggle('nav-open'));
  $('#apScrim').addEventListener('click', () => document.body.classList.remove('nav-open'));
  addEventListener('popstate', route); addEventListener('resize', moveInd);
  fixLinks(document);
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(fixLinks))).observe(document.body, { childList: true, subtree: true });
  // clicks on panel links change the screen without reloading the page
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !u.pathname.startsWith(BASE) || /\/login$/.test(u.pathname)) return;
    e.preventDefault(); if (u.pathname !== location.pathname) goTo('#/' + u.pathname.slice(BASE.length));
  });
  route();
  // keep the session alive check: if it runs out, go to the login page
  setInterval(() => fetch('/api/admin/me', { credentials: 'same-origin' }).then(r => { if (r.status === 401 && !S.dirty) toLogin(); }), 5 * 60e3);
})();
})();
