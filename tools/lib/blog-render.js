/* ===== Blog article page: the one place that turns a post into HTML =====
   Used by tools/build.js (static pages made on deploy) and by netlify/functions/live.mjs
   (a post saved in the admin is shown straight away, with no deploy). Plain CommonJS. */
const { markdown } = require('../../assets/js/markdown.js');
const LIVE = 'https://www.reachgiant.com';
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* ---------- dates ---------- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const nice = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || ''); return m ? MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1] : ''; };
const day = d => (/^\d{4}-\d{2}-\d{2}/.exec(d || '') || [''])[0];

const TEAM = [
  { re: /^luke\b/i, img: 'luke.jpg', role: 'Founder & CEO' },
  { re: /^annie\b/i, img: 'annie.jpg', role: 'Sales' },
  { re: /^matthew\b/i, img: 'matthew.jpg', role: 'Client Relations' },
];
const upName = u => (/uploads\/([^"?#]+)$/.exec(String(u || '')) || [])[1] || '';

/* ---------- topics (same rules as assets/js/blog.js) ---------- */
const TOPICS = [
  ['ai', 'AI', /\b(ai|chatgpt|llms?|gpt|gemini|perplexity|generative|aeo|geo|answer engine|machine learning|automation)\b/i],
  ['google-ads', 'Google Ads', /google ads|adwords|\bppc\b|pay[- ]per[- ]click|performance max|\bpmax\b|search ads|\bsem\b|youtube ads|quality score|cpc|bidding/i],
  ['meta-ads', 'Meta Ads', /\bmeta\b|facebook|instagram|social ads|tiktok|retarget|lookalike/i],
  ['web', 'Websites', /website|web design|web development|landing page|wordpress|shopify|webflow|squarespace|\bux\b|conversion rate|\bcro\b|page speed|core web vitals|mobile[- ]friendly/i],
  ['seo', 'SEO', /\bseo\b|search engine|google|sitemap|robots|canonical|index|crawl|keyword|backlink|link building|redirect|schema|rank|serp|meta (title|description)|local search|organic/i],
  ['strategy', 'Strategy', /./],
];
const topicOf = p => p.topic && TOPICS.some(t => t[0] === p.topic) ? p.topic : TOPICS.find(t => t[2].test(p.title))[0];
const topicName = k => TOPICS.find(t => t[0] === k)[1];

/* ctx = { posts (all published posts), pageSlugs (Set of slugs with their own page), tpl (template text),
          MM (picture alt text), exists(path) (does this project page exist?), localizeLinks } */
function renderArticle(p, ctx) {
  const { posts, pageSlugs, tpl, MM } = ctx;
  const local = img => img && !/^(https?:)?\/\//.test(img) && !img.startsWith('/');
    const t = topicOf(p);
    const fixImg = u => local(u) ? '../' + u : u;
    // related-post cards use the 720px copy in assets/images/cards (falls back to the full picture)
    const cardImg = u => u.replace(/assets\/images\/uploads\/([^/?#]+)\.(?:png|jpe?g|webp|avif|gif)$/i, 'assets/images/cards/$1.webp');
    let body = markdown(p.body).replace(/(<img src=")(?!(https?:)?\/\/|\/)([^"]+)"/g, '$1../$3"')
      // a link to another article: its page here if it has one, otherwise the article on the live blog
      .replace(/href="([a-z0-9-]+)"/g, (m, s) => pageSlugs.has(s) ? m : `href="${LIVE}/blog-post/${s}"`)
      // a link to a service page on reachgiant.com opens the service page on this site when it exists
      .replace(/href="https:\/\/www\.reachgiant\.com\/services\/([a-z0-9-]+)\/?"/g, (m, s) => ctx.exists('services/' + s) ? `href="../services/${s}"` : m)
      .replace(/href="https:\/\/www\.reachgiant\.com\/services\/?"/g, 'href="../services"')
      // a picture with no alt text in the article takes the one from the Pictures screen
      .replace(/<img src="([^"]+)" alt=""/g, (m, src) => { const d = MM[upName(src)]; return d ? `<img src="${src}" alt="${esc(d.alt)}"${d.title ? ` title="${esc(d.title)}"` : ''} data-rg-alt="1"` : m; });
    const words = String(p.body).split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.round(words / 220));
    const who = TEAM.find(m => m.re.test(p.author || ''));
    const av = who ? `<img src="../assets/images/team/${who.img}" alt="" width="48" height="48">` : '<svg viewBox="522 320 184 156" aria-hidden="true"><use href="#rmark"/></svg>';
    const sub = [who ? esc(who.role) : '', p.date ? `<time datetime="${p.date}">${nice(p.date)}</time>` : ''].filter(Boolean).join('<i aria-hidden="true"></i>');
    const byline = p.author || p.date ? `<div class="ba-by up" style="--d:520ms">${p.author ? `<span class="ba-mav">${av}</span>` : ''}<div>${p.author ? `<b>${esc(p.author)}</b>` : ''}<small>${sub}</small></div></div>` : '';
    const metaTitle = p.seo_title ? p.seo_title : p.title + ' | ReachGiant Blog';
    const desc = p.seo_description || p.excerpt || String(p.body).replace(/[#>*_`\[\]()!-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 155);
    const cover = p.image ? `<figure class="ba-cover"><img src="${esc(fixImg(p.image))}" alt="${esc(p.image_alt || (MM[upName(p.image)] || {}).alt || '')}"${p.image_alt ? '' : ' data-rg-alt="1"'} decoding="async" fetchpriority="high"></figure>`
      : '<div class="ba-cover ba-nocov" aria-hidden="true"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></div>';
    const authorHtml = p.author ? `<aside class="ba-author" aria-label="About the author"><span class="ba-av">${who ? `<img src="../assets/images/team/${who.img}" alt="${esc(p.author)}" loading="lazy">` : '<svg viewBox="522 320 184 156" aria-hidden="true"><use href="#rmark"/></svg>'}</span><div><small>Written by</small><b>${esc(p.author)}</b><p>${who ? esc(who.role) + ' at ReachGiant. ' : 'The ReachGiant team. '}<a href="../blog">More articles</a></p></div></aside>` : '';
    // three more articles: same topic first, then the newest
    const others = posts.filter(o => o !== p);
    const more = others.filter(o => topicOf(o) === t).slice(0, 3);
    others.forEach(o => { if (more.length < 3 && !more.includes(o)) more.push(o); });
    const href = o => o.hasPage ? o.slug : (o.link || LIVE + '/blog-post/' + o.slug);
    const moreHtml = `<section class="band light ba-more" aria-labelledby="ba-more-h">
<div class="wrap">
<div class="head"><h2 class="disp" id="ba-more-h">Keep reading</h2><a class="btn btn-line" href="../blog?topic=${t}">More on ${esc(topicName(t))}</a></div>
<ul class="bl-grid">
${more.map((o, i) => `<li class="bl-card" style="--i:${i}"><a href="${esc(href(o))}"><span class="bl-img">${o.image ? `<img src="${esc(cardImg(fixImg(o.image)))}" data-full="${esc(fixImg(o.image))}" alt="" loading="lazy" decoding="async" onerror="if(this.dataset.full&&this.getAttribute('src')!==this.dataset.full){this.src=this.dataset.full}else if(window.rgMediaFallback){window.rgMediaFallback(this)}">` : '<span class="bl-noimg" aria-hidden="true"><svg viewBox="522 320 184 156"><use href="#rmark"/></svg></span>'}<span class="bl-tag">${esc(topicName(topicOf(o)))}</span></span><span class="bl-body"><b class="bl-title">${esc(o.title)}</b><span class="bl-meta">${[o.date ? nice(o.date) : '', o.author ? 'by ' + esc(o.author) : ''].filter(Boolean).join(' · ')}</span><span class="bl-go">Read the article<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></span></span></a></li>`).join('\n')}
</ul>
</div>
</section>`;
    const html = tpl
      .replace(/\{\{META_TITLE\}\}/g, esc(metaTitle))
      .replace(/\{\{TITLE\}\}/g, esc(p.title))
      .replace(/\{\{DESC\}\}/g, esc(desc))
      .replace(/\{\{OGIMAGE\}\}/g, esc(p.image ? fixImg(p.image) : '../assets/images/thumb.jpg'))
      .replace(/\{\{SLUG\}\}/g, p.slug)
      .replace(/\{\{TOPIC\}\}/g, t)
      .replace(/\{\{TOPICNAME\}\}/g, esc(topicName(t)))
      .replace('{{EXCERPT}}', p.excerpt ? `<p class="lead ba-lead up" style="--d:300ms">${esc(p.excerpt)}</p>` : '')
      .replace('{{BYLINE}}', byline)
      .replace(/\{\{MINS\}\}/g, mins)
      .replace('{{COVER}}', cover)
      .replace('{{AUTHOR}}', authorHtml)
      .replace('{{MORE}}', moreHtml)
      .replace('{{BODY}}', () => body);
  return ctx.localizeLinks(html, 1).html;
}


/* posts (each with .slug) -> the posts that are shown, in the order of the blog list.
   Original posts keep their "order"; new ones (no "order") go by date, newest first, ahead of them. */
function orderPosts(raw) {
  const now = Date.now();
  // a scheduled post (publish_at in the future) stays off the website until that time
  const posts = raw.filter(p => p && p.title && p.published !== false && !(p.publish_at && Date.parse(p.publish_at) > now));
  posts.forEach(p => { p.date = day(p.date); p.hasPage = !!String(p.body || '').trim(); });
  const fresh = posts.filter(p => !p.order).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const old = posts.filter(p => p.order).sort((a, b) => a.order - b.order);
  return fresh.concat(old);
}
/* one line of window.BLOG_POSTS */
function listEntry(p) {
  const o = { title: p.title, slug: p.slug, date: p.date || '', author: p.author || '', image: p.image || '' };
  if (p.excerpt) o.excerpt = p.excerpt;
  if (p.topic) o.topic = p.topic;
  o.url = p.hasPage ? 'blog-post/' + p.slug : (p.link || LIVE + '/blog-post/' + p.slug);
  return o;
}

module.exports = { orderPosts, listEntry, renderArticle, topicOf, topicName, esc, nice, day, TEAM, TOPICS, upName, LIVE };
