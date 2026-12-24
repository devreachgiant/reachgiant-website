'use strict';
/* node tools/check-image-alts.js
   Checks alt text for pictures that are files of the site (update_image_alts -> content/settings/image-alts.json -> every page).
   Touches no real page: the build is run on a throwaway copy of tools/ in the temp folder. */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { pathToFileURL } = require('url');
const { altSrc, apply } = require('./lib/image-alts');

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log('FAIL  ' + name + (extra ? '  -> ' + extra : '')); } };
const map = o => new Map(Object.entries(o));

(async () => {
  // ---- addresses
  const A = 'assets/images/team/annie.jpg';
  ok('relative ../ address', altSrc('../assets/images/team/annie.jpg') === A);
  ok('absolute address with ?query', altSrc('https://x.example/assets/images/team/annie.jpg?v=3') === A);
  ok('leading slash', altSrc('/assets/images/team/annie.jpg') === A);
  ok('a path that leaves assets/ is refused', altSrc('assets/../secret.txt') === '' && altSrc('../../etc/passwd') === '');
  ok('a picture outside assets/ is refused', altSrc('https://x.example/y.jpg') === '' && altSrc('') === '' && altSrc(null) === '');

  // ---- one page
  const T = (extra) => `<img src="../assets/images/team/annie.jpg" alt="" width="40"${extra || ''}>`;
  let r = apply(T(), map({ [A]: 'Annie, SEO lead' }));
  ok('an empty alt gets the text and the marker', /alt="Annie, SEO lead"/.test(r.html) && /data-rg-alt="1"/.test(r.html) && r.set === 1, r.html);
  r = apply('<img src="assets/images/team/annie.jpg" width="40">', map({ [A]: 'Annie' }));
  ok('a missing alt attribute is added', /<img [^>]*alt="Annie"/.test(r.html) && r.set === 1, r.html);
  r = apply('<img src="../assets/images/team/annie.jpg" alt="Our own words">', map({ [A]: 'Annie' }));
  ok('a hand-written alt is never replaced', r.html.includes('alt="Our own words"') && !/data-rg-alt/.test(r.html) && r.set === 0, r.html);
  r = apply(T(), map({ 'assets/images/team/luke.jpg': 'Luke' }));
  ok('a picture not in the list is left alone', r.html === T() && r.set === 0);
  r = apply('<img alt="" data-nothing="1">', map({ [A]: 'Annie' }));
  ok('an img with no src is left alone', r.set === 0);

  // ---- repeatable and reversible
  const once = apply(T(), map({ [A]: 'Annie, SEO lead' }));
  const twice = apply(once.html, map({ [A]: 'Annie, SEO lead' }));
  ok('running it again changes nothing', twice.html === once.html && twice.set === 0 && twice.reverted === 0, twice.html);
  ok('the marker keeps its value (alt= is not matched inside data-rg-alt=)', /data-rg-alt="1"/.test(twice.html), twice.html);
  r = apply('<img data-src="assets/images/team/annie.jpg" src="assets/images/team/luke.jpg" alt="">', map({ [A]: 'Annie', 'assets/images/team/luke.jpg': 'Luke' }));
  ok('data-src is not read as src', /alt="Luke"/.test(r.html) && !/Annie/.test(r.html), r.html);
  const edited = apply(once.html, map({ [A]: 'Annie Kovacs, head of SEO' }));
  ok('a new text replaces the old text', /alt="Annie Kovacs, head of SEO"/.test(edited.html) && !/SEO lead/.test(edited.html) && edited.set === 1, edited.html);
  const gone = apply(once.html, map({}));
  ok('removed from the list: back to an empty alt, no marker', /alt=""/.test(gone.html) && !/data-rg-alt/.test(gone.html) && gone.reverted === 1, gone.html);
  const hand = apply('<img src="../assets/images/team/annie.jpg" alt="Hand written">', map({}));
  ok('a hand-written alt survives an empty list', hand.html.includes('alt="Hand written"') && hand.reverted === 0);
  const quoted = apply(T(), map({ [A]: 'Annie "the boss" & <co>' }));
  ok('quotes, & and < are escaped in the attribute', quoted.html.includes('alt="Annie &quot;the boss&quot; &amp; &lt;co&gt;"'), quoted.html);

  // ---- the MCP tool (with a fake admin API)
  const { TOOLS } = await import(pathToFileURL(path.join(__dirname, '..', 'netlify', 'lib', 'mcp-tools.mjs')).href);
  const tool = TOOLS.find(t => t.name === 'update_image_alts');
  ok('the tool exists and is a write tool', !!tool && tool.write === true);
  if (tool) {
    let saved = { alts: [{ src: 'assets/images/team/luke.jpg', alt: 'Luke' }, { src: A, alt: 'old text' }] }, sent = null;
    const api = async (method, route, o) => {
      if (method === 'GET') return { status: 200, data: { data: saved } };
      sent = o; saved = o.body.data; return { status: 200, data: { item: { state: 'live' }, published: o.body.publish ? { ok: true } : null } };
    };
    let out = await tool.run({ images: [{ src: '../assets/images/team/annie.jpg', alt: 'Annie, SEO lead' }, { src: 'https://x.example/assets/images/team/matthew.jpg?v=2', alt: 'Matthew' }], publish: true }, api);
    ok('it merges into the saved list', saved.alts.length === 3 && saved.alts.find(x => x.src === A).alt === 'Annie, SEO lead' && saved.alts.some(x => x.src === 'assets/images/team/luke.jpg'), JSON.stringify(saved));
    ok('addresses are kept as assets/... and publish is passed on', saved.alts.every(x => x.src.startsWith('assets/')) && sent.body.publish === true && sent.query.s === 'image-alts' && out.published && out.published.ok === true);
    out = await tool.run({ images: [{ src: A, alt: '' }] }, api);
    ok('an empty alt removes the picture from the list', !saved.alts.some(x => x.src === A) && saved.alts.length === 2 && sent.body.publish === false);
    let err = null; try { await tool.run({ images: [{ src: 'https://x.example/photo.jpg', alt: 'x' }] }, api); } catch (e) { err = e; }
    ok('an address outside assets/ is refused with the reason', err && /assets/.test(err.message), err && err.message);
    err = null; try { await tool.run({ images: [] }, api); } catch (e) { err = e; }
    ok('no pictures is refused', !!err);
  }

  // ---- the real build, on a throwaway copy
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rg-alts-'));
  const cp = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
  (function copyDir(src, dst) { fs.mkdirSync(dst, { recursive: true }); fs.readdirSync(src, { withFileTypes: true }).forEach(e => { const s = path.join(src, e.name), d = path.join(dst, e.name); if (e.isDirectory()) copyDir(s, d); else cp(s, d); }); })(__dirname, path.join(dir, 'tools'));
  cp(path.join(__dirname, '..', 'assets', 'js', 'markdown.js'), path.join(dir, 'assets', 'js', 'markdown.js'));   // tools/lib/blog-render.js needs it
  const page = (name, body) => { fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true }); fs.writeFileSync(path.join(dir, name), `<!doctype html><html><head><title>t</title></head><body>${body}</body></html>`); };
  page('index.html', '<img src="assets/images/team/annie.jpg" alt="" width="40"><img src="assets/images/team/luke.jpg" alt="Hand written">');
  page('services/seo.html', '<img src="../assets/images/team/annie.jpg" alt="">');
  const listFile = path.join(dir, 'content', 'settings', 'image-alts.json');
  const build = () => execFileSync(process.execPath, [path.join(dir, 'tools', 'build.js')], { cwd: dir, env: Object.assign({}, process.env, { BUILD_ONLY: 'imagealts', NODE_PATH: path.join(__dirname, '..', 'node_modules') }), encoding: 'utf8' });
  const home = () => fs.readFileSync(path.join(dir, 'index.html'), 'utf8'), sub = () => fs.readFileSync(path.join(dir, 'services', 'seo.html'), 'utf8');
  fs.mkdirSync(path.dirname(listFile), { recursive: true });
  fs.writeFileSync(listFile, JSON.stringify({ alts: [{ src: A, alt: 'Annie, SEO lead' }, { src: 'assets/images/team/luke.jpg', alt: 'Luke' }] }));
  const log = build();
  ok('build: the picture gets its alt text on every page, whatever the ../ depth', /alt="Annie, SEO lead"/.test(home()) && /alt="Annie, SEO lead"/.test(sub()), home() + sub());
  ok('build: a hand-written alt is left alone', home().includes('alt="Hand written"') && !/alt="Luke"/.test(home()));
  ok('build: it says what it did', /Picture alt text: 2 in the list, 2 picture\(s\) set/.test(log), log);
  const snap = home() + sub();
  build();
  ok('build: a second build changes nothing', home() + sub() === snap);
  fs.writeFileSync(listFile, JSON.stringify({ alts: [] }));
  build();
  ok('build: an emptied list takes the text off again', !/Annie, SEO lead/.test(home() + sub()) && !/data-rg-alt/.test(home() + sub()) && home().includes('alt="Hand written"'), home() + sub());
  fs.rmSync(dir, { recursive: true, force: true });

  console.log((fail ? 'FAILED ' : '') + pass + '/' + (pass + fail) + ' passed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.log('CRASH', e && e.stack || e); process.exit(1); });
