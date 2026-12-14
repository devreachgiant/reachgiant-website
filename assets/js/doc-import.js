/* ===== Documents into articles (admin panel) =====
   Turns a Word file (.docx) or text pasted from Google Docs / Word / a web page into the
   article format the site uses (Markdown): headings, paragraphs, bold, italic, links,
   bullet and numbered lists, quotes, tables and pictures.
   RGDoc.fromHtml(html, upload)   -> { md, title }   (pasted content)
   RGDoc.fromDocx(arrayBuffer, upload) -> { md, title }   (a .docx file)
   upload(file) must upload a picture and return its address (assets/images/uploads/...). */
(function (root) {
const LIVE = 'https://www.reachgiant.com';
const clean = s => String(s || '').replace(/ /g, ' ').replace(/[​‌‍﻿]/g, '');
const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* links: unwrap Google's redirect, make links to our own site relative to the blog when they point at an article */
function fixLink(u) {
  u = String(u || '').trim();
  const g = /^https?:\/\/www\.google\.com\/url\?(?:.*&)?q=([^&]+)/.exec(u);
  if (g) u = decodeURIComponent(g[1]);
  const own = new RegExp('^' + LIVE.replace(/\./g, '\\.') + '/blog-post/([a-z0-9-]+)/?$').exec(u);
  return own ? own[1] : u;
}

/* wrap the core of a piece of text, keeping its outer spaces outside the marks */
function mark(s, a) {
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
  return m[2] ? m[1] + a + m[2] + a + m[3] : s;
}
/* tidy what came out: no empty marks, no doubled marks, blank line between blocks */
function tidy(md) {
  return md
    .replace(/_\*\*([ \t]*)\*\*_/g, '$1').replace(/\*\*[ \t]*\*\*/g, '').replace(/(^|[^*])\*([ \t]+)\*(?!\*)/g, '$1$2')
    .replace(/([^ \t])[ \t]\n/g, '$1\n').replace(/[ \t]{3,}\n/g, '  \n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/* ---------------- pasted HTML (Google Docs, Word, web pages) ---------------- */
async function fromHtml(html, upload) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('script,style,meta,link,title,noscript,o\\:p').forEach(n => n.remove());
  let title = '';
  const imgs = [];

  const isBold = (el, st) => /^(B|STRONG)$/.test(el.tagName) ? !/font-weight\s*:\s*(normal|[1-5]00)/.test(st) : /font-weight\s*:\s*(bold|[6-9]00)/.test(st);
  const isItal = (el, st) => /^(I|EM)$/.test(el.tagName) || /font-style\s*:\s*italic/.test(st);

  function inline(node, ctx = {}) {
    let out = '';
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) { out += clean(n.textContent).replace(/\s+/g, ' '); return; }
      if (n.nodeType !== 1) return;
      const st = (n.getAttribute('style') || '').toLowerCase();
      if (/mso-list\s*:\s*ignore/.test(st)) return; // Word's own bullet text
      if (n.tagName === 'BR') { out += '  \n'; return; }
      if (n.tagName === 'IMG') { const k = imgs.length; imgs.push({ src: n.getAttribute('src'), alt: n.getAttribute('alt') || '' }); out += `\u0001${k}\u0001`; return; }
      let s;
      if (n.tagName === 'A' && n.getAttribute('href') && !/^#/.test(n.getAttribute('href'))) {
        const t = inline(n, ctx);
        s = t.trim() ? mark(t, '').replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, b, c) => `${a}[${b}](${fixLink(n.getAttribute('href'))})${c}`) : t;
      } else s = inline(n, { bold: ctx.bold || isBold(n, st), ital: ctx.ital || isItal(n, st) });
      if (n.tagName !== 'A') {
        if (isBold(n, st) && !ctx.bold) s = mark(s, '**');
        if (isItal(n, st) && !ctx.ital) s = mark(s, ctx.bold ? '_' : '*');
      }
      out += s;
    });
    return out;
  }

  const blocks = [];
  const listOf = el => /^(UL|OL)$/.test(el.tagName);
  function list(el, depth) {
    let n = 1;
    el.childNodes.forEach(li => {
      if (li.nodeType !== 1) return;
      if (listOf(li)) { list(li, depth + 1); return; }
      const sub = [...li.children].filter(listOf);
      sub.forEach(s => s.remove());
      const txt = inline(li).trim();
      if (txt) blocks.push({ t: 'li', ordered: el.tagName === 'OL', n: n++, s: txt });
      sub.forEach(s => list(s, depth + 1));
    });
  }
  function table(el) {
    const rows = [...el.querySelectorAll('tr')];
    if (!rows.length) return;
    const txt = c => escHtml(clean(c.textContent).replace(/\s+/g, ' ').trim());
    const cell = c => { const l = c.querySelector('ul,ol'); if (!l) return txt(c); const g = l.tagName.toLowerCase(); return `<${g}>` + [...l.querySelectorAll('li')].map(li => '<li>' + txt(li) + '</li>').join('') + `</${g}>`; };
    const head = rows[0], body = rows.slice(1);
    const h = '<thead><tr>' + [...head.children].map(c => '<th>' + cell(c) + '</th>').join('') + '</tr></thead>';
    const b = '<tbody>' + body.map(r => '<tr>' + [...r.children].map(c => '<td>' + cell(c) + '</td>').join('') + '</tr>').join('') + '</tbody>';
    blocks.push({ t: 'raw', s: '<div class="ba-table"><table>' + h + b + '</table></div>' });
  }
  function walk(el) {
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) { const t = clean(n.textContent).trim(); if (t) blocks.push({ t: 'p', s: t }); return; }
      if (n.nodeType !== 1) return;
      const tag = n.tagName, cls = n.className || '', st = (n.getAttribute('style') || '').toLowerCase();
      if (/^H[1-6]$/.test(tag)) {
        const t = inline(n).replace(/\*+/g, '').trim(); if (!t) return;
        if (tag === 'H1' && !title && !blocks.length) { title = t; return; }
        blocks.push({ t: 'p', s: (tag === 'H1' || tag === 'H2' ? '## ' : tag === 'H3' ? '### ' : '#### ') + t }); return;
      }
      if (/(^|\s|Mso)title\b/i.test(cls) && !title && !blocks.length) { title = clean(n.textContent).trim(); return; }
      if (listOf(n)) { list(n, 0); return; }
      if (tag === 'TABLE') { table(n); return; }
      if (tag === 'HR') { blocks.push({ t: 'p', s: '---' }); return; }
      if (tag === 'BLOCKQUOTE') { const t = inline(n).trim(); if (t) blocks.push({ t: 'p', s: t.split('\n').map(x => '> ' + x).join('\n') }); return; }
      if (tag === 'PRE') { blocks.push({ t: 'p', s: '```\n' + clean(n.textContent).replace(/\n$/, '') + '\n```' }); return; }
      if (/MsoListParagraph/.test(cls) || /mso-list\s*:\s*l\d/.test(st)) { // Word list item
        const ign = n.querySelector('[style*="mso-list"]');
        const ordered = ign && /^\s*\(?[0-9a-z]+[.)]/i.test(clean(ign.textContent));
        const t = inline(n).trim(); if (t) blocks.push({ t: 'li', ordered, n: 1, s: t }); return;
      }
      if (/^(P|DIV|SECTION|ARTICLE|MAIN|BODY|SPAN|B|FONT)$/.test(tag) && [...n.children].some(c => /^(P|DIV|H[1-6]|UL|OL|TABLE|BLOCKQUOTE|PRE|HR)$/.test(c.tagName))) { walk(n); return; }
      const t = inline(n).trim();
      if (t) blocks.push({ t: 'p', s: t });
    });
  }
  walk(doc.body);

  // pictures: data: pictures (and Word's pasted files) are uploaded; web addresses are kept
  const paths = await Promise.all(imgs.map(async im => {
    const src = im.src || '';
    if (/^data:image\//.test(src) && upload) {
      try {
        const blob = await (await fetch(src)).blob();
        return await upload(new File([blob], 'pasted-picture.' + (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg'), { type: blob.type }));
      } catch (e) { return ''; }
    }
    return /^(https?:\/\/|assets\/)/.test(src) ? src : '';
  }));
  return { title, md: join(blocks, paths, imgs) };
}

/* blocks -> Markdown text; a picture on its own line becomes its own block */
function join(blocks, paths, imgs) {
  const out = [];
  let prevLi = false, num = 0, prevOl = null;
  blocks.forEach(b => {
    let s = b.s.replace(/\u0001(\d+)\u0001/g, (_, k) => paths[k] ? `\n\n![${(imgs[k].alt || '').replace(/[\[\]]/g, '')}](${paths[k]})\n\n` : '');
    if (b.t === 'li') {
      if (prevLi && prevOl !== !!b.ordered) { out.push(''); prevLi = false; }
      num = prevLi ? num + 1 : 1; prevOl = !!b.ordered;
      out.push((prevLi ? '' : '\n') + (b.ordered ? num + '. ' : '- ') + s.replace(/\s*\n\s*/g, ' ').trim());
      prevLi = true; return;
    }
    out.push((prevLi ? '\n' : '') + '\n' + s.trim() + '\n');
    prevLi = false;
  });
  return tidy(out.join('\n'));
}

/* ---------------- .docx (a zip of XML files) ---------------- */
async function unzip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), files = {};
  let e = u8.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('That file is not a Word document (.docx).');
  let p = v.getUint32(e + 16, true);
  const n = v.getUint16(e + 10, true);
  for (let i = 0; i < n; i++) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true);
    const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true), off = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl));
    const start = off + 30 + v.getUint16(off + 26, true) + v.getUint16(off + 28, true);
    files[name] = { method, data: u8.subarray(start, start + size) };
    p += 46 + nl + xl + cl;
  }
  return async name => {
    const f = files[name]; if (!f) return null;
    if (f.method === 0) return f.data;
    const ds = new DecompressionStream('deflate-raw');
    return new Uint8Array(await new Response(new Blob([f.data]).stream().pipeThrough(ds)).arrayBuffer());
  };
}

async function fromDocx(buf, upload) {
  const get = await unzip(buf);
  const text = async n => { const b = await get(n); return b ? new TextDecoder().decode(b) : ''; };
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const docXml = await text('word/document.xml');
  if (!docXml) throw new Error('That file is not a Word document (.docx).');
  const doc = xml(docXml);
  const kids = (el, name) => [...el.childNodes].filter(c => c.nodeType === 1 && c.localName === name);
  const kid = (el, name) => kids(el, name)[0] || null;
  const att = (el, name) => el && (el.getAttributeNS(W, name) || el.getAttribute('w:' + name));

  // links and pictures are referred to by id
  const rels = {};
  [...xml(await text('word/_rels/document.xml.rels')).getElementsByTagName('Relationship')].forEach(r => { rels[r.getAttribute('Id')] = r.getAttribute('Target'); });
  // style ids -> names ("Heading1" -> "heading 1"), list ids -> bullet or numbered
  const styleName = {};
  const sx = await text('word/styles.xml');
  if (sx) [...xml(sx).getElementsByTagNameNS(W, 'style')].forEach(s => { const nm = kid(s, 'name'); styleName[att(s, 'styleId')] = String(att(nm, 'val') || '').toLowerCase(); });
  const numFmt = {};
  const nx = await text('word/numbering.xml');
  if (nx) {
    const nd = xml(nx), abs = {};
    [...nd.getElementsByTagNameNS(W, 'abstractNum')].forEach(a => { const lvl = kid(a, 'lvl'); abs[att(a, 'abstractNumId')] = lvl ? att(kid(lvl, 'numFmt'), 'val') : 'bullet'; });
    [...nd.getElementsByTagNameNS(W, 'num')].forEach(n => { numFmt[att(n, 'numId')] = abs[att(kid(n, 'abstractNumId'), 'val')] || 'bullet'; });
  }

  const imgs = [], paths = [];
  let title = '';
  const on = el => el && !/^(0|false|none)$/.test(att(el, 'val') || '');
  function runs(p) {
    let out = '';
    const visit = (el, link) => {
      [...el.childNodes].forEach(c => {
        if (c.nodeType !== 1) return;
        if (c.localName === 'hyperlink') {
          const id = c.getAttributeNS(R, 'id') || c.getAttribute('r:id');
          const inner = (() => { const save = out; out = ''; visit(c, true); const t = out; out = save; return t; })();
          const href = id && rels[id] ? fixLink(rels[id]) : '';
          out += href && inner.trim() ? inner.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, a, b, d) => `${a}[${b}](${href})${d}`) : inner;
          return;
        }
        if (c.localName === 'r') {
          const pr = kid(c, 'rPr');
          let t = '';
          [...c.childNodes].forEach(x => {
            if (x.nodeType !== 1) return;
            if (x.localName === 't') t += x.textContent;
            else if (x.localName === 'tab') t += ' ';
            else if (x.localName === 'br') t += '  \n';
            else if (x.localName === 'drawing' || x.localName === 'pict') {
              const blip = x.getElementsByTagNameNS('*', 'blip')[0];
              const id = blip && (blip.getAttributeNS(R, 'embed') || blip.getAttribute('r:embed'));
              const pr2 = x.getElementsByTagNameNS('*', 'docPr')[0];
              if (id && rels[id]) { imgs.push({ target: rels[id], alt: pr2 ? (pr2.getAttribute('descr') || '') : '' }); t += `\u0001${imgs.length - 1}\u0001`; }
            }
          });
          if (pr && t.trim()) {
            if (on(kid(pr, 'b'))) t = mark(t, '**');
            if (on(kid(pr, 'i'))) t = mark(t, '*');
          }
          out += clean(t);
          return;
        }
        if (/^(ins|smartTag|sdt|sdtContent|fldSimple)$/.test(c.localName)) visit(c, link);
      });
    };
    visit(p, false);
    return out.replace(/\*\*\*\*/g, '').replace(/[ ]{3,}/g, ' ');
  }

  const blocks = [];
  const body = doc.getElementsByTagNameNS(W, 'body')[0];
  const para = p => {
    const pr = kid(p, 'pPr');
    const sid = att(kid(pr || p, 'pStyle'), 'val') || '';
    const name = styleName[sid] || sid.toLowerCase();
    const t = runs(p).trim();
    if (!t) return;
    const lvl = /heading\s*(\d)|^heading(\d)$/.exec(name);
    if (name === 'title' || name === 'title char') { if (!title) title = t.replace(/\*+/g, ''); else blocks.push({ t: 'p', s: '## ' + t.replace(/\*+/g, '') }); return; }
    if (name === 'subtitle') { blocks.push({ t: 'p', s: '*' + t.replace(/\*+/g, '') + '*' }); return; }
    if (lvl) { const n = +(lvl[1] || lvl[2]); blocks.push({ t: 'p', s: (n <= 2 ? '## ' : '### ') + t.replace(/\*+/g, '') }); return; }
    if (/quote/.test(name)) { blocks.push({ t: 'p', s: '> ' + t }); return; }
    const np = pr && kid(pr, 'numPr');
    if (np || /list/.test(name)) {
      const id = np && att(kid(np, 'numId'), 'val');
      blocks.push({ t: 'li', ordered: id && numFmt[id] && numFmt[id] !== 'bullet', s: t }); return;
    }
    blocks.push({ t: 'p', s: t });
  };
  [...body.childNodes].forEach(el => {
    if (el.nodeType !== 1) return;
    if (el.localName === 'p') para(el);
    else if (el.localName === 'tbl') {
      const rows = kids(el, 'tr').map(tr => kids(tr, 'tc').map(tc => escHtml(kids(tc, 'p').map(p => runs(p).replace(/\*+/g, '').trim()).filter(Boolean).join(' '))));
      if (!rows.length) return;
      blocks.push({ t: 'raw', s: '<div class="ba-table"><table><thead><tr>' + rows[0].map(c => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' +
        rows.slice(1).map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' });
    } else if (el.localName === 'sdt') { const c = kid(el, 'sdtContent'); if (c) kids(c, 'p').forEach(para); }
  });

  // pictures inside the document are uploaded to the Pictures screen
  for (let k = 0; k < imgs.length; k++) {
    const target = imgs[k].target.replace(/^\/?word\//, '').replace(/^\//, '');
    const bytes = await get('word/' + target);
    paths[k] = '';
    if (!bytes || !upload) continue;
    const ext = (target.split('.').pop() || 'png').toLowerCase();
    const type = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' }[ext];
    if (!type) continue;
    try { paths[k] = await upload(new File([bytes], 'doc-picture-' + (k + 1) + '.' + ext, { type })); } catch (e) { paths[k] = ''; }
  }
  return { title, md: join(blocks, paths, imgs) };
}

/* plain text or a Markdown file is used as it is */
const fromText = s => ({ title: '', md: tidy(clean(s).replace(/\r\n?/g, '\n')) });

root.RGDoc = { fromHtml, fromDocx, fromText };
})(window);
