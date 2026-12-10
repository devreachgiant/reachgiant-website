# ReachGiant website

The ReachGiant website (Home, About and Our Work pages) as a plain HTML/CSS/JS site. There's no build step and nothing to install.

## Run it locally

**With XAMPP (recommended)**
1. Open the XAMPP Control Panel and start **Apache**.
2. Visit **http://localhost/new-reachgiant/** (Home), **…/about.html** (About), **…/work.html** (Our Work) **…/reviews.html** (Client reviews), **…/services.html** (Services) or **…/contact.html** (Contact).
   (`htdocs\new-reachgiant` is a link to this folder, so the address has no space. The old address with `%20` still works.)

**Without XAMPP**
Double-click `index.html`. Everything works, including the 3D logo.

The Inter fonts load from Google Fonts, so you need an internet connection to see them. Offline, the page uses system fonts. To change the font on every page, see **Changing the font** below.

## Folder structure

```
New Reachgiant/
├── index.html                 Home page: markup and section layout
├── about.html                 About page: mission, story timeline, team, values
├── work.html                  Our Work page: hero with the "Giant at the center" orbit, featured result, projects, AI section, process timeline
├── reviews.html               Client reviews page: hero bento grid, video stories player, two-row review slider, mission
├── services.html              Services page: core-services hero card, 3 stacked service panels, searchable list of every service, how-it-works timeline
├── contact.html               Contact page: message form, booking calendar, FAQ
├── .htaccess                  Apache settings (default page, no folder listing)
├── README.md                  This file
└── assets/
    ├── css/
    │   ├── typography.css     The website's fonts, set once for every page (see Changing the font)
    │   ├── style.css          Shared styles for every page: colours, type sizes, sections, animations
    │   ├── about.css          Extra styles used only on the About page
    │   ├── work.css           Extra styles used only on the Our Work page
    │   ├── reviews.css        Extra styles used only on the Client reviews page
    │   ├── services.css       Extra styles used only on the Services page
    │   └── contact.css        Extra styles used only on the Contact page
    ├── js/
    │   ├── hero-headline.js   Splits the hero headline into letters for the rise-in animation (all pages)
    │   ├── page-content.js    Home only: the TEXT for cards, services, steps, reviews and FAQs (see below)
    │   ├── hero-3d-logo.js    The red 3D "R" in the hero (WebGL; drag to turn; all pages)
    │   ├── scroll-motion.js   Scroll reveals, card hover light, progress bars, About timeline (all pages)
    │   ├── text-editor.js     Home only: the "Edit text" button (bottom-left)
    │   ├── work.js            Our Work only: project list, cards + filters, hero tilt, ROAS chart
    │   ├── reviews.js         Client reviews only: video stories, every written review, review slider, hero bento grid
    │   ├── services.js        Services only: the list of every service (filters, search), hero highlight, timeline, stacked panels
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

Scripts load at the end of each page in the order listed above. Keep that order.

The header, footer and closing "Talk growth" section are copied into both pages, so when you change one of them (a nav link, the email, a footer link), change it in `index.html`, `about.html`, `work.html`, `reviews.html`, `services.html` **and** `contact.html`.

## Where to change things

| To change…                                         | Edit                                     |
|----------------------------------------------------|------------------------------------------|
| Hero headline, section headings and intros, nav, footer, stats, "Human + Giant" cards, industries details, CTA section | `index.html` |
| Service cards, "What we do" cards, AI SEO cards, the 6 process steps, "Why choose us", industry tags, **client reviews**, **FAQs** | `assets/js/page-content.js` (each is a simple list near the top) |
| About page text (mission, timeline, team names and roles, values) | `about.html` |
| Our Work **projects** (add, remove, reorder, change filters) | `assets/js/work.js`, the `PROJECTS` list at the top |
| Our Work headings, featured result, AI cards, process timeline | `work.html` |
| Client **reviews** and **video stories** (add, remove, reorder) | `assets/js/reviews.js`, the `VIDEOS` and `REVIEWS` lists at the top |
| Reviews page headings, hero bento grid, stats, mission | `reviews.html` |
| **Every service** list on the Services page (add, remove, rename, categories) | `assets/js/services.js`, the `items` list near the top |
| Services page headings, the 3 service panels, timeline steps | `services.html` |
| Fonts (every page) | `assets/css/typography.css` |
| Colours (the red is `--red`), spacing, sizes | `assets/css/style.css`, `:root` at the top (affects every page) |
| Team photos                                        | Replace the files in `assets/images/team/` (portrait, about 600×800) |
| Book-a-call links                                   | Search `index.html` for `book-meeting` and `calendly` |

### The "Edit text" button
The button at the bottom-left of the Home page lets you change text by clicking it on the page.
- **Running locally:** edits are saved **in your browser only** (localStorage). Other people and other browsers won't see them. To make a change permanent, copy it into the files above.
- To reset local edits: open the browser's DevTools Console and run `localStorage.removeItem('rg-copy-edits')`, then reload.
- If you don't want the button on the live site, delete the `text-editor.js` line near the bottom of `index.html`.

## Links
- In-page links (Services, the "Powered by Giant" card) scroll to sections on this page.
- The logo and **Home** open `index.html`. **About** and the footer's "Our story" open `about.html`.
- **Work** opens `work.html` from the About and Our Work pages. On the homepage, Work and "See our work" still point to the live reachgiant.com/our-work (the homepage was left unchanged on purpose).
- **Client reviews** (`reviews.html`) is linked from the footer "Testimonials" link and the phone menu on the About, Our Work and Reviews pages, and from the Our Work projects section. It is not in the desktop top menu, which has no room for a seventh link. The homepage still links to the live reachgiant.com/review.
- **Services** opens `services.html` from every page except the homepage, which still scrolls to its own services section.
- Meet us, Client login, the individual service pages and the blog go to the live site at **reachgiant.com**. When you build any of those pages locally, add them to this folder (for example `work.html`): copy `about.html` as a starting point, keep its header and footer, and point the nav links in every page to the new file.


## Our Work page notes
- Project cards are built from real client reviews (the same ones on the homepage) plus the WizMoving and ReachGiant case studies from the live site. The Porsche, Spotify and Bulgari tiles on the live page were left out because they look like website-template placeholders.
- The page reuses the Home/About animations: scroll reveals and card hover from `scroll-motion.js`, the decision flow that fills red, and the About page's scroll-driven timeline.
- To add a project, copy an entry in `PROJECTS` in `assets/js/work.js`. The filter counts update automatically. The hero orbit labels are in `work.html` (search for "pill").

## Client reviews page notes

- All texts are copied word for word from reachgiant.com/review. The short duplicate of the Austin Moss Creations review is left out, because its longer version is included. The EmmalynMarieStudio.com card on the live page repeated Z Movers' text, so that client appears as a video story only.
- **Video stories** play from YouTube (youtube-nocookie.com) only when a visitor presses play. The cover pictures are in `assets/images/reviews/`. To add a story, put a cover picture there and copy an entry in `VIDEOS` in `reviews.js`.
- **Topics** (Results, Communication, Google Ads, Social & video, Websites & SEO) are found from the words in each review, so a new review gets its filters automatically. A topic only gets a button once 3 reviews mention it.
- The "36 clients" and "37 written reviews" figures are typed in `reviews.html`. Update them if you add reviews.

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
