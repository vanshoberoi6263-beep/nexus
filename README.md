# Camellia Nexus — Website & Admin Panel (v3)

A premium, animated IT-company website with service pages, a blog, SEO controls and built-in visitor analytics, all managed from an admin panel.

**Stack:** Next.js 16 (App Router) · Supabase (database, login, image storage) · Next.js API routes · Motion + Lenis (animation & smooth scroll) · TipTap (editor) · Lucide icons.

---

## 1. Set up Supabase (about 5 minutes)

1. Create a project at https://supabase.com.
2. Go to **SQL Editor → New query**, paste the whole of `supabase/schema.sql` and click **Run**.
   - On a fresh project it creates every table, the `media` image bucket, the 6 services and 3 starter blog posts.
   - **Upgrading from an earlier version?** Run the same file again. It's safe to re-run: it adds the new tables and columns, gives existing services a URL slug, and never overwrites your content.
3. Go to **Authentication → Users → Add user** and create your admin login (tick "Auto confirm").
4. Go to **Settings → API** and copy the Project URL, the `anon` key and the `service_role` key.

## 2. Run locally

```bash
cp .env.example .env.local     # fill in the values
npm install
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin

Without Supabase the website still runs using the built-in content, so you can preview the design immediately.

## 3. Go live (Vercel)

Push to GitHub, import the repo in Vercel, add the environment variables from `.env.example`, then deploy.
After that:

- In **Admin → SEO → Global SEO**, set your website URL.
- Submit `https://yourdomain.com/sitemap.xml` in Google Search Console.
- Visitor countries and cities are filled in automatically on Vercel and Cloudflare.

---

## Website pages

| Page | What's on it |
|---|---|
| `/` | Hero with photo collage, scroll ribbons, Apple-style zoom scene, horizontal-scroll services, big statements, bento grid, about, stacking process cards, parallax work, tech ticker, latest blog posts, FAQ, CTA |
| `/services` | 3D tilt cards for every service, statements, process |
| `/services/[slug]` | One page per service: cover with parallax, rich content, sticky quote card, animated "What's included" list, FAQs |
| `/blog` | Featured post, category filter, instant search, load more |
| `/blog/[slug]` | Reading-progress bar, table of contents with scroll-spy, share buttons, author box, previous/next and related posts |
| `/about` | Story, zoom scene, stats, why us, process, tech |
| `/contact` | Contact cards, smart form (service + budget chips), Google Map, FAQ |
| 404 | Animated "page not found" |

**Motion:**
- premium loading screen (liquid fill, 3D flipping icon tiles, double curtain)
- red page-transition curtain between pages
- smooth scrolling
- parallax and scroll-driven scenes
- magnetic buttons and a custom cursor
- services mega menu
- back-to-top button with a scroll-progress ring

Visitors with "reduce motion" switched on get a calm version.

## Admin panel (`/admin`)

| Section | What you can do |
|---|---|
| **Dashboard** | Weekly traffic chart, key numbers, top pages, traffic sources, latest messages, quick actions |
| **Analytics** | Views, visitors, visits, bounce rate, time on page, daily chart, top pages (CSV export), sources & UTM campaigns, countries/cities, devices/browsers/systems, landing & exit pages, busiest-hours heatmap, **every visitor's journey page by page**, live visitors |
| **Home page** | Edit every home-page section, including text, images, lists and stats |
| **Services** | Add, edit, reorder, hide or delete. Each service has a rich editor, features, FAQs, icon picker, cover image and full SEO |
| **Blog** | Drafts, publish, schedule for later, feature a post, categories, tags, cover, rich editor, full SEO |
| **Work / Projects** | Portfolio items on the home page |
| **Messages** | Contact-form leads with service, budget and source page; reply, mark read, search, CSV export |
| **SEO** | SEO audit of every page with scores, global meta tags, per-page SEO, business schema, verification codes, GA4, tools (sitemap, robots, Rich Results, PageSpeed) |
| **Settings** | Brand, logo, announcement bar, contact details, WhatsApp, map, admins guide |

### The editor (blogs & services)

- **Visual:** headings, bold/italic/underline/strike, highlight, links, lists, quotes, code blocks, dividers, alignment, image upload, image by URL, YouTube embeds, tables, undo/redo.
- **HTML:** edit raw HTML directly, including custom divs, classes and embeds.
- **Preview:** see the content with the website's own styles.

All HTML is cleaned on save. Scripts, event handlers and `javascript:` links are removed. Normal HTML, inline styles, tables and embeds from YouTube, Vimeo, Google Maps, Loom, Spotify and Calendly are kept.

### SEO, done for you

Every page automatically gets:
- meta title and description
- canonical URL
- Open Graph and Twitter cards
- robots rules
- JSON-LD schema: Organization, WebSite, BreadcrumbList, Service, BlogPosting, Blog, ItemList and FAQPage

You also get a dynamic `/sitemap.xml` and `/robots.txt`. Each post and service can override its meta title, description, share image, keywords and canonical URL, can be set to noindex, and can add **custom JSON-LD**. A live Google-result preview, a social-card preview and an SEO score checklist guide you as you type.

### Advanced SEO tools (v4)

Open **Admin → SEO** in the sidebar:

| Tool | What it does |
|---|---|
| **Pages SEO** | Every URL on the site (pages, services, posts, plus any custom URL you add) with its Google preview, title/description length and a health score. Tabs: All · Edited · Needs work · Noindex. |
| **Edit page SEO** | Per-page tabs: *Meta & robots* (title, description, focus keyword, canonical, index/follow, noarchive, nosnippet, image preview, snippet length), *Open Graph* (share title, description, image, X/Twitter card), *Schema* (auto schema preview, turn it off, add custom JSON-LD with templates for FAQ, HowTo, LocalBusiness, Product, Event, Video and Review, plus links to Google's Rich Results test), *Image alt text* (fix alt text for every image on the page without editing the post) and *Sitemap* (include, priority, change frequency). **Save & next** moves through pages quickly; **Ctrl S** saves. Empty fields use the default from code, which is shown under each box. |
| **SEO Audit** | Site score, errors, warnings, missing alt text, duplicate titles/descriptions, plus site-wide issues with a **Fix** button. |
| **Keywords** | Track target searches: on-page checks (title, description, URL, H1, subheadings, first paragraph, density), warnings when two pages compete for one keyword, and your Google position from Search Console. |
| **Redirects** | 301/302/307/308 redirects, including whole folders (`/news/*` → `/blog/*`), hit counts, an on/off switch and bulk import. Changing a post or service URL adds a 301 automatically. The **404 monitor** lists broken URLs visitors hit, so you can redirect them in one click. Redirects go live within about 60 seconds. |
| **Tracking & Sitemap** | Paste IDs (not code) for Google Analytics 4, Tag Manager, Meta Pixel, Microsoft Clarity and Hotjar. Also sitemap on/off per type, excluded paths and extra robots.txt rules. |
| **SEO settings** | Site URL, title template, verification codes, default share image, main page titles and business schema. |

**Leads** (formerly Messages) now has a sales pipeline: New → Contacted → Qualified → Proposal sent → Won / Lost, with private notes on each lead and a CSV export that includes both.

> **Upgrading from an earlier version?** Run `supabase/schema.sql` again in the SQL editor. It is safe to re-run, keeps your data and adds the new tables (`seo_pages`, `redirects`, `seo_keywords`, `seo_404`).

### Analytics & privacy

Tracking is first-party and runs on your own Supabase:
- no cookies and no IP addresses are stored
- each visitor gets a random ID kept in their own browser
- bots, admin pages and anyone with "Do Not Track" on are skipped

You can delete data older than 12 months from Admin → Analytics.

---

## Troubleshooting

### `permission denied for table services` (error 42501)

Supabase projects created after mid-2026 no longer give the website automatic access to new tables. **Fix:** open **SQL Editor**, paste `supabase/fix-permissions.sql` and click **Run**. It's safe to re-run. Then restart `npm run dev` or redeploy.

This gives:
- **Visitors:** read-only access to public content. Row Level Security still hides drafts and hidden services.
- **Server:** full access, for admin saves, contact messages and analytics.
- **Messages and analytics:** never readable by the public.

`schema.sql` now includes these permissions too, so new installs don't hit this problem.

Do **not** "fix" it by granting everything to `anon` or by switching off Row Level Security. That would expose your messages and let anyone edit your site.

### Admin says "This account is not an admin"
Add the email to `ADMIN_EMAILS`, then restart or redeploy.

## API routes

**Public:**
- `POST /api/contact` sends a contact-form message.
- `POST /api/track` and `POST /api/track/leave` record page views and time spent.
- `GET /api/content` returns all public content.

**Admin** (needs `Authorization: Bearer <Supabase access token>` for an email listed in `ADMIN_EMAILS`):

| Route | Methods |
|---|---|
| `/api/admin/content/:key` | GET, PUT |
| `/api/admin/services`, `/api/admin/services/:id` | GET, POST / GET, PUT, DELETE |
| `/api/admin/posts`, `/api/admin/posts/:id` | GET, POST / GET, PUT, DELETE |
| `/api/admin/projects`, `/api/admin/projects/:id` | same as above |
| `/api/admin/messages` | GET, PATCH, DELETE |
| `/api/admin/upload` | POST (image → Supabase Storage) |
| `/api/admin/analytics?days=30` | GET, DELETE (old data) |
| `/api/admin/overview` | GET |

## Security

- The browser only ever holds the public `anon` key. Every write goes through an API route that verifies the user's token and admin email, then uses the `service_role` key on the server.
- Row Level Security is on for every table. The public can read only published content. Messages and analytics are private.
- Saved fields are allow-listed, so extra fields in a request are ignored. Rich HTML is sanitized on save.

## Project structure

```
app/
  (site)/            public pages + layout (header, footer, tracking, transitions)
  admin/(panel)/     admin pages (dashboard, analytics, content, services, blog, …)
  admin/login/       admin sign-in
  api/               backend API routes
  sitemap.js, robots.js, not-found.js
components/
  site/              hero, sections, page hero, service grid/detail, contact, footer…
  blog/              post cards, list with filters, article parts
  motion/            smooth scroll shell, preloader, cursor, split-word reveal, magnetic
  admin/             shell, rich editor, SEO panel, charts, fields, image upload
  Icon.js            curated Lucide icon set + social icons
lib/
  data.js            public reads with built-in fallbacks
  seo.js             metadata + JSON-LD builders
  analytics.js       turns page views into dashboard numbers
  crud.js, auth.js   admin API helpers
  sanitize.js        HTML cleaning, reading time, table of contents
  defaults.js        built-in content, services and starter posts
  sections.js        which settings the admin can edit
supabase/schema.sql  tables, security policies, storage, seed data (re-runnable)
scripts/gen-seed.mjs rebuilds the seed block from lib/defaults.js  (npm run seed:sql)
```

## Photos

The default photos are free Unsplash images (Unsplash License) by Jud Mackrill, Carlos Muza, Paymo, Daniil Komov, Vitaly Gariev, Stephen Phillips and Kelly Sikkema. Replace them with your own team and project photos in the admin panel at any time.
