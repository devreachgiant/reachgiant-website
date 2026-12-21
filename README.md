# ReachGiant website

The ReachGiant website (Home, About and Our Work pages) as a plain HTML/CSS/JS site. There's no build step and nothing to install.

## Run it locally

**With XAMPP (recommended)**
1. Open the XAMPP Control Panel and start **Apache**.
2. Visit **http://localhost/new-reachgiant/** (Home), **…/about** (About), **…/work** (Our Work), **…/review** (Client reviews), **…/services** (Services) or **…/contact** (Contact). Addresses have no `.html`: the other pages are `…/book-meeting`, `…/industries`, `…/locations`, `…/luke-coaching`, `…/matthew`, `…/privacy-policy` and `…/terms-and-conditions`. An old `….html` address is sent to the clean one.
   (`htdocs\new-reachgiant` is a link to this folder, so the address has no space. The old address with `%20` still works.)

**Without XAMPP**
Double-click `index.html`. Everything works, including the 3D logo, and the menu links still open the right pages (the script adds `.html` back when there is no server).

The Inter fonts load from Google Fonts, so you need an internet connection to see them. Offline, the page uses system fonts. To change the font on every page, see **Changing the font** below.

## Admin panel (/rg-admin): blog, pages, menu and footer

Log in at **/rg-admin** with an email and password. On your computer: run `netlify dev` in the site folder and open `http://localhost:8888/rg-admin` (the XAMPP address can't run the login).

| Screen | What you can do |
|---|---|
| **Dashboard** | counts, saved changes waiting, quick links, recent edits |
| **Blog posts** | search and filter; write or edit a post (Markdown editor with toolbar and live preview), picture upload by drag and drop, date, author, topic, hide/show, delete. A post with article text gets its own page at `/blog-post/<its-address>` (the same address as on the old site); a post without text links to "Article elsewhere". |
| **Pages** | all 222 pages (main, industry, location). Each opens with a live preview: click any text in it to edit it, change the browser title and Google description (with a Google preview). |
| **Menu & footer** | header menu, red header button, footer details, social links, link columns; add, remove and reorder |
| **Pictures** | uploaded pictures: upload, copy address, delete |
| **Accounts** | who can log in: add, new password, block |

**Save** stores a change in the database. **Publish** (top right, with the number of waiting changes) puts saved changes on the website:

- on your computer it runs `node tools/build.js` straight away;
- on Netlify it does **not** start a build, so it costs no Netlify build credits: the published change is stored in the database and `netlify/functions/live.mjs` serves it (menu and footer, blog list and articles, page text, redirects, pictures), showing on the website within about a minute (short CDN cache). Only a `git push` starts a Netlify build.

### How it works

- Content is kept in a SQL database: on your computer a SQLite file (`.data/admin.sqlite`, not committed), on Netlify **Netlify Database** (Postgres, through the `@netlify/database` package in `package.json`). Netlify creates the database on deploy and runs `netlify/database/migrations/*.sql` (the tables) before publishing. If the database is empty, the panel imports the `content/` folder the first time it opens. The app on Netlify can read and write rows but not create tables, so new tables or columns go in a new migration file. `tools/copy-to-netlify.mjs` copies everything from your computer to a Postgres database, but it needs a connection string that may write (the one the Netlify CLI shows is read-only).
- `netlify/functions/admin-auth.mjs`: login, logout (cookie for 12 hours; after 8 wrong passwords in 15 minutes it makes you wait).
- `netlify/functions/admin-api.mjs`: everything the panel reads and saves (`/api/cms/...`), pictures, publishing, accounts. Only for logged-in accounts.
- The panel itself (opens at `/rg-admin`): `rg-admin/index.html`, `assets/js/admin-app.js`, `assets/css/admin.css`. Login page: `rg-admin/login.html`, `assets/js/admin-login.js`.
- `tools/build.js` first copies the database into `content/` (and uploaded pictures into `assets/images/uploads/`), then builds:

| Saved in | Becomes |
|---|---|
| `content/blog/<address>.json` | `assets/data/blog-posts.js` (the Blog page list) and `blog-post/<address>.html` (opens at /blog-post/<address>, as on the old site) (template: `tools/templates/blog-post.html`) |
| `content/pages/<page>.json` | the `<title>`, description and text changes of that page |
| `content/settings/site.json` | the `SITE` lists in `assets/js/site-layout.js` |

So don't edit `assets/data/blog-posts.js`, `blog-post/*.html` or the `SITE` lists by hand: the next build overwrites them. On your computer the build changes page files in place and remembers what it changed in `.data/applied.json`, so a text change removed in the panel is put back to the original wording.

### Settings

On your computer in `.env` (copy `.env.example`); on Netlify under Project configuration → Environment variables:

| Name | What |
|---|---|
| `ADMIN_SESSION_SECRET` | any random text, 32+ characters; signs the login cookie |
| `RG_REBUILD_ON_PUBLISH` + `NETLIFY_BUILD_HOOK` | optional, leave both out to keep Publish free of builds. Only if you set `RG_REBUILD_ON_PUBLISH=1` **and** a build hook address, Publish also starts a full Netlify deploy |
| `NETLIFY_DB_URL` | set by Netlify itself for Netlify Database; leave it out on your computer |
| `DATABASE_URL` | optional: a Postgres address that the code uses instead (only for tools such as `tools/copy-to-netlify.mjs`) |

Accounts from the command line: `node tools/admin-user.mjs add name@reachgiant.com "Name"` (asks for a password), and `password`, `disable`, `enable`, `list`. Add `--sql` to print the SQL for Netlify Database instead of changing the local database. Accounts can also be managed in the panel under **Accounts**.

## MCP: let an AI app work on the website

The admin panel has an **MCP** screen (admins only). The website answers MCP requests at `/mcp`, so an AI app such as Claude Code or Claude Desktop can read and edit blog posts, pages, the menu and footer, redirects, pictures and form messages, with the same rules, roles and publishing as the admin panel (and no Netlify build credits on Publish).

1. Open **MCP** in the admin panel and create a token. It is shown once; only a hash is stored (table `mcp_tokens`).
2. Paste it into the app. The screen shows ready-made commands, for example `claude mcp add --transport http reachgiant https://your-domain/mcp --header "Authorization: Bearer <token>"`.
3. A token acts as the admin who made it. Choose its access when you create it: **Full access** (everything in the admin panel, including accounts and passwords, email settings and other tokens) or **Content only** (no accounts, passwords, email settings or tokens). Revoke a token on the same screen.

The MCP address is taken from the domain the request came on, so it follows a domain change by itself (set `MCP_PUBLIC_URL` only if a proxy hides the real domain). Apps already connected keep the old address in their own settings and need it changed once; tokens stay valid.

Files: `netlify/functions/mcp.mjs` (protocol), `netlify/lib/mcp-tools.mjs` (the tools; they call the admin API, nothing else), `netlify/lib/tokens.mjs`. On Netlify the new table comes from `netlify/database/migrations/20261221120000_mcp_tokens.sql`.

## Folder structure

```
New Reachgiant/
├── index.html                 Home page: markup and section layout
├── about-us.html                 About page: mission, story timeline, team, values
├── our-work.html              Our Work page (/our-work): hero with the "Giant at the center" orbit, featured result, projects, AI section, process timeline
├── review.html                Client reviews page: hero bento grid, video stories player, two-row review slider, mission
├── services.html              Services page: core-services hero card, 3 stacked service panels, searchable list of every service, how-it-works timeline
├── locations.html             Areas we serve: animated California map, search and filter for every city, the city cards
├── industries.html            Industries we serve: a search card that types an industry in the hero, then a heading ("Industry", as on the live site) and a flat grid of industry cards in the live site's order. Each card has a summary, a line from the live page, its three service pages as rows, and a Learn more button that opens the full text and a "Where AI fits" note
├── industries/                One page per industry and service (97 pages, e.g. `industries/meta-ads-for-clinics.html`, address `/industries/meta-ads-for-clinics` as on the live site). All use `assets/css/industry.css` and `assets/js/industry.js`
    > **Not on the staging site.** `netlify.toml` answers every `/industries` address with the 404 page, and the footer's Industry link goes to reachgiant.com/industry. The files stay here and still open locally.
├── locations/                One page per city and city service (109 pages, e.g. `locations/san-diego.html`, address `/locations/san-diego`). They use the shared header and footer from `assets/js/site-layout.js` and the booking popup; their styles are in `assets/css/location.css`
├── services/                 One page per service (58 pages, e.g. `services/seo.html`, address `/services/seo`). `/services` itself is the main Services page (`services.html`). They use the shared header and footer from `assets/js/site-layout.js`.
├── contact.html               Contact page: message form, booking calendar, FAQ
├── pricing.html               Pricing page: plan builder for Growth Marketing, Outbound Sales, Websites & Branding and AI Systems (prices are set at the top of `assets/js/pricing.js`). It has the shared header but no shared footer
├── 404.html                   Page shown for any address that does not exist: animated "4 0 4", a short message and two buttons
├── book-meeting.html          Book a meeting page: self-playing booking scene, the team, the 45-minute plan, calendar, FAQ
├── privacy-policy.html        Privacy policy (live wording), with a contents list that follows your scroll
├── terms-and-conditions.html  Terms and conditions (live wording), same layout as the privacy policy
├── luke-coaching.html         Book a 1-on-1 coaching session with Luke (Calendly built in)
├── matthew.html               Book a client Zoom call with Matthew (Calendly built in)
├── .htaccess                  Apache settings (default page, no folder listing, clean addresses without .html)
├── netlify.toml               Netlify settings for the staging site (no build, noindex header, clean-address redirects)
├── README.md                  This file
└── assets/
    ├── css/
    │   ├── typography.css     The website's fonts, set once for every page (see Changing the font)
    │   ├── style.css          Shared styles for every page: colours, type sizes, sections, animations
    │   ├── page-motion.css    The scroll line, word-by-word headings and glows, shared by every page
    │   ├── about.css          Extra styles used only on the About page
    │   ├── work.css           Extra styles used only on the Our Work page
    │   ├── reviews.css        Extra styles used only on the Client reviews page
    │   ├── services.css       Extra styles used only on the Services page
    │   ├── locations.css      Extra styles used only on the Areas we serve page
    │   ├── industries.css     Extra styles used only on the Industries page
    │   ├── industry.css       The one stylesheet for every page in `industries/` (all rules start with `.ip`). The hero picture is a light mock-up by service (Meta Ads: a social ad, SEO: a search with an AI answer, Web Design: a site building itself); each page sets its industry name, icon, search and button text in its HTML, and `v1` to `v4` on `.ip-scene` picks the background pattern and layout
    │   ├── location.css       The one stylesheet for every page in `locations/` (header and footer come from `style.css`)
    │   ├── service.css        The one stylesheet for every page in `services/` (header and footer come from `style.css`)
    │   ├── contact.css        Extra styles used only on the Contact page
    │   ├── pricing.css        Extra styles used only on the Pricing page
    │   ├── not-found.css      Extra styles used only on the 404 page
    │   ├── legal.css          Styles shared by the Privacy policy and Terms pages
    │   ├── book.css           Extra styles used only on the Book a meeting page
    │   └── person.css         Styles shared by the Luke and Matthew booking pages
    ├── js/
    │   ├── site-layout.js     THE HEADER MENU AND FOOTER for every page (see Header and footer below)
    │   ├── hero-headline.js   Splits the hero headline into letters for the rise-in animation (all pages)
    │   ├── page-content.js    Home only: the TEXT for cards, services, steps, reviews and FAQs (see below)
    │   ├── hero-3d-logo.js    The red 3D "R" in the hero (WebGL; drag to turn; all pages)
    │   ├── scroll-motion.js   Scroll reveals, card hover light, progress bars, About timeline (all pages)
    │   ├── page-motion.js     Scroll line along the top, headings that rise word by word, slide-ins (all pages)
    │   ├── work.js            Our Work only: project list, cards + filters, hero tilt, ROAS chart
    │   ├── reviews.js         Client reviews only: video stories, every written review, review slider, hero bento grid
    │   ├── book.js            Book a meeting only: hero tilt, 45-minute progress ring, calendar loader
    │   ├── legal.js           Privacy + Terms only: reading progress bar, contents list that tracks your scroll, card reveals
    │   ├── person.js          Luke + Matthew only: hero tilt, booking steps, loads the Calendly calendar when you reach it
    │   ├── services.js        Services only: the list of every service (filters, search), hero highlight, timeline, stacked panels
    │   ├── locations.js       Areas we serve only: search, region and service filters, map buttons, hero numbers
    │   ├── industries.js      Industries only: cards that animate in as you scroll, the sheet the Learn more button opens, and the typing search card in the hero
    │   ├── industry.js        Single industry pages: rise-in on scroll, process line, FAQ, hero pointer tilt, and the intro video (loads only when play is pressed)
    │   ├── pricing.js         Pricing page only: the plan builder, plan tabs, website packages, steps, FAQ and reveal on scroll
    │   ├── not-found.js       404 page only: the stars and the pointer effect
    │   └── booking-popup.js   Opens the Calendly booking window from any "Book a call" button
    └── images/
        ├── favicon.svg        Browser tab icon (the R mark)
        ├── thumb.jpg          Social share preview image (1200×630)
        ├── team/
        │   ├── annie.jpg      Team photos (About team section and the closing section on every page)
        │   ├── luke.jpg
        │   └── matthew.jpg
        └── reviews/           Cover pictures for the 7 client video stories (Client reviews page)
```

`site-layout.js` loads in each page's `<head>`; the other scripts load at the end of each page in the order listed above. Keep that order.

## Header and footer (shared by every page)

The header menu, the phone ☰ menu, the "Book a free strategy call" button and the whole footer are written **once**, in `assets/js/site-layout.js`. Each page only has two placeholders that it fills in as the page loads:

```html
<div class="top" data-site-header></div><script>SiteLayout.header()</script>
...
<footer class="site-foot" data-site-footer></footer><script>SiteLayout.footer()</script>
```

To change a menu or footer link, use the admin panel (Site settings), or edit `content/settings/site.json` and run `node tools/build.js`: it rewrites the lists at the top of `site-layout.js` (`menu`, `cta`, `footer`), and every page shows the change. Each link is `['Text', 'address']`: use the page name without `.html` for pages in this folder (`'work'`, and `'./'` for the home page) and the full `https://…` address for other websites. Always write links in your own pages the same way (`href="about"`, `href="contact#message"`), never `about-us.html`. The page you are on is highlighted automatically, so there is nothing else to update.

When you add a new page, copy an existing one (for example `about-us.html`): it already has the placeholders and the `site-layout.js` line. Its address is the file name without `.html`. On XAMPP this works through `.htaccess`; on Netlify, add the new page to the clean-address redirects at the bottom of `netlify.toml` (copy one block and change the name). Then add the page to `menu` or to a footer column in `site-layout.js` if it should be linked.

The closing "Talk growth" section is still part of each page's own HTML.

## Where to change things

| To change…                                         | Edit                                     |
|----------------------------------------------------|------------------------------------------|
| **Header menu, footer links, email, social links** (every page) | `assets/js/site-layout.js`, the `SITE` lists at the top |
| Hero headline, section headings and intros, stats, "Human + Giant" cards, industries details, CTA section | `index.html` |
| Service cards, "What we do" cards, AI SEO cards, the 6 process steps, "Why choose us", industry tags, **client reviews**, **FAQs** | `assets/js/page-content.js` (each is a simple list near the top) |
| About page text (mission, timeline, team names and roles, values) | `about-us.html` |
| Our Work **projects** (add, remove, reorder, change filters) | `assets/js/work.js`, the `PROJECTS` list at the top |
| Our Work headings, featured result, AI cards, process timeline | `our-work.html` |
| Client **reviews** and **video stories** (add, remove, reorder) | `assets/js/reviews.js`, the `VIDEOS` and `REVIEWS` lists at the top |
| Reviews page headings, hero bento grid, stats, mission | `review.html` |
| **Every service** list on the Services page (add, remove, rename, categories) | `assets/js/services.js`, the `items` list near the top |
| Services page headings, the 3 service panels, timeline steps | `services.html` |
| **Cities** on the Areas we serve page (add, remove, rename, their text and links) | `locations.html`, one `<article class="lc">` per city; add the city to the map dots and the counts too |
| **Industries** page (add, remove or rename an industry, change its lines, its text or its links) | `industries.html`: one `<article class="ic">` per industry, all in one `<div class="cgrid">` (the order here is the order on the page). The card has the name, a summary (`<p class="ic-d">`), a line from the live page (`<p class="ic-ex">`), a "How AI helps" box with one line written for that industry (`<div class="ic-aiq">`, the same text is in the article's `data-ai`, and the sheet shows it too) and one row per service (`<ul class="ic-rows">`, each a link). The text in the sheet is in the `<template class="ic-tpl">` inside the article: one `<section class="dg-s">` per service, with the live page title as its `<h3>`, its paragraphs, a `dg-ai` note ("Where AI fits") and a `dg-link` to the page. `data-svc` on the article holds the service names, titles and links for the hero card. Point each `href` at your own page. |
| **Single industry pages** (`industries/<name>.html`, 97 of them) | Edit one page directly, or change the look of all of them in `assets/css/industry.css`. The text is the live reachgiant.com text for each page, plus the "AI at work" section, the AI line and the hero picture, which are ours. Links in `industries.html` (hub) point to these pages. When you add a page, copy an existing one, keep its address the same as the file name, and add a `.html` redirect for it in `netlify.toml` (copy one `/industries/…html` block). `/industries` itself is the hub page: Apache handles it in `.htaccess` and Netlify through the `/industries` rewrite in `netlify.toml`. |
| **City pages** (`locations/<name>.html`, 109 of them) | Edit one page directly, or change the look of all of them in `assets/css/location.css`. Header and footer: `assets/js/site-layout.js` |
| **Service pages** (`services/<name>.html`, 58 of them) | Admin panel > Service pages, or edit the file. Look of all of them: `assets/css/service.css`. The list on the Services page: `assets/js/services.js` (`items`) |
| Privacy policy or Terms wording | `privacy-policy.html` / `terms-and-conditions.html` (each section is one `<section class="lsec">`; the contents list on the left must list the same sections) |
| Luke / Matthew page text, or their Calendly link | `luke-coaching.html` / `matthew.html` (the calendar link is in `data-cal`) |
| Footer **Privacy / Terms** links | `legal` in `assets/js/site-layout.js` |
| Fonts (every page) | `assets/css/typography.css` |
| Heading sizes (every page) | `assets/css/style.css`, the top of the file: `--fs-h1` is the banner heading and `--fs-h2` is every section heading. Change the two values and all pages follow. The closing "Talk growth with ReachGiant" heading has its own size, and the long Privacy and Terms documents keep smaller headings. |
| Colours (the red is `--red`), spacing, sizes | `assets/css/style.css`, `:root` at the top (affects every page) |
| Team photos                                        | Replace the files in `assets/images/team/` (portrait, about 600×800) |
| Book-a-call links                                   | Header button: `cta` in `assets/js/site-layout.js`. Buttons inside pages: search the page for `calendly` |


## Links
- **Header menu (every page):** Home, Services, Work, About, Meet us, Client login. Set in `assets/js/site-layout.js`.
- **Footer (every page):** Our story (About), Testimonials (Client reviews), Contact, and links to the live reachgiant.com pages (locations, industry, individual services, blog). Set in `assets/js/site-layout.js`.
- Client reviews and Contact are in the footer, not the header menu.
- **Client login** opens the Giant sign-in page, https://giant.reachgiant.com (www.reachgiant.com/client-login is a "Not Found" page).
- **Meet us**, the individual service pages and the blog go to the live site at **reachgiant.com**.
- Calendly ("Book a call") links open the booking popup on every page except Contact, which shows the calendar on the page.

## Our Work page notes
- Project cards are built from real client reviews (the same ones on the homepage) plus the WizMoving and ReachGiant case studies from the live site. The Porsche, Spotify and Bulgari tiles on the live page were left out because they look like website-template placeholders.
- The page reuses the Home/About animations: scroll reveals and card hover from `scroll-motion.js`, the decision flow that fills red, and the About page's scroll-driven timeline.
- To add a project, copy an entry in `PROJECTS` in `assets/js/work.js`. The filter counts update automatically. The hero orbit labels are in `our-work.html` (search for "pill").

## Client reviews page notes

- All texts are copied word for word from reachgiant.com/review. The short duplicate of the Austin Moss Creations review is left out, because its longer version is included. The EmmalynMarieStudio.com card on the live page repeated Z Movers' text, so that client appears as a video story only.
- **Video stories** play from YouTube (youtube-nocookie.com) only when a visitor presses play. The cover pictures are in `assets/images/reviews/`. To add a story, put a cover picture there and copy an entry in `VIDEOS` in `reviews.js`.
- **Topics** (Results, Communication, Google Ads, Social & video, Websites & SEO) are found from the words in each review, so a new review gets its filters automatically. A topic only gets a button once 3 reviews mention it.
- The "36 clients" and "37 written reviews" figures are typed in `review.html`. Update them if you add reviews.

## Changing the font

All fonts are set in one file, `assets/css/typography.css`. Every page loads it, and no other file names a font.

The site uses two fonts:

- `--font-body` is for text, the menu, buttons and labels. It is now **Inter**.
- `--font-display` is for headlines, big numbers and card titles. It is now **Inter Tight**.

To switch to a different font, for example from Google Fonts:

1. In `typography.css`, replace the address in the `@import url(...)` line with the new font's Google Fonts address. Include the weights listed in the file's comment: body 400, 500 and 600; display 600, 700 and 800.
2. Change the font name at the start of `--font-body` and/or `--font-display`.
3. Save, then refresh the page with **Ctrl + F5**.

Font sizes, weights and spacing stay as they are, so the headings and text keep the same hierarchy.

## Publishing to the staging site

Local folder → GitHub → Netlify → https://stage.reachgiant.com/

1. Make your changes in this folder and check them at http://localhost/new-reachgiant/.
2. Commit and push to the `website-redesign` branch:
   ```
   git add -A
   git commit -m "Describe the change"
   git push
   ```
3. Netlify sees the push and publishes it within about a minute (project `reachgiant-stage` in the Reachgiant team on the Dev account).

Netlify only builds the `website-redesign` branch; pull-request previews are off. There is no build step: `netlify.toml` tells Netlify to serve this folder as it is, and sends `X-Robots-Tag: noindex, nofollow` on every page so search engines don't index the staging site.
