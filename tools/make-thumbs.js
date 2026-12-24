/* Small preview copies of the uploaded pictures, for the admin panel's lists (Blog posts, Pictures,
   the picture picker). They load far faster than the full pictures.

   node tools/make-thumbs.js            make previews that are missing
   node tools/make-thumbs.js --all      make them all again
   node tools/make-thumbs.js --cards    the 720px copies the website's blog cards use (assets/images/cards/)

   Needs Google Chrome (it does the resizing) and a local server that serves this folder,
   for example netlify dev on http://localhost:8888 (set THUMB_BASE to use another one).
   Previews go to assets/images/admin-thumbs/, one per picture, same file name. */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const CARDS = process.argv.includes('--cards');
const UP = path.join(ROOT, 'assets', 'images', 'uploads'), OUT = path.join(ROOT, 'assets', 'images', CARDS ? 'cards' : 'admin-thumbs');
const BASE = (process.env.THUMB_BASE || 'http://localhost:8888').replace(/\/$/, '');
const WIDTH = CARDS ? 720 : 360, QUALITY = CARDS ? 0.74 : 0.72, BATCH = 40;
const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
if (!CHROME) { console.error('Google Chrome was not found. Set CHROME to its path.'); process.exit(1); }

fs.mkdirSync(OUT, { recursive: true });
const all = fs.readdirSync(UP).filter(f => /\.(webp|jpe?g|png|avif|gif)$/i.test(f));
const todo = process.argv.includes('--all') ? all : all.filter(f => !fs.existsSync(path.join(OUT, f.replace(/\.[a-z]+$/i, '.webp'))));
// previews of pictures that no longer exist
const keep = new Set(all.map(f => f.replace(/\.[a-z]+$/i, '.webp')));
fs.readdirSync(OUT).forEach(f => { if (!keep.has(f)) fs.unlinkSync(path.join(OUT, f)); });
if (!todo.length) { console.log('Previews: all ' + all.length + ' are up to date.'); process.exit(0); }

const page = path.join(ROOT, '_thumbs-tmp.html');
let made = 0, failed = [];
try {
  for (let i = 0; i < todo.length; i += BATCH) {
    const names = todo.slice(i, i + BATCH);
    fs.writeFileSync(page, `<!doctype html><pre id="o">wait</pre><script>
const names = ${JSON.stringify(names)}, out = {};
Promise.all(names.map(n => new Promise(res => { const im = new Image(); im.onload = () => { const w = Math.min(${WIDTH}, im.naturalWidth), h = Math.round(im.naturalHeight * w / im.naturalWidth);
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h);
  out[n] = c.toDataURL('image/webp', ${QUALITY}); res(); }; im.onerror = () => res(); im.src = 'assets/images/uploads/' + encodeURIComponent(n); })))
.then(() => { document.getElementById('o').textContent = JSON.stringify(out); });
</script>`);
    const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'rg-thumbs-'));
    const dom = execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--user-data-dir=' + prof, '--virtual-time-budget=30000', '--dump-dom', BASE + '/_thumbs-tmp.html'], { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
    const m = /<pre id="o">([\s\S]*?)<\/pre>/.exec(dom);
    const got = m && m[1] !== 'wait' ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')) : {};
    names.forEach(n => {
      const d = got[n];
      if (!d || !/^data:image\/webp;base64,/.test(d)) { failed.push(n); return; }
      fs.writeFileSync(path.join(OUT, n.replace(/\.[a-z]+$/i, '.webp')), Buffer.from(d.split(',')[1], 'base64')); made++;
    });
    process.stdout.write(`\rPreviews: ${made} made`);
  }
} finally { if (fs.existsSync(page)) fs.unlinkSync(page); }
console.log(`\nPreviews: ${made} made${failed.length ? ', ' + failed.length + ' failed: ' + failed.slice(0, 5).join(', ') : ''}.`);
