/* Database for the admin panel.
   - On Netlify: Netlify Database (Postgres), through the @netlify/database package. Netlify creates
     the database on deploy and runs the SQL in netlify/database/migrations/ before publishing.
   - On your computer (netlify dev, or node tools/build.js): a small SQLite file, .data/admin.sqlite
     (Node's built-in SQLite; the file is not committed).
   - DATABASE_URL (a Postgres address) forces Postgres anywhere, e.g. for tools/copy-to-netlify.mjs. */
const PG_URL = process.env.DATABASE_URL || '';
const ON_NETLIFY = process.env.NETLIFY_DEV !== 'true' && (process.env.NETLIFY === 'true' || !!process.env.AWS_LAMBDA_FUNCTION_NAME || !!process.env.NETLIFY_DB_URL);
export const dialect = PG_URL || ON_NETLIFY ? 'pg' : 'sqlite';

const SQLITE_SCHEMA = `
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  last_login TEXT
);
CREATE TABLE IF NOT EXISTS admin_login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT '',
  ok INTEGER NOT NULL,
  at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_login_attempts_at ON admin_login_attempts (at);
CREATE TABLE IF NOT EXISTS content_items (
  collection TEXT NOT NULL,
  slug TEXT NOT NULL,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (collection, slug)
);
CREATE TABLE IF NOT EXISTS media (
  name TEXT PRIMARY KEY,
  mime TEXT NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  data TEXT NOT NULL,
  created_at TEXT NOT NULL,
  created_by TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS publish_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  by_user TEXT NOT NULL DEFAULT '',
  ok INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS form_submissions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  form TEXT NOT NULL DEFAULT 'contact',
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '',
  budget TEXT NOT NULL DEFAULT '',
  interests TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new',
  mail_admin TEXT NOT NULL DEFAULT '',
  mail_user TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS form_submissions_created ON form_submissions (created_at);
CREATE TABLE IF NOT EXISTS admin_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT '', updated_by TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS mcp_tokens (id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', prefix TEXT NOT NULL DEFAULT '', token_hash TEXT NOT NULL UNIQUE, user_email TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL DEFAULT '', last_used TEXT NOT NULL DEFAULT '');`;

/* The same tables for Postgres (Netlify DB). They are created on first use, and are also in
   tools/admin-schema.sql if you prefer to run the SQL yourself. */
export const PG_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS admin_users (id SERIAL PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL DEFAULT '', password_hash TEXT NOT NULL, active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_login TIMESTAMPTZ)`,
  `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS avatar TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin'`,
  `CREATE TABLE IF NOT EXISTS admin_login_attempts (id BIGSERIAL PRIMARY KEY, email TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '', ok BOOLEAN NOT NULL, at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE INDEX IF NOT EXISTS admin_login_attempts_at ON admin_login_attempts (at)`,
  `CREATE TABLE IF NOT EXISTS content_items (collection TEXT NOT NULL, slug TEXT NOT NULL, data TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_by TEXT NOT NULL DEFAULT '', PRIMARY KEY (collection, slug))`,
  `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'content_items' AND column_name = 'live_data') THEN ALTER TABLE content_items ADD COLUMN live_data TEXT; UPDATE content_items SET live_data = data; END IF; END $$`,
  `CREATE TABLE IF NOT EXISTS media (name TEXT PRIMARY KEY, mime TEXT NOT NULL, size INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), created_by TEXT NOT NULL DEFAULT '')`,
  `ALTER TABLE media ADD COLUMN IF NOT EXISTS alt TEXT NOT NULL DEFAULT ''`,
  `ALTER TABLE media ADD COLUMN IF NOT EXISTS title TEXT NOT NULL DEFAULT ''`,
  `CREATE TABLE IF NOT EXISTS form_submissions (id TEXT PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT now(), form TEXT NOT NULL DEFAULT 'contact', name TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '', company TEXT NOT NULL DEFAULT '', budget TEXT NOT NULL DEFAULT '', interests TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', page TEXT NOT NULL DEFAULT '', ip TEXT NOT NULL DEFAULT '', user_agent TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'new', mail_admin TEXT NOT NULL DEFAULT '', mail_user TEXT NOT NULL DEFAULT '')`,
  `CREATE INDEX IF NOT EXISTS form_submissions_created ON form_submissions (created_at)`,
  `CREATE TABLE IF NOT EXISTS mcp_tokens (id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', prefix TEXT NOT NULL DEFAULT '', token_hash TEXT NOT NULL UNIQUE, user_email TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT '', created_by TEXT NOT NULL DEFAULT '', last_used TEXT NOT NULL DEFAULT '', scope TEXT NOT NULL DEFAULT 'content')`,
  `ALTER TABLE mcp_tokens ADD COLUMN IF NOT EXISTS scope TEXT NOT NULL DEFAULT 'content'`,
  `ALTER TABLE mcp_tokens ADD COLUMN IF NOT EXISTS secret TEXT NOT NULL DEFAULT ''`,
  `CREATE TABLE IF NOT EXISTS admin_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT '', updated_by TEXT NOT NULL DEFAULT '')`,
  `CREATE TABLE IF NOT EXISTS publish_log (id BIGSERIAL PRIMARY KEY, at TIMESTAMPTZ NOT NULL DEFAULT now(), by_user TEXT NOT NULL DEFAULT '', ok BOOLEAN NOT NULL, note TEXT NOT NULL DEFAULT '')`,
];
let pgReady = null;
// On Netlify the tables come from netlify/database/migrations and the app may not create tables
// itself ("permission denied"): then this step is skipped.
const ensurePg = () => pgReady || (pgReady = (async () => {
  for (const s of PG_SCHEMA) { try { await pg(s, []); } catch (e) { if (e.code === '42501') return; throw e; } }
})().catch(e => { pgReady = null; throw e; }));

let local = null;
async function sqlite() {
  if (local) return local;
  const { DatabaseSync } = await import('node:sqlite');
  const fs = await import('node:fs');
  const path = await import('node:path');
  const file = process.env.ADMIN_DB_FILE || path.join(process.cwd(), '.data', 'admin.sqlite');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  local = new DatabaseSync(file);
  local.exec(SQLITE_SCHEMA);
  try { local.exec("ALTER TABLE admin_users ADD COLUMN avatar TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already there */ }
  // MCP tokens: 'content' (content only) or 'full' (also accounts, email settings and tokens)
  try { local.exec("ALTER TABLE mcp_tokens ADD COLUMN scope TEXT NOT NULL DEFAULT 'content'"); } catch (e) { /* already there */ }
  try { local.exec("ALTER TABLE mcp_tokens ADD COLUMN secret TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already there */ }
  // account roles: admin, editor, author (existing accounts stay admins)
  try { local.exec("ALTER TABLE admin_users ADD COLUMN role TEXT NOT NULL DEFAULT 'admin'"); } catch (e) { /* already there */ }
  // picture details: alt text and title, edited on the Pictures screen
  try { local.exec("ALTER TABLE media ADD COLUMN alt TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already there */ }
  try { local.exec("ALTER TABLE media ADD COLUMN title TEXT NOT NULL DEFAULT ''"); } catch (e) { /* already there */ }
  // live_data = what is on the website now; data = the saved version (may be newer)
  try { local.exec('ALTER TABLE content_items ADD COLUMN live_data TEXT'); local.exec('UPDATE content_items SET live_data = data'); } catch (e) { /* already there */ }
  return local;
}

let pool = null;
async function getPool() {
  if (pool) return pool;
  const { getDatabase } = await import('@netlify/database');
  pool = getDatabase(PG_URL ? { connectionString: PG_URL } : {}).pool;
  return pool;
}
async function pg(sql, params) {
  let i = 0;
  const text = sql.replace(/\?/g, () => '$' + (++i));
  const p = await getPool();
  // every value comes back as text, the same as SQLite gives the rest of the code
  const r = await p.query({ text, values: params.map(v => v == null ? null : typeof v === 'boolean' ? String(v) : v), types: { getTypeParser: () => v => v } });
  return r.rows || [];
}
export async function closeDb() { if (pool) { const p = pool; pool = null; await p.end().catch(() => {}); } }

/* query("SELECT ... WHERE email = ?", [email]) -> rows (objects). Write SQL with ? placeholders. */
export async function query(sql, params = []) {
  if (dialect === 'pg') { await ensurePg(); return pg(sql, params); }
  const db = await sqlite();
  const st = db.prepare(sql);
  const vals = params.map(v => typeof v === 'boolean' ? (v ? 1 : 0) : v);
  if (/^\s*(select|with)\b/i.test(sql)) return st.all(...vals);
  st.run(...vals);
  return [];
}

/* true / 1 / 't' / 'true' all mean yes (Postgres text output vs SQLite numbers) */
export const yes = v => v === true || v === 1 || v === '1' || v === 't' || v === 'true';
