/* Admin login: POST /api/admin/login, POST /api/admin/logout, GET /api/admin/me */
import { query, yes, dialect } from '../lib/db.mjs';
import { checkPassword, makeSession, readSession, cookie, json, HOURS } from '../lib/auth.mjs';

const LIMIT = 8, WINDOW_MIN = 15; // after 8 wrong tries in 15 minutes, wait

export default async (req, context) => {
  const action = new URL(req.url).pathname.replace(/\/+$/, '').split('/').pop();
  try {
    if (action === 'login' && req.method === 'POST') return await login(req, context);
    if (action === 'logout') return json({ ok: true }, 200, { 'Set-Cookie': cookie(req, '', 0) });
    if (action === 'me') {
      const s = readSession(req);
      if (!s) return json({ ok: false }, 401);
      const [u] = await query('SELECT id, email, name, active FROM admin_users WHERE id = ?', [s.uid]);
      if (!u || !yes(u.active)) return json({ ok: false }, 401, { 'Set-Cookie': cookie(req, '', 0) });
      return json({ ok: true, email: u.email, name: u.name, database: dialect });
    }
    return json({ ok: false, error: 'Not found' }, 404);
  } catch (e) {
    console.error('admin-auth:', e);
    return json({ ok: false, error: /ADMIN_SESSION_SECRET/.test(e.message) ? e.message : 'The login service is not set up correctly. Check the function log.' }, 500);
  }
};

async function login(req, context) {
  let body = {};
  try { body = await req.json(); } catch (e) {}
  const email = String(body.email || '').trim().toLowerCase().slice(0, 200);
  const password = String(body.password || '').slice(0, 500);
  const ip = (context && context.ip) || req.headers.get('x-nf-client-connection-ip') || '';
  if (!email || !password) return json({ ok: false, error: 'Enter your email and password.' }, 400);

  const since = new Date(Date.now() - WINDOW_MIN * 60e3).toISOString();
  const [c] = await query('SELECT COUNT(*) AS n FROM admin_login_attempts WHERE ok = ? AND at > ? AND (email = ? OR ip = ?)', [false, since, email, ip]);
  if (+(c && c.n) >= LIMIT) return json({ ok: false, error: `Too many attempts. Try again in ${WINDOW_MIN} minutes.` }, 429);

  const [u] = await query('SELECT id, email, name, password_hash, active FROM admin_users WHERE email = ?', [email]);
  const good = checkPassword(password, u && u.password_hash) && u && yes(u.active);
  const now = new Date().toISOString();
  await query('INSERT INTO admin_login_attempts (email, ip, ok, at) VALUES (?, ?, ?, ?)', [email, ip, !!good, now]);
  if (!good) return json({ ok: false, error: 'That email and password don’t match.' }, 401);

  await query('UPDATE admin_users SET last_login = ? WHERE id = ?', [now, u.id]);
  return json({ ok: true, name: u.name }, 200, { 'Set-Cookie': cookie(req, makeSession(u), HOURS * 3600) });
}

export const config = { path: '/api/admin/*' };
