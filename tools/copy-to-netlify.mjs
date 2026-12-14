/* Copy the admin panel's data from this computer (.data/admin.sqlite) to Netlify Database.
   Copies: admin accounts, blog posts, pages, menu and footer settings, and pictures.
   Rows that already exist on Netlify are replaced by the copy from this computer.

   Use (in this folder):
     DATABASE_URL="postgres://..." node tools/copy-to-netlify.mjs
   The address is the Netlify Database connection string (Netlify: Project > Database). */
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const url = process.env.DATABASE_URL;
if (!url) { console.error('Set DATABASE_URL to the Netlify Database connection string.'); process.exit(1); }
const file = path.join(process.cwd(), '.data', 'admin.sqlite');
if (!fs.existsSync(file)) { console.error('No local admin database at ' + file); process.exit(1); }

const db = await import('../netlify/lib/db.mjs');
if (db.dialect !== 'pg') { console.error('DATABASE_URL is not being used.'); process.exit(1); }
const src = new DatabaseSync(file, { readOnly: true });
const rows = sql => src.prepare(sql).all();

async function copy(name, list, cols, conflict, update) {
  let n = 0;
  for (let i = 0; i < list.length; i += 20) {
    const chunk = list.slice(i, i + 20);
    const vals = chunk.map(() => '(' + cols.map(() => '?').join(', ') + ')').join(', ');
    await db.query(`INSERT INTO ${name} (${cols.join(', ')}) VALUES ${vals} ON CONFLICT (${conflict}) DO UPDATE SET ${update.map(c => `${c} = EXCLUDED.${c}`).join(', ')}`,
      chunk.flatMap(r => cols.map(c => r[c] === undefined ? null : r[c])));
    n += chunk.length;
  }
  console.log(`${name}: ${n}`);
}

await db.query('SELECT 1'); // creates the tables when they are not there yet
const users = rows('SELECT email, name, password_hash, active, created_at, last_login, avatar FROM admin_users')
  .map(u => ({ ...u, active: u.active ? true : false }));
await copy('admin_users', users, ['email', 'name', 'password_hash', 'active', 'created_at', 'last_login', 'avatar'], 'email', ['name', 'password_hash', 'active', 'avatar']);
await copy('content_items', rows('SELECT collection, slug, data, live_data, updated_at, updated_by FROM content_items'),
  ['collection', 'slug', 'data', 'live_data', 'updated_at', 'updated_by'], 'collection, slug', ['data', 'live_data', 'updated_at', 'updated_by']);
await copy('media', rows('SELECT name, mime, size, data, created_at, created_by, alt, title FROM media'),
  ['name', 'mime', 'size', 'data', 'created_at', 'created_by', 'alt', 'title'], 'name', ['mime', 'size', 'data', 'alt', 'title']);
await db.query('INSERT INTO publish_log (by_user, ok, note) VALUES (?, ?, ?)', ['copy', true, 'Copied the admin data from the local computer']);
await db.closeDb();
console.log('Done.');
