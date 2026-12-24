'use strict';
/* Alt text for pictures that are files of the website itself (assets/images/team/..., assets/images/our-work/...), not pictures
   uploaded to the media library. The list lives in content/settings/image-alts.json as { alts: [{ src, alt }] } and is written
   into the HTML of every page by tools/build.js, so Google and screen readers read it in the page source.

   The build edits the page files in place, so every change has to be repeatable and reversible:
   - an <img> with no alt text (missing or empty) gets the saved text and the marker data-rg-alt="1";
   - an <img> that already has the marker follows the list: a new text replaces the old one, and a picture removed from the
     list goes back to alt="" without the marker;
   - an <img> that has alt text of its own, written by hand, is never touched. */

/* The picture's address as it is kept in the list: "assets/..." with no domain, no leading ../ or / and no ?query.
   Anything that does not point into the assets folder gives '' (and is ignored). */
const altSrc = s => {
  let v = String(s == null ? '' : s).trim().split(/[?#]/)[0];
  v = v.replace(/^https?:\/\/[^/]+/i, '').replace(/^(?:\.{1,2}\/)+/, '').replace(/^\/+/, '');
  try { v = decodeURIComponent(v); } catch (e) { /* keep it as written */ }
  return /^assets\/[A-Za-z0-9._~\/ +%()\-]+$/.test(v) && !/\.\./.test(v) ? v : '';
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// an attribute starts after whitespace: a plain \b would also match inside data-rg-alt= or data-src=
const ALT = /(?<=\s)alt\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const SRC = /(?<=\s)src\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
const MARK = /\sdata-rg-alt(?:\s*=\s*(?:"[^"]*"|'[^']*'))?/i;

const setAlt = (tag, alt) => {
  const v = 'alt="' + esc(alt) + '"';
  return ALT.test(tag) ? tag.replace(ALT, () => v) : tag.replace(/<img\b/i, m => m + ' ' + v);
};

/* map: Map(altSrc -> alt text). Returns { html, set, reverted }: how many pictures were given or changed their text, and how
   many went back to empty. Running it again on its own output changes nothing. */
function apply(html, map) {
  let set = 0, reverted = 0;
  const out = String(html).replace(/<img\b[^>]*>/gi, tag => {
    const s = SRC.exec(tag), key = s ? altSrc(s[1] != null ? s[1] : s[2]) : '';
    const want = key && map.get(key), mine = MARK.test(tag);
    if (mine) {
      if (want) { const t = setAlt(tag, want); if (t !== tag) set++; return t; }
      reverted++;
      return setAlt(tag.replace(MARK, ''), '');
    }
    const a = ALT.exec(tag), has = a && String(a[1] != null ? a[1] : a[2]).trim() !== '';
    if (!want || has) return tag;
    set++;
    return setAlt(tag, want).replace(/<img\b/i, m => m + ' data-rg-alt="1"');
  });
  return { html: out, set, reverted };
}

module.exports = { altSrc, apply };
