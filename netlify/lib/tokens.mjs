/* Access tokens for the MCP endpoint (netlify/functions/mcp.mjs).
   A token acts as the admin account that created it. A SHA-256 hash checks it; a copy encrypted with
   ADMIN_SESSION_SECRET (AES-256-GCM) lets an admin copy it again later from the MCP screen.
   The tokens are long and random (256 bits), so a plain hash is enough here (no slow password hash needed). */
import { createHash, randomBytes } from 'node:crypto';
import { query, yes } from './db.mjs';
import { seal, unseal } from './mail.mjs';

const hash = t => createHash('sha256').update(String(t)).digest('hex');
const now = () => new Date().toISOString();
export const TOKEN_FORMAT = /^rgmcp_[A-Za-z0-9_-]{30,90}$/;

export function bearer(req) {
  const m = /^Bearer\s+(\S+)\s*$/i.exec(req.headers.get('authorization') || '');
  return m ? m[1] : '';
}

export const SCOPES = ['content', 'full'];
export async function createToken(email, name, by, scope = 'content') {
  const token = 'rgmcp_' + randomBytes(32).toString('base64url');
  const id = randomBytes(6).toString('hex');
  let secret = ''; try { secret = seal(token); } catch (e) { /* no ADMIN_SESSION_SECRET: the token can't be copied again later */ }
  await query('INSERT INTO mcp_tokens (id, name, prefix, token_hash, user_email, created_at, created_by, scope, secret) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [id, String(name || '').trim().slice(0, 60) || 'Untitled token', token.slice(0, 12), hash(token), email, now(), by || '', scope === 'full' ? 'full' : 'content', secret]);
  return { id, token };
}
export async function listTokens() {
  const rows = await query("SELECT id, name, prefix, user_email, created_at, created_by, last_used, scope, CASE WHEN secret <> '' THEN 1 ELSE 0 END AS can_copy FROM mcp_tokens ORDER BY created_at DESC");
  return rows.map(r => ({ ...r, can_copy: !!Number(r.can_copy) }));
}
/* the full token again, for the Copy button (admins only; checked by the caller) */
export async function revealToken(id) {
  const [r] = await query('SELECT secret, token_hash FROM mcp_tokens WHERE id = ?', [String(id)]);
  const t = r && r.secret ? unseal(r.secret) : '';
  return t && hash(t) === r.token_hash ? t : '';
}
export async function revokeToken(id) {
  await query('DELETE FROM mcp_tokens WHERE id = ?', [String(id)]);
}
/* the account behind a token, or null (unknown token, or the account was blocked or deleted) */
export async function checkToken(plain) {
  if (!TOKEN_FORMAT.test(String(plain || ''))) return null;
  const [r] = await query(`SELECT t.id, t.name, t.last_used, t.scope, u.id AS uid, u.email, u.name AS uname, u.active
    FROM mcp_tokens t JOIN admin_users u ON u.email = t.user_email WHERE t.token_hash = ?`, [hash(plain)]);
  if (!r || !yes(r.active)) return null;
  // remember when it was last used, at most once a minute
  if (!r.last_used || Date.now() - Date.parse(r.last_used) > 60e3) await query('UPDATE mcp_tokens SET last_used = ? WHERE id = ?', [now(), r.id]).catch(() => {});
  return { uid: r.uid, email: r.email, name: r.uname || '', via: 'token', tokenName: r.name, tokenId: r.id, scope: r.scope === 'full' ? 'full' : 'content' };
}
/* an account's email changed or the account was deleted: keep its tokens in step */
export async function moveTokens(from, to) { await query(to ? 'UPDATE mcp_tokens SET user_email = ? WHERE user_email = ?' : 'DELETE FROM mcp_tokens WHERE user_email = ?', to ? [to, from] : [from]); }
