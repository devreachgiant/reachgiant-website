/* ===== Admin login page: sends the form to /api/admin/login (netlify/functions/admin-auth.mjs) ===== */
(() => {
const $ = id => document.getElementById(id);
const form = $('alForm'), email = $('alEmail'), pass = $('alPass'), err = $('alErr'), btn = $('alBtn'), card = document.querySelector('.al-card');
// the panel's address, e.g. /rg-admin/ (or /new-reachgiant/rg-admin/ on XAMPP)
const BASE = location.pathname.replace(/login(\.html)?$/, '');
// where to go after logging in: the screen the panel remembered, else the dashboard
const next = () => { let n = ''; try { n = sessionStorage.getItem('rgNext') || ''; sessionStorage.removeItem('rgNext'); } catch (x) {}
  return BASE + (/^[a-z0-9/_-]*$/i.test(n) ? n : ''); };
// show the short address /rg-admin in the address bar instead of /rg-admin/login?next=...
try { history.replaceState(null, '', BASE.replace(/\/$/, '')); } catch (x) {}

const fail = msg => {
  err.textContent = msg; btn.classList.remove('busy');
  card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
};
const note = html => { if (document.querySelector('.al-note')) return; const p = document.createElement('p'); p.className = 'al-note'; p.innerHTML = html; form.prepend(p); };
const offline = () => note('The login service isn’t running on this address. On your computer, start it with <code>netlify dev</code> and open <code>http://localhost:8888/rg-admin/login</code>.');

// already logged in? go straight to the panel
fetch('/api/admin/me', { credentials: 'same-origin' }).then(r => {
  if (r.ok) location.replace(next());
  else if (r.status === 404) offline();
}).catch(offline);

$('alShow').addEventListener('click', e => {
  const on = pass.type === 'password'; pass.type = on ? 'text' : 'password';
  e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
  pass.focus();
});

form.addEventListener('submit', async e => {
  e.preventDefault(); err.textContent = '';
  if (!email.value.trim() || !pass.value) return fail('Enter your email and password.');
  btn.classList.add('busy');
  let r, data = {};
  try {
    r = await fetch('/api/admin/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.value, password: pass.value }) });
    data = await r.json().catch(() => ({}));
  } catch (x) { offline(); return fail('Can’t reach the login service.'); }
  if (r.status === 404) { offline(); return fail('Can’t reach the login service.'); }
  if (!r.ok || !data.ok) { pass.select(); return fail(data.error || 'Something went wrong. Try again.'); }
  btn.classList.remove('busy'); btn.classList.add('done');
  setTimeout(() => document.body.classList.add('leave'), 450);
  setTimeout(() => location.replace(next()), 950);
});
email.focus();
})();
