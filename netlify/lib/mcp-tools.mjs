/* The tools the MCP endpoint (netlify/functions/mcp.mjs) offers.
   Every tool calls the admin panel's own API (netlify/functions/admin-api.mjs) as the account behind the token, so the same
   checks, roles, redirects and publishing rules apply as in the admin panel. Nothing here touches the database directly.

   run(args, api) gets api(method, route, { query, body }) -> { status, data }. */

const COLLECTIONS = ['blog', 'pages', 'settings'];
const SLUG = { type: 'string', description: 'Address part: lower-case letters, numbers and dashes.' };
const COLL = { type: 'string', enum: COLLECTIONS, description: 'blog = blog posts, pages = website pages (main, service, industry, location, case studies), settings = menu/footer ("site") and redirects ("redirects").' };

/* The address of this website as the visitor typed it, so the MCP address and the page addresses follow the domain by themselves
   (a new domain, www or not, staging or live). Set MCP_PUBLIC_URL (e.g. https://www.example.com) only if a proxy hides the real one. */
export function publicOrigin(req) {
  const fixed = String(process.env.MCP_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^\s/]+$/i.test(fixed)) return fixed;
  const u = new URL(req.url);
  const host = (req.headers.get('x-forwarded-host') || '').split(',')[0].trim();
  const proto = (req.headers.get('x-forwarded-proto') || '').split(',')[0].trim();
  if (/^[a-z0-9.-]+(:\d+)?$/i.test(host)) return (/^https?$/.test(proto) ? proto : u.protocol.replace(':', '')) + '://' + host;
  return u.origin;
}

/* what a tool sends back when the admin API answered with an error */
export class ToolError extends Error {}
const must = r => { if (r.status >= 400 || !r.data || r.data.error) throw new ToolError((r.data && r.data.error) || 'The admin panel answered with an error (' + r.status + ').'); return r.data; };

const brief = (c, it) => {
  const d = it.data || {};
  const base = { slug: it.slug, state: it.state, updated_at: it.updated_at, updated_by: it.updated_by };
  if (c === 'blog') return { ...base, title: d.title, date: d.date, author: d.author, topic: d.topic, published: d.published !== false, has_article: !!d.body };
  if (c === 'pages') return { ...base, name: d.name, file: d.file, path: d.path || undefined, title: d.title };
  return base;
};

/* ---------- helpers for pages ---------- */
const decode = t => String(t).replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n))
  .replace(/&rsquo;|&lsquo;/g, '’').replace(/&ldquo;|&rdquo;/g, '”').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—').replace(/&hellip;/g, '…');
const norm = t => decode(t).replace(/\s+/g, ' ').trim();
/* every piece of text written in a page's HTML (one per text node), in page order: the pieces that can be replaced */
export function pageTexts(html) {
  let h = String(html).replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|noscript|template|svg|head)\b[\s\S]*?<\/\1>/gi, '');
  h = (/<body\b[^>]*>([\s\S]*)<\/body>/i.exec(h) || [, h])[1];
  // headings written letter by letter for an animation keep their words in aria-label
  h = h.replace(/<(h[1-6])\b([^>]*?)\baria-label="([^"]*)"([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, a, label, b, inner) => /class="ch"|class='ch'/.test(inner) ? `<${tag}>${label}</${tag}>` : m);
  const seen = new Set(), out = [];
  h.split(/<[^>]+>/).forEach(t => { const x = norm(t); if (x.length >= 2 && !/^[\d\s.,:;|·•\-–—/+%$€£()]*$/.test(x) && !seen.has(x)) { seen.add(x); out.push(x); } });
  return out;
}
const metaOf = (html, re) => { const m = re.exec(html); return m ? decode(m[1]) : ''; };
const TITLE_RE = /<title>([^<]*)<\/title>/i, DESC_RE = /<meta name="description" content="([^"]*)"/i;
let indexCache = { at: 0, items: null };
async function pageIndex(ctx) {
  if (indexCache.items && Date.now() - indexCache.at < 60000) return indexCache.items;
  const t = await ctx.fetchText('/content/page-index.json');
  let items = []; try { items = JSON.parse(t); } catch (e) { items = []; }
  indexCache = { at: Date.now(), items };
  return items;
}
const pageUrl = (origin, file, path) => { const stem = String(path || file || '').replace(/\.html$/, ''); return origin + (stem === 'index' ? '/' : '/' + stem); };
async function pageInfo(slug, ctx) {
  const info = (await pageIndex(ctx)).find(x => x.slug === slug);
  if (!info) throw new ToolError('No page has the address name "' + slug + '". Use list_pages to see them.');
  return info;
}
async function savedPage(slug, api) {
  const r = await api('GET', 'item', { query: { c: 'pages', s: slug } });
  return r.status === 200 && r.data ? r.data : null;
}

export const DOCS = `ReachGiant website content, as the admin panel keeps it.

STATES: every item is "draft" (never published), "live" (the website shows this version) or "changed" (saved, but the website still shows an older version). save_content with publish=true saves and publishes in one step; publish makes saved changes live.

BLOG POSTS (collection "blog", slug = address, e.g. "website-migration-seo-checklist"). data fields:
  title (required), date "YYYY-MM-DD", author, image (e.g. "assets/images/uploads/cover.webp"), image_alt, excerpt (short summary),
  topic ("" | ai | seo | google-ads | meta-ads | web | strategy), link (outside address, instead of an article), published (false = hidden draft),
  seo_title, seo_description, order (number, newest first), body (the article as Markdown).
  The Markdown supports headings (##, ###), paragraphs, bullet and numbered lists, tables, **bold**, [links](https://...) and pictures ![alt](assets/images/uploads/name.webp).
  Use get_content on an existing post first to copy its style.

PAGES (collection "pages", slug = page name; 287 pages exist: main pages, service, industry and location pages, case studies). Do NOT use save_content for ordinary page edits: use list_pages, read_page and edit_page, which handle the details.
  Pages are edited as text replacements on the existing HTML page, not rewritten:
  name, file ("about-us.html"), path (new address, optional), title (browser title), description (meta description), copyOf (page to duplicate),
  changes: [{ find: "exact text now on the page", replace: "new text" }].
  Use get_content to read the current changes; send the full "changes" list back when saving.

SETTINGS:
  "site" = header menu, header button and footer: { menu: [{text, href}], cta: {text, href}, footer: { tagline, email, location, copyright, slogan,
     social: [{name, href}], columns: [{title, links: [{text, href}]}], legal: [{text, href}] }, code: { head, footer } }.
     "href" is a page name ("about-us", "services/seo", "./" for home) or a full https:// address. code.head / code.footer are custom HTML
     (meta tags, scripts) added to every page. Always get_content "site" first and send the complete object back, only changing what is needed.
  "redirects" = { rules: [{ from: "/old", to: "/new", code: 301 | 302 }] }. Send the complete list.
  "image-alts" = { alts: [{ src: "assets/images/team/annie.jpg", alt: "..." }] }: alt text for pictures that are files of the website (not in the media library), applied on every page. Use update_image_alts instead of editing it by hand.

SEO: the Google title and description of a page are its title/description; of a blog post seo_title/seo_description (the post title/excerpt are used when empty). Good: title up to ~60 characters, description 70-160. seo_report finds what is missing or too long; update_content / edit_page fix it. Picture alt text: update_media.

ACCOUNTS, EMAIL SETTINGS, TOKENS (only with a full-access token): list_accounts, manage_account, update_my_profile, get_email_settings, update_email_settings, send_test_email, list_mcp_tokens, create_mcp_token, revoke_mcp_token. Treat these with care: never create accounts, change passwords or create tokens unless the user asked for exactly that, and do not repeat passwords or tokens in later messages.

PICTURES: uploaded pictures live in the media library and are used as "assets/images/uploads/<name>". Give every picture alt text. Pictures that are part of the website's own files (assets/images/team/..., assets/images/our-work/...) get their alt text with update_image_alts.`;

export const TOOLS = [
  {
    name: 'site_overview', write: false,
    description: 'Start here. Shows how many blog posts and pages exist, what is saved but not yet published, when the site was last published and the account in use.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    async run(_a, api, ctx) {
      const d = must(await api('GET', 'bootstrap'));
      return { site_url: ctx.origin, mcp_url: ctx.origin + '/mcp', account: d.me, database: d.database, counts: d.counts, pending: d.pending, last_publish: d.lastPublish, publish_mode: d.publishMode, new_form_entries: d.forms };
    },
  },
  {
    name: 'describe_content', write: false,
    description: 'Explains the content types (blog posts, pages, menu and footer, redirects), their fields and how the article text is written. Read this before saving content.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    async run() { return DOCS; },
  },
  {
    name: 'list_content', write: false,
    description: 'List the items of one collection with a short summary each (address, title, state, last change). For pages this lists every website page. Use get_content for the full item.',
    inputSchema: { type: 'object', properties: { collection: COLL, search: { type: 'string', description: 'Optional: only items whose address or title contains this text.' }, limit: { type: 'integer', minimum: 1, maximum: 500, description: 'Default 100.' } }, required: ['collection'], additionalProperties: false },
    async run(a, api, ctx) {
      if (a.collection === 'pages') return TOOLS.find(t => t.name === 'list_pages').run({ search: a.search, limit: a.limit }, api, ctx);
      const r = must(await api('GET', 'items', { query: { c: a.collection, ...(a.collection === 'blog' ? { lite: '1' } : {}) } }));
      let items = (r.items || []).map(it => brief(a.collection, it));
      const s = String(a.search || '').toLowerCase().trim();
      if (s) items = items.filter(x => JSON.stringify(x).toLowerCase().includes(s));
      const total = items.length;
      if (a.collection === 'blog') items = items.map(x => ({ ...x, address: ctx.origin + '/blog-post/' + x.slug }));
      return { total, shown: Math.min(total, a.limit || 100), items: items.slice(0, a.limit || 100) };
    },
  },
  {
    name: 'get_content', write: false,
    description: 'Read one item completely (for a blog post this includes the whole article text).',
    inputSchema: { type: 'object', properties: { collection: COLL, slug: SLUG }, required: ['collection', 'slug'], additionalProperties: false },
    async run(a, api) { const d = must(await api('GET', 'item', { query: { c: a.collection, s: a.slug } })); return { slug: d.slug, state: d.state, updated_at: d.updated_at, updated_by: d.updated_by, data: d.data }; },
  },
  {
    name: 'save_content', write: true,
    description: 'Create or update one item. "data" replaces the saved item, so send the complete item (use get_content first when changing an existing one). publish=false keeps it as a draft/saved change; publish=true also makes it live on the website. To change a blog post\'s address pass old_slug (a redirect is added automatically).',
    inputSchema: { type: 'object', properties: { collection: COLL, slug: SLUG, data: { type: 'object', description: 'The item. See describe_content for the fields.' }, publish: { type: 'boolean', description: 'Also publish it. Default false.' }, create: { type: 'boolean', description: 'Set true for a new item: fails if the address is already taken.' }, old_slug: { type: 'string', description: 'Only when renaming: the current address.' } }, required: ['collection', 'slug', 'data'], additionalProperties: false },
    async run(a, api) {
      const d = must(await api('PUT', 'item', { query: { c: a.collection, s: a.slug }, body: { data: a.data, publish: !!a.publish, create: !!a.create, ...(a.old_slug ? { oldSlug: a.old_slug } : {}) } }));
      return { saved: true, slug: a.slug, state: d.item && d.item.state, published: d.published ? { ok: d.published.ok, message: d.published.message } : null, redirect_added: d.moved || null, pending: d.pending };
    },
  },
  {
    name: 'delete_content', write: true,
    description: 'Delete one blog post or page item. This cannot be undone (the menu/footer and redirects settings cannot be deleted). Publish afterwards so the website stops showing it.',
    inputSchema: { type: 'object', properties: { collection: { type: 'string', enum: ['blog', 'pages'] }, slug: SLUG }, required: ['collection', 'slug'], additionalProperties: false },
    async run(a, api) { must(await api('DELETE', 'item', { query: { c: a.collection, s: a.slug } })); return { deleted: true, collection: a.collection, slug: a.slug }; },
  },
  {
    name: 'publish', write: true,
    description: 'Make saved changes live on the website. With collection and slug it publishes that one item; with neither it publishes everything that is saved but not yet live (see site_overview "pending").',
    inputSchema: { type: 'object', properties: { collection: COLL, slug: SLUG }, additionalProperties: false },
    async run(a, api) {
      const body = a.collection && a.slug ? { c: a.collection, s: a.slug } : {};
      const d = must(await api('POST', 'publish', { body }));
      return { ok: d.ok, message: d.message, mode: d.mode, pending: d.pending };
    },
  },
  {
    name: 'list_media', write: false,
    description: 'List the uploaded pictures (name, type, size in bytes, alt text, title). The picture is used on the website as "assets/images/uploads/<name>".',
    inputSchema: { type: 'object', properties: { search: { type: 'string', description: 'Optional: only names, alt texts or titles containing this text.' }, missing_alt: { type: 'boolean', description: 'Only pictures without alt text.' }, limit: { type: 'integer', minimum: 1, maximum: 1000, description: 'Default 100.' } }, additionalProperties: false },
    async run(a, api) {
      let items = must(await api('GET', 'media')).items || [];
      const s = String(a.search || '').toLowerCase().trim();
      if (s) items = items.filter(x => `${x.name} ${x.alt} ${x.title}`.toLowerCase().includes(s));
      if (a.missing_alt) items = items.filter(x => !String(x.alt || '').trim());
      const lim = a.limit || 100;
      return { total: items.length, shown: Math.min(items.length, lim), items: items.slice(0, lim).map(x => ({ name: x.name, path: 'assets/images/uploads/' + x.name, type: x.mime, bytes: +x.size, alt: x.alt, title: x.title, uploaded_at: x.created_at })) };
    },
  },
  {
    name: 'upload_media', write: true,
    description: 'Upload a file to the media library: a picture, video, audio file, PDF, Office document, text file, ZIP or font (about 3 MB at most through MCP; bigger files upload in the admin). Send the file as base64. Returns the name to use in posts: "assets/images/uploads/<name>". Afterwards use update_media to set alt text, and publish.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'A file name such as "migration-checklist-cover" (the extension and a free name are chosen for you).' }, type: { type: 'string', description: 'MIME type, e.g. image/webp.' }, data_base64: { type: 'string', description: 'The file content, base64 encoded (no "data:" prefix needed).' }, alt: { type: 'string', description: 'Optional alt text to set straight away.' }, title: { type: 'string' } }, required: ['name', 'type', 'data_base64'], additionalProperties: false },
    async run(a, api) {
      const up = must(await api('POST', 'media', { body: { name: a.name, type: a.type, data: a.data_base64 } }));
      if (a.alt || a.title) must(await api('PUT', 'media', { body: { name: up.name, alt: a.alt || '', title: a.title || '' } }));
      return { uploaded: true, name: up.name, path: up.path };
    },
  },
  {
    name: 'update_media', write: true,
    description: 'Change a picture\'s alt text and/or title, rename it (posts and pages that use it are updated) or replace the file with a new one of the same type. Only the fields you send are changed.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'Current file name.' }, alt: { type: 'string', description: 'Alt text (what the picture shows), up to 300 characters.' }, title: { type: 'string' }, new_name: { type: 'string', description: 'New file name, without extension.' }, type: { type: 'string', description: 'MIME type of the new file (must match the old one).' }, data_base64: { type: 'string', description: 'New file content, base64.' } }, required: ['name'], additionalProperties: false },
    async run(a, api) {
      const cur = (must(await api('GET', 'media')).items || []).find(x => x.name === a.name);
      if (!cur) throw new ToolError('No picture is called ' + a.name + '.');
      const body = { name: a.name, alt: a.alt != null ? a.alt : cur.alt || '', title: a.title != null ? a.title : cur.title || '', ...(a.new_name ? { newName: a.new_name } : {}), ...(a.data_base64 ? { data: a.data_base64, type: a.type || cur.mime } : {}) };
      const d = must(await api('PUT', 'media', { body }));
      return { updated: true, name: d.name, path: d.path };
    },
  },
  {
    name: 'update_image_alts', write: true,
    description: 'Set alt text for pictures that are files of the website itself (for example assets/images/team/annie.jpg or assets/images/our-work/...), not pictures in the media library (use update_media for assets/images/uploads/...). The text is written into every page that shows the picture, only where the picture has no alt text of its own. It is added to the list already saved; an empty alt removes a picture from the list. Nothing is on the website until publish is true (or you call publish).',
    inputSchema: { type: 'object', properties: { images: { type: 'array', description: 'The pictures and their alt text.', items: { type: 'object', properties: { src: { type: 'string', description: 'Picture address as on the website, e.g. "assets/images/team/annie.jpg" (a full https address or a leading ../ is accepted).' }, alt: { type: 'string', description: 'What the picture shows, up to 300 characters. Empty removes the saved text.' } }, required: ['src', 'alt'], additionalProperties: false } }, publish: { type: 'boolean', description: 'Put it on the website now.' } }, required: ['images'], additionalProperties: false },
    async run(a, api) {
      const key = s => { let v = String(s == null ? '' : s).trim().split(/[?#]/)[0]; v = v.replace(/^https?:\/\/[^/]+/i, '').replace(/^(?:\.{1,2}\/)+/, '').replace(/^\/+/, ''); try { v = decodeURIComponent(v); } catch (e) { /* as written */ } return /^assets\/[A-Za-z0-9._~\/ +%()\-]+$/.test(v) && !/\.\./.test(v) ? v : ''; };
      const imgs = Array.isArray(a.images) ? a.images : [];
      if (!imgs.length) throw new ToolError('Send at least one picture: { src, alt }.');
      const bad = imgs.filter(x => !key(x && x.src)).map(x => String((x && x.src) || '').slice(0, 80));
      if (bad.length) throw new ToolError('These addresses are not pictures in the website\'s assets folder (they must look like assets/images/...): ' + bad.join('; ') + '. Uploaded pictures use update_media.');
      const cur = await api('GET', 'item', { query: { c: 'settings', s: 'image-alts' } });
      const have = cur.status === 200 && cur.data && cur.data.data && Array.isArray(cur.data.data.alts) ? cur.data.data.alts : [];
      const next = new Map(have.map(x => [key(x.src), x.alt]));
      imgs.forEach(x => { const k = key(x.src), t = String(x.alt == null ? '' : x.alt).trim(); if (t) next.set(k, t); else next.delete(k); });
      const alts = [...next].map(([src, alt]) => ({ src, alt }));
      const r = must(await api('PUT', 'item', { query: { c: 'settings', s: 'image-alts' }, body: { data: { alts }, publish: !!a.publish } }));
      return { saved: true, pictures_in_list: alts.length, changed: imgs.map(x => key(x.src)), published: r.published ? { ok: r.published.ok, message: r.published.message } : null, pending: r.pending };
    },
  },
  {
    name: 'media_usage', write: false,
    description: 'Which blog posts and pages use a picture.',
    inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'], additionalProperties: false },
    async run(a, api) { return must(await api('GET', 'media-usage', { query: { name: a.name } })).items; },
  },
  {
    name: 'delete_media', write: true,
    description: 'Delete an uploaded picture. Check media_usage first: posts that still use it will show a broken picture.',
    inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'], additionalProperties: false },
    async run(a, api) { must(await api('DELETE', 'media', { query: { name: a.name } })); return { deleted: true, name: a.name }; },
  },
  {
    name: 'list_form_entries', write: false,
    description: 'Messages sent through the website contact form, newest first.',
    inputSchema: { type: 'object', properties: { status: { type: 'string', enum: ['new', 'read', 'replied'], description: 'Optional filter.' }, limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Default 50.' } }, additionalProperties: false },
    async run(a, api) {
      let items = must(await api('GET', 'forms')).items || [];
      if (a.status) items = items.filter(x => x.status === a.status);
      return { total: items.length, items: items.slice(0, a.limit || 50) };
    },
  },
  {
    name: 'update_form_entries', write: true,
    description: 'Mark contact form messages as new/read/replied, or delete them (deleting cannot be undone).',
    inputSchema: { type: 'object', properties: { ids: { type: 'array', items: { type: 'string' }, description: 'Entry ids from list_form_entries.' }, action: { type: 'string', enum: ['status', 'delete'] }, status: { type: 'string', enum: ['new', 'read', 'replied'], description: 'For action "status".' } }, required: ['ids', 'action'], additionalProperties: false },
    async run(a, api) { must(await api('POST', 'forms', { body: { ids: a.ids, action: a.action, status: a.status } })); return { ok: true, count: a.ids.length, action: a.action }; },
  },
  {
    name: 'list_pages', write: false,
    description: 'List ALL website pages (main pages, service, industry, location pages and case studies) with their address, title and whether they have saved edits. Use read_page to see a page\'s text.',
    inputSchema: { type: 'object', properties: { group: { type: 'string', enum: ['Main pages', 'Service pages', 'Industry pages', 'Location pages', 'Case studies'] }, search: { type: 'string', description: 'Only pages whose address or title contains this.' }, limit: { type: 'integer', minimum: 1, maximum: 400, description: 'Default 100.' } }, additionalProperties: false },
    async run(a, api, ctx) {
      const idx = await pageIndex(ctx);
      const saved = new Map(((must(await api('GET', 'items', { query: { c: 'pages' } })).items) || []).map(x => [x.slug, x]));
      let items = idx.map(x => { const sv = saved.get(x.slug); const d = (sv && sv.data) || {}; return { slug: x.slug, group: x.group, file: x.file, title: d.title || x.title, address: pageUrl(ctx.origin, x.file, d.path || x.path), edited: !!(sv && ((d.changes || []).length || d.title || d.description)), state: sv ? sv.state : 'original' }; });
      if (a.group) items = items.filter(x => x.group === a.group);
      const q = String(a.search || '').toLowerCase().trim();
      if (q) items = items.filter(x => `${x.slug} ${x.title}`.toLowerCase().includes(q));
      const lim = a.limit || 100;
      return { total: items.length, shown: Math.min(items.length, lim), items: items.slice(0, lim) };
    },
  },
  {
    name: 'read_page', write: false,
    description: 'Read one page: its Google title and description, the list of texts on it (each text can be replaced with edit_page) and the edits already saved. Texts added by scripts (counters, some lists) are not listed.',
    inputSchema: { type: 'object', properties: { slug: { type: 'string', description: 'Page address name from list_pages, e.g. "about-us" or "services/seo".' } }, required: ['slug'], additionalProperties: false },
    async run(a, api, ctx) {
      const info = await pageInfo(a.slug, ctx), sv = await savedPage(a.slug, api), d = sv ? sv.data : {};
      const url = pageUrl(ctx.origin, info.file, d.path || info.path);
      const html = await ctx.fetchText(new URL(url).pathname === '/' ? '/' : new URL(url).pathname);
      const changes = d.changes || [];
      // texts as they are on the website now: a saved change shows its new wording (the page file may still hold the old one)
      const byFind = new Map(changes.map(c => [norm(c.find), c])), byRep = new Map(changes.map(c => [norm(c.replace), c]));
      const texts = pageTexts(html).map(t => { const c = byFind.get(t) || byRep.get(t); return c ? { text: norm(c.replace), changed_from: norm(c.find) } : { text: t }; });
      return { slug: a.slug, group: info.group, address: url, state: sv ? sv.state : 'original', title: d.title || metaOf(html, TITLE_RE) || info.title, description: d.description || metaOf(html, DESC_RE),
        title_length: (d.title || metaOf(html, TITLE_RE) || info.title || '').length, description_length: (d.description || metaOf(html, DESC_RE)).length, texts, text_count: texts.length, saved_changes: changes.length };
    },
  },
  {
    name: 'edit_page', write: true,
    description: 'Edit a page: its Google title and/or description and/or replace texts. For texts give the exact text as read_page shows it ("current") and the new wording ("new"). Nothing is on the website until publish is true (or you call publish). Set a title/description to an empty string to go back to the original.',
    inputSchema: { type: 'object', properties: { slug: { type: 'string' }, title: { type: 'string', description: 'Google/browser title (about 50-60 characters).' }, description: { type: 'string', description: 'Google description (about 120-160 characters).' }, texts: { type: 'array', items: { type: 'object', properties: { current: { type: 'string' }, new: { type: 'string' } }, required: ['current', 'new'], additionalProperties: false } }, publish: { type: 'boolean', description: 'Also publish. Default false.' } }, required: ['slug'], additionalProperties: false },
    async run(a, api, ctx) {
      const info = await pageInfo(a.slug, ctx), sv = await savedPage(a.slug, api);
      const d = sv ? { ...sv.data } : { name: info.title, file: info.file, title: '', description: '', changes: [] };
      d.changes = (d.changes || []).map(c => ({ ...c }));
      const url = pageUrl(ctx.origin, info.file, d.path || info.path);
      const html = a.texts && a.texts.length ? await ctx.fetchText(new URL(url).pathname) : '';
      const have = new Set(pageTexts(html));
      const missing = [];
      (a.texts || []).forEach(t => {
        const cur = norm(t.current), nw = String(t.new == null ? '' : t.new).trim();
        const ex = d.changes.find(c => norm(c.replace) === cur || norm(c.find) === cur);
        if (ex) { ex.replace = nw; return; }                       // already changed: change the new wording (the original stays the original)
        if (!have.has(cur)) { missing.push(t.current); return; }
        d.changes.push({ find: cur, replace: nw });
      });
      if (missing.length) throw new ToolError('These texts are not on the page (check them with read_page, copy them exactly): ' + missing.map(x => '"' + x.slice(0, 80) + '"').join('; '));
      d.changes = d.changes.filter(c => c.find !== c.replace);     // changed back to the original = no change
      if (a.title != null) d.title = String(a.title).trim();
      if (a.description != null) d.description = String(a.description).trim();
      const r = must(await api('PUT', 'item', { query: { c: 'pages', s: a.slug }, body: { data: d, publish: !!a.publish } }));
      return { saved: true, slug: a.slug, state: r.item && r.item.state, text_changes_total: d.changes.length, title: d.title || '(original)', description: d.description || '(original)', published: r.published ? { ok: r.published.ok, message: r.published.message } : null, pending: r.pending };
    },
  },
  {
    name: 'update_content', write: true,
    description: 'Change only some fields of an existing blog post (or of the "site" settings): the fields you send replace the old ones, everything else stays. Easier and safer than save_content for small edits such as seo_description, excerpt, image_alt, title or published. For nested settings (menu, footer) send the whole changed field.',
    inputSchema: { type: 'object', properties: { collection: { type: 'string', enum: ['blog', 'settings'] }, slug: SLUG, fields: { type: 'object', description: 'Only the fields to change, e.g. { "seo_description": "…" }.' }, publish: { type: 'boolean', description: 'Also publish. Default false.' } }, required: ['collection', 'slug', 'fields'], additionalProperties: false },
    async run(a, api) {
      const cur = must(await api('GET', 'item', { query: { c: a.collection, s: a.slug } }));
      const data = { ...cur.data, ...a.fields };
      const d = must(await api('PUT', 'item', { query: { c: a.collection, s: a.slug }, body: { data, publish: !!a.publish } }));
      return { updated: Object.keys(a.fields), slug: a.slug, state: d.item && d.item.state, published: d.published ? { ok: d.published.ok, message: d.published.message } : null, pending: d.pending };
    },
  },
  {
    name: 'seo_report', write: false,
    description: 'SEO check of the whole site\'s content: blog posts (missing or badly sized SEO title/description, no excerpt or cover alt text, thin articles), page titles and descriptions that were edited, and pictures without alt text. Gives counts and the worst items; fix them with update_content, edit_page and update_media.',
    inputSchema: { type: 'object', properties: { limit: { type: 'integer', minimum: 1, maximum: 200, description: 'Items listed per problem. Default 25.' } }, additionalProperties: false },
    async run(a, api, ctx) {
      const lim = a.limit || 25;
      const posts = (must(await api('GET', 'items', { query: { c: 'blog' } })).items || []).filter(x => x.data && x.data.published !== false);
      const media = must(await api('GET', 'media')).items || [];
      const pagesSaved = (must(await api('GET', 'items', { query: { c: 'pages' } })).items || []);
      const slugs = f => f.map(x => x.slug);
      const len = (d, k) => String(d[k] || '').trim().length;
      const eff = (d, k, fb) => String(d[k] || d[fb] || '').trim();
      const wc = d => String(d.body || '').split(/\s+/).filter(Boolean).length;
      const P = [
        ['blog_missing_seo_title', 'Blog posts with no SEO title (the post title is used)', posts.filter(x => !len(x.data, 'seo_title'))],
        ['blog_missing_seo_description', 'Blog posts with no SEO description', posts.filter(x => !len(x.data, 'seo_description'))],
        ['blog_title_too_long', 'Blog posts whose Google title is over 60 characters', posts.filter(x => eff(x.data, 'seo_title', 'title').length > 60)],
        ['blog_description_too_short', 'Blog posts whose SEO description is under 70 characters', posts.filter(x => len(x.data, 'seo_description') && len(x.data, 'seo_description') < 70)],
        ['blog_description_too_long', 'Blog posts whose SEO description is over 160 characters', posts.filter(x => len(x.data, 'seo_description') > 160)],
        ['blog_missing_excerpt', 'Blog posts with no excerpt', posts.filter(x => !len(x.data, 'excerpt'))],
        ['blog_missing_cover', 'Blog posts with no cover picture', posts.filter(x => !len(x.data, 'image'))],
        ['blog_thin_article', 'Blog articles under 300 words', posts.filter(x => String(x.data.body || '').trim() && wc(x.data) < 300)],
      ].map(([key, label, f]) => ({ key, label, count: f.length, examples: slugs(f).slice(0, lim) }));
      const noAlt = media.filter(x => !String(x.alt || '').trim());
      P.push({ key: 'pictures_missing_alt', label: 'Pictures without alt text', count: noAlt.length, examples: noAlt.slice(0, lim).map(x => x.name) });
      const pg = pagesSaved.filter(x => x.data && !x.data.copyOf);
      const badT = pg.filter(x => x.data.title && x.data.title.length > 60), badD = pg.filter(x => x.data.description && (x.data.description.length < 70 || x.data.description.length > 160));
      P.push({ key: 'pages_title_too_long', label: 'Edited pages whose title is over 60 characters', count: badT.length, examples: slugs(badT).slice(0, lim) });
      P.push({ key: 'pages_description_length', label: 'Edited pages whose description is under 70 or over 160 characters', count: badD.length, examples: slugs(badD).slice(0, lim) });
      return { site: ctx.origin, checked: { blog_posts: posts.length, pictures: media.length, edited_pages: pg.length, note: 'Pages that were never edited in the admin are not included here; use read_page on a page to check its title and description.' }, problems: P.filter(x => x.count) };
    },
  },
  /* ---------- full access only: accounts, email settings, tokens ---------- */
  {
    name: 'list_accounts', write: false, scope: 'full',
    description: 'List the accounts that can log in to the admin panel (email, name, role admin/editor/author, active, last login). Password hashes are never shown.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    async run(_a, api) { return must(await api('GET', 'users')).items; },
  },
  {
    name: 'manage_account', write: true, scope: 'full',
    description: 'Add, change or remove an admin account. action "add": email, name, password (10+ characters), role. "password": set a new password. "role": admin | editor | author (admin = everything, editor = content and publishing, author = blog posts only, waits for publishing). "active": block (false) or unblock (true). "delete": remove the account (cannot be undone). The last admin cannot be removed or demoted, and the account the token belongs to cannot change its own role or delete itself.',
    inputSchema: { type: 'object', properties: { action: { type: 'string', enum: ['add', 'password', 'role', 'active', 'delete'] }, email: { type: 'string' }, name: { type: 'string', description: 'For "add".' }, password: { type: 'string', description: 'For "add" and "password": at least 10 characters.' }, role: { type: 'string', enum: ['admin', 'editor', 'author'], description: 'For "add" (default editor) and "role".' }, active: { type: 'boolean', description: 'For "active".' } }, required: ['action', 'email'], additionalProperties: false },
    async run(a, api) {
      must(await api('POST', 'users', { body: { action: a.action, email: a.email, name: a.name, password: a.password, role: a.role, active: a.active } }));
      return { ok: true, action: a.action, email: a.email };
    },
  },
  {
    name: 'update_my_profile', write: true, scope: 'full',
    description: 'Change the name, email or password of the account this token belongs to. Changing the email or password needs current_password. (Tokens keep working after an email change.)',
    inputSchema: { type: 'object', properties: { name: { type: 'string' }, email: { type: 'string' }, new_password: { type: 'string', description: 'At least 10 characters.' }, current_password: { type: 'string', description: 'Needed for a new email or password.' } }, additionalProperties: false },
    async run(a, api) {
      const d = must(await api('POST', 'profile', { body: { name: a.name, email: a.email, newPassword: a.new_password, currentPassword: a.current_password } }));
      return { ok: true, account: d.me && { name: d.me.name, email: d.me.email } };
    },
  },
  {
    name: 'get_email_settings', write: false, scope: 'full',
    description: 'The email (SMTP) settings used to send the contact form emails: server, port, user, sender, who gets new messages and whether visitors get a confirmation. The password is never shown (only whether one is set).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    async run(_a, api) { return must(await api('GET', 'mail-settings')); },
  },
  {
    name: 'update_email_settings', write: true, scope: 'full',
    description: 'Change the email (SMTP) settings. Only send what changes: the rest stays, and the saved password is kept unless you send "pass". Use clear=true to remove all email settings.',
    inputSchema: { type: 'object', properties: { host: { type: 'string', description: 'e.g. smtp.gmail.com' }, port: { type: 'integer', enum: [25, 465, 587, 2525] }, user: { type: 'string' }, pass: { type: 'string', description: 'The SMTP password. Stored encrypted.' }, from_name: { type: 'string' }, from_email: { type: 'string' }, to: { type: 'string', description: 'Who gets the new-message emails: one or more addresses separated by commas.' }, confirm: { type: 'boolean', description: 'Send visitors a confirmation email.' }, clear: { type: 'boolean', description: 'Remove all email settings.' } }, additionalProperties: false },
    async run(a, api) {
      if (a.clear) { must(await api('POST', 'mail-settings', { body: { action: 'clear' } })); return { cleared: true }; }
      const cur = must(await api('GET', 'mail-settings'));
      const body = { host: a.host != null ? a.host : cur.host, port: a.port || cur.port, user: a.user != null ? a.user : cur.user, fromName: a.from_name != null ? a.from_name : cur.fromName,
        fromEmail: a.from_email != null ? a.from_email : cur.fromEmail, to: a.to != null ? a.to : cur.to, confirm: a.confirm != null ? a.confirm : cur.confirm, ...(a.pass ? { pass: a.pass } : { keepPass: true }) };
      const d = must(await api('POST', 'mail-settings', { body }));
      return { saved: true, ready: d.ready };
    },
  },
  {
    name: 'send_test_email', write: true, scope: 'full',
    description: 'Send a test email with the saved email settings, to check that they work.',
    inputSchema: { type: 'object', properties: { to: { type: 'string', description: 'Address to send to. Default: the account of this token.' } }, additionalProperties: false },
    async run(a, api) { const d = must(await api('POST', 'mail-settings', { body: { action: 'test', to: a.to } })); return { sent: true, to: d.to }; },
  },
  {
    name: 'list_mcp_tokens', write: false, scope: 'full',
    description: 'The MCP access tokens: name, first characters, which account, access level (content or full), created and last used. The tokens themselves are never shown again.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    async run(_a, api) { return must(await api('GET', 'mcp')).tokens; },
  },
  {
    name: 'create_mcp_token', write: true, scope: 'full',
    description: 'Create a new MCP access token for another app. It acts as the account of the token making this call. The full token is returned once and appears in this conversation: only create tokens when asked to, and keep it private.',
    inputSchema: { type: 'object', properties: { name: { type: 'string', description: 'The app or person that will use it.' }, scope: { type: 'string', enum: ['content', 'full'], description: 'content = content only (default); full = also accounts, email settings and tokens.' } }, required: ['name'], additionalProperties: false },
    async run(a, api) { const d = must(await api('POST', 'mcp', { body: { action: 'create', name: a.name, scope: a.scope || 'content' } })); return { id: d.id, token: d.token, scope: d.scope, note: 'Shown once. Store it safely.' }; },
  },
  {
    name: 'revoke_mcp_token', write: true, scope: 'full',
    description: 'Revoke an MCP access token (get the id from list_mcp_tokens). The app using it loses access at once. Revoking the token making this call ends this connection.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'], additionalProperties: false },
    async run(a, api) { must(await api('POST', 'mcp', { body: { action: 'revoke', id: a.id } })); return { revoked: true, id: a.id }; },
  },
];

/* the tools a token of this access level may use */
export const toolsFor = scope => TOOLS.filter(t => !t.scope || t.scope === 'content' || scope === 'full');
