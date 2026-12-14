/* Passwords (scrypt) and the signed login cookie. No packages needed: Node's crypto only. */
import { scryptSync, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';

const N = 16384, R = 8, P = 1, LEN = 64;
export function hashPassword(pw) {
  const salt = randomBytes(16);
  const h = scryptSync(String(pw), salt, LEN, { N, r: R, p: P });
  return ['scrypt', N, R, P, salt.toString('base64'), h.toString('base64')].join('$');
}
// a stored hash for a password nobody knows, so wrong emails take as long as wrong passwords
const DUMMY = hashPassword(randomBytes(12).toString('hex'));
export function checkPassword(pw, stored) {
  const parts = String(stored || DUMMY).split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const [, n, r, p, salt, hash] = parts;
  const want = Buffer.from(hash, 'base64');
  const got = scryptSync(String(pw), Buffer.from(salt, 'base64'), want.length, { N: +n, r: +r, p: +p });
  return want.length === got.length && timingSafeEqual(want, got) && !!stored;
}

export const COOKIE = 'rg_admin';
export const HOURS = 12;
const secret = () => {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error('ADMIN_SESSION_SECRET is not set (it needs at least 32 characters).');
  return s;
};
const b64 = s => Buffer.from(s).toString('base64url');
const sign = data => createHmac('sha256', secret()).update(data).digest('base64url');

export function makeSession(user) {
  const data = b64(JSON.stringify({ uid: user.id, email: user.email, name: user.name || '', exp: Date.now() + HOURS * 3600e3 }));
  return data + '.' + sign(data);
}
export function readSession(req) {
  const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)').exec(req.headers.get('cookie') || '');
  if (!m) return null;
  const [data, sig] = m[1].split('.');
  if (!data || !sig) return null;
  const want = Buffer.from(sign(data)), got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  try { const s = JSON.parse(Buffer.from(data, 'base64url').toString()); return s.exp > Date.now() ? s : null; } catch (e) { return null; }
}
export function cookie(req, value, maxAge) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`;
}
export const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
