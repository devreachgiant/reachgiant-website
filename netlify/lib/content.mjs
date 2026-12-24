/* Content stored in the database (table content_items):
   collection "blog"     slug = the article's address        data = the post (title, date, body, ...)
   collection "pages"    slug = the page file without .html  data = { file, name, title, description, changes }
   collection "settings" slug = "site"                       data = header menu and footer
   collection "settings" slug = "redirects"                  data = { rules: [{ from, to, code }] }
   collection "settings" slug = "image-alts"                 data = { alts: [{ src, alt }] }  (alt text for pictures in the site's own files)
   Pictures uploaded in the admin are in the table "media".
   tools/build.js reads all of it (exportAll) and writes the website. */
import { query, dialect } from './db.mjs';

const now = () => new Date().toISOString();
export const COLLECTIONS = ['blog', 'pages', 'settings'];
export const validSlug = (c, s) =>
  c === 'blog' ? /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s) :
  c === 'pages' ? /^(?:[a-z0-9-]+\/)?[a-z0-9-]+$/.test(s) || s === '404' :
  c === 'settings' ? s === 'site' || s === 'redirects' || s === 'image-alts' : false;

// state: "live" (website = saved), "changed" (saved version not published yet), "draft" (never published)
const row = r => ({ slug: r.slug, data: JSON.parse(r.data), updated_at: r.updated_at, updated_by: r.updated_by,
  state: r.live_data == null ? 'draft' : r.live_data === r.data ? 'live' : 'changed' });

export async function count() {
  const [r] = await query('SELECT COUNT(*) AS n FROM content_items');
  return +(r && r.n) || 0;
}
export async function list(collection) {
  return (await query('SELECT slug, data, live_data, updated_at, updated_by FROM content_items WHERE collection = ? ORDER BY slug', [collection])).map(row);
}
export async function get(collection, slug) {
  const [r] = await query('SELECT slug, data, live_data, updated_at, updated_by FROM content_items WHERE collection = ? AND slug = ?', [collection, slug]);
  return r ? row(r) : null;
}
export async function put(collection, slug, data, by) {
  await query(`INSERT INTO content_items (collection, slug, data, updated_at, updated_by) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (collection, slug) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
    [collection, slug, JSON.stringify(data), now(), by || '']);
}
/* Publishing: copy the saved version to the live one (one item, or everything) */
export async function markLive(collection, slug) {
  if (collection) await query('UPDATE content_items SET live_data = data WHERE collection = ? AND slug = ?', [collection, slug]);
  else await query('UPDATE content_items SET live_data = data WHERE live_data IS NULL OR live_data <> data');
}
export async function remove(collection, slug) {
  await query('DELETE FROM content_items WHERE collection = ? AND slug = ?', [collection, slug]);
}

/* ---------- pictures ---------- */
export async function putMedia(name, mime, base64, by) {
  const size = Buffer.byteLength(base64, 'base64');
  await query(`INSERT INTO media (name, mime, size, data, created_at, created_by) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT (name) DO UPDATE SET mime = excluded.mime, size = excluded.size, data = excluded.data, created_at = excluded.created_at, created_by = excluded.created_by`,
    [name, mime, size, base64, now(), by || '']);
  return size;
}
export async function getMedia(name) {
  const [r] = await query('SELECT name, mime, data FROM media WHERE name = ?', [name]);
  return r || null;
}
export async function listMedia() {
  return query("SELECT name, mime, size, alt, title, created_at, created_by FROM media WHERE name NOT LIKE '.part-%' ORDER BY created_at DESC");
}
/* alt text (what the picture shows, for Google and screen readers) and a title */
export async function setMediaMeta(name, alt, title) {
  await query('UPDATE media SET alt = ?, title = ? WHERE name = ?', [alt, title, name]);
}
/* every post or page that uses a picture */
export async function mediaUsage(name) {
  const rows = await query('SELECT collection, slug, data FROM content_items WHERE data LIKE ? OR live_data LIKE ?', ['%uploads/' + name + '%', '%uploads/' + name + '%']);
  return rows.map(r => { let t = ''; try { const d = JSON.parse(r.data); t = d.title || d.name || ''; } catch (e) {} return { collection: r.collection, slug: r.slug, title: t }; });
}
/* rename a picture and point every post and page that uses it at the new name */
export async function renameMedia(from, to) {
  await query('UPDATE media SET name = ? WHERE name = ?', [to, from]);
  const a = 'uploads/' + from, b = 'uploads/' + to;
  await query('UPDATE content_items SET data = REPLACE(data, ?, ?) WHERE data LIKE ?', [a, b, '%' + a + '%']);
  await query('UPDATE content_items SET live_data = REPLACE(live_data, ?, ?) WHERE live_data LIKE ?', [a, b, '%' + a + '%']);
}
export async function removeMedia(name) { await query('DELETE FROM media WHERE name = ?', [name]); }
/* a file's type and size, without its contents */
export async function mediaInfo(name) {
  const [r] = await query('SELECT name, mime, size FROM media WHERE name = ?', [name]);
  return r || null;
}
/* bytes [start, start + len) of a file, read from the stored base64 without loading all of it (big videos) */
export async function mediaSlice(name, start, len) {
  const s0 = start - (start % 3), skip = start - s0;
  const chars = Math.ceil((len + skip) / 3) * 4;
  const [r] = await query('SELECT substr(data, ?, ?) AS d FROM media WHERE name = ?', [s0 / 3 * 4 + 1, chars, name]);
  if (!r) return null;
  return Buffer.from(r.d || '', 'base64').subarray(skip, skip + len);
}
/* big uploads arrive in parts: each part is kept as a hidden row until the last one comes in */
export async function putMediaPart(id, i, base64, by) {
  await putMedia(`.part-${id}-${String(i).padStart(3, '0')}`, 'application/x-rg-part', base64, by);
}
export async function joinMediaParts(id, parts, name, mime, by) {
  const rows = await query("SELECT name, data FROM media WHERE name LIKE ? ORDER BY name", [`.part-${id}-%`]);
  if (rows.length !== parts) return 0;
  const size = await putMedia(name, mime, rows.map(r => r.data).join(''), by);
  await query('DELETE FROM media WHERE name LIKE ?', [`.part-${id}-%`]);
  return size;
}
export async function dropStaleParts() {   // parts of uploads that never finished (older than a day)
  await query("DELETE FROM media WHERE name LIKE '.part-%' AND created_at < ?", [new Date(Date.now() - 864e5).toISOString()]);
}

/* ---------- publishing ---------- */
export async function logPublish(by, ok, note) {
  await query('INSERT INTO publish_log (at, by_user, ok, note) VALUES (?, ?, ?, ?)', [now(), by || '', !!ok, String(note || '').slice(0, 500)]);
}
export async function lastPublish() {
  const [r] = await query('SELECT at, by_user, note FROM publish_log WHERE ok = ? ORDER BY at DESC LIMIT 1', [true]);
  return r || null;
}
export async function pending() {
  const [r] = await query('SELECT COUNT(*) AS n FROM content_items WHERE live_data IS NULL OR live_data <> data');
  return +(r && r.n) || 0;
}

/* ---------- alt text and titles kept in content/settings/media.json (committed with the site) ----------
   Another database (e.g. Netlify's for staging) can be missing the alt text set on this computer.
   Pictures there whose alt text or title is empty take it from the file; text set in the admin always wins. */
let fileMetaCache;
export async function fileMediaMeta() {
  if (fileMetaCache !== undefined) return fileMetaCache;
  try {
    const fs = await import('node:fs'), path = await import('node:path');
    const roots = [process.env.SITE_ROOT, process.cwd(), process.env.LAMBDA_TASK_ROOT].filter(Boolean);
    const f = roots.map(r => path.join(r, 'content', 'settings', 'media.json')).find(x => fs.existsSync(x));
    fileMetaCache = f ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
  } catch (e) { fileMetaCache = {}; }
  return fileMetaCache;
}
let metaFilled = false;
export async function fillMediaMetaFromFile() {
  if (metaFilled) return 0;
  const meta = await fileMediaMeta(); let n = 0;
  const rows = await query("SELECT name, alt, title FROM media WHERE alt IS NULL OR alt = '' OR title IS NULL OR title = ''");
  for (const r of rows) {
    const m = meta[r.name]; if (!m) continue;
    const alt = r.alt || m.alt || '', title = r.title || m.title || '';
    if (alt !== (r.alt || '') || title !== (r.title || '')) { await query('UPDATE media SET alt = ?, title = ? WHERE name = ?', [alt, title, r.name]); n++; }
  }
  metaFilled = true;
  return n;
}

/* ---------- first start: copy the content/ files into the database ---------- */
async function readContentFolder() {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const roots = [process.env.SITE_ROOT, process.cwd(), process.env.LAMBDA_TASK_ROOT].filter(Boolean);
  const root = roots.find(r => fs.existsSync(path.join(r, 'content', 'settings', 'site.json')));
  if (!root) return null;
  const dir = d => path.join(root, 'content', d);
  const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
  const items = [];
  if (fs.existsSync(dir('blog'))) fs.readdirSync(dir('blog')).filter(f => f.endsWith('.json')).forEach(f =>
    items.push({ collection: 'blog', slug: f.replace(/\.json$/, ''), data: json(path.join(dir('blog'), f)) }));
  if (fs.existsSync(dir('pages'))) fs.readdirSync(dir('pages')).filter(f => f.endsWith('.json')).forEach(f => {
    const d = json(path.join(dir('pages'), f));
    items.push({ collection: 'pages', slug: (d.file || f).replace(/\.(html|json)$/, ''), data: d });
  });
  items.push({ collection: 'settings', slug: 'site', data: json(path.join(dir('settings'), 'site.json')) });
  return items;
}
export async function seedIfEmpty() {
  if (await count() > 0) return 0;
  const items = await readContentFolder();
  if (!items || !items.length) return 0;
  const t = now();
  for (let i = 0; i < items.length; i += 40) { // a few rows per statement keeps it quick on Netlify DB
    const chunk = items.slice(i, i + 40);
    await query(`INSERT INTO content_items (collection, slug, data, live_data, updated_at, updated_by) VALUES ${chunk.map(() => '(?, ?, ?, ?, ?, ?)').join(', ')}
      ON CONFLICT (collection, slug) DO NOTHING`, chunk.flatMap(x => [x.collection, x.slug, JSON.stringify(x.data), JSON.stringify(x.data), t, 'import']));
  }
  await logPublish('import', true, 'Imported the website content into the database');
  return items.length;
}

/* ---------- for tools/build.js ---------- */
/* withData: false leaves the picture files out (name, type, size, alt, title only): the build then asks for the
   few it really needs with getMedia, instead of reading every picture (30 MB and more) on every publish. */
export async function exportAll({ withData = true } = {}) {
  // only what has been published goes on the website
  const items = (await query('SELECT collection, slug, live_data FROM content_items WHERE live_data IS NOT NULL')).map(r => ({ collection: r.collection, slug: r.slug, data: JSON.parse(r.live_data) }));
  const media = await query(withData ? "SELECT name, mime, size, alt, title, data FROM media WHERE name NOT LIKE '.part-%'" : "SELECT name, mime, size, alt, title FROM media WHERE name NOT LIKE '.part-%'");
  return { items, media };
}

/* ---------- for the live website (netlify/functions/live.mjs): only what has been published ---------- */
export async function liveItems(collection) {
  return (await query('SELECT slug, live_data FROM content_items WHERE collection = ? AND live_data IS NOT NULL', [collection]))
    .map(r => ({ slug: r.slug, data: JSON.parse(r.live_data) }));
}
export async function liveItem(collection, slug) {
  const [r] = await query('SELECT live_data FROM content_items WHERE collection = ? AND slug = ? AND live_data IS NOT NULL', [collection, slug]);
  return r ? JSON.parse(r.live_data) : null;
}
export async function liveMediaMeta() {
  const rows = await query("SELECT name, alt, title FROM media WHERE (alt IS NOT NULL AND alt <> '') OR (title IS NOT NULL AND title <> '')");
  const m = { ...(await fileMediaMeta()) };   // the committed file fills the gaps, the database wins
  rows.forEach(r => { const f = m[r.name] || {}; m[r.name] = { alt: r.alt || f.alt || '', title: r.title || f.title || '' }; });
  return m;
}
export { dialect };
