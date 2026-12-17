-- =====================================================================
-- Camellia Nexus — Supabase schema (v4: blog, service pages, advanced SEO, analytics)
-- Safe to run more than once: Supabase → SQL Editor → New query → Run.
-- If you ran an older version, just run this whole file again — it upgrades.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) Editable content & settings (home sections, SEO, contact…) as JSON
-- ---------------------------------------------------------------------
create table if not exists public.site_content (
  key         text primary key,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2) Services (each one gets its own page at /services/<slug>)
-- ---------------------------------------------------------------------
create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  emoji       text not null default '✨',
  color       text not null default '#e0112b',
  image_url   text,
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
alter table public.services add column if not exists slug         text;
alter table public.services add column if not exists icon         text not null default 'Sparkles';
alter table public.services add column if not exists cover_url    text;
alter table public.services add column if not exists content_html text not null default '';
alter table public.services add column if not exists features     jsonb not null default '[]'::jsonb;
alter table public.services add column if not exists faq          jsonb not null default '[]'::jsonb;
alter table public.services add column if not exists seo          jsonb not null default '{}'::jsonb;
alter table public.services add column if not exists updated_at   timestamptz not null default now();

-- ---------------------------------------------------------------------
-- 3) Portfolio / work
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  category    text not null default '',
  image_url   text,
  link        text,
  color       text not null default '#e0112b',
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4) Blog posts
-- ---------------------------------------------------------------------
create table if not exists public.posts (
  id            uuid primary key default gen_random_uuid(),
  slug          text not null,
  title         text not null,
  excerpt       text not null default '',
  content_html  text not null default '',
  cover_url     text,
  category      text not null default 'Insights',
  tags          text[] not null default '{}',
  author        text not null default 'Camellia Nexus Team',
  status        text not null default 'draft' check (status in ('draft', 'published')),
  featured      boolean not null default false,
  reading_time  int not null default 1,
  published_at  timestamptz,
  seo           jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists posts_slug_key on public.posts (slug);
create index if not exists posts_published_idx on public.posts (status, published_at desc);

-- ---------------------------------------------------------------------
-- 5) Contact-form messages
-- ---------------------------------------------------------------------
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null,
  phone       text,
  message     text not null,
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);
alter table public.messages add column if not exists service   text;
alter table public.messages add column if not exists budget    text;
alter table public.messages add column if not exists page      text;

-- ---------------------------------------------------------------------
-- 6) Website analytics (privacy-friendly: no IP addresses are stored)
-- ---------------------------------------------------------------------
create table if not exists public.page_views (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  path          text not null,
  title         text,
  referrer      text,
  referrer_host text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  visitor_id    text not null,
  session_id    text not null,
  device        text,
  browser       text,
  os            text,
  country       text,
  city          text,
  screen        text,
  duration_ms   int
);
create index if not exists page_views_created_idx on public.page_views (created_at desc);
create index if not exists page_views_session_idx on public.page_views (session_id);

-- ---------------------------------------------------------------------
-- 7) Advanced SEO (v4)
-- ---------------------------------------------------------------------
-- Per-URL SEO overrides (meta, robots, Open Graph, schema, image alt text, sitemap)
create table if not exists public.seo_pages (
  path        text primary key check (path like '/%'),
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

-- Redirects (handled before the page loads)
create table if not exists public.redirects (
  id          uuid primary key default gen_random_uuid(),
  source      text not null check (source like '/%'),
  destination text not null,
  code        int  not null default 301 check (code in (301, 302, 307, 308)),
  enabled     boolean not null default true,
  note        text,
  hits        int  not null default 0,
  last_hit    timestamptz,
  created_at  timestamptz not null default now()
);
create unique index if not exists redirects_source_key on public.redirects (source);

-- Keyword tracker
create table if not exists public.seo_keywords (
  id          uuid primary key default gen_random_uuid(),
  keyword     text not null,
  target_path text not null default '/',
  position    int,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 404 monitor (broken links people actually hit)
create table if not exists public.seo_404 (
  path        text primary key,
  hits        int not null default 1,
  referrer    text,
  first_seen  timestamptz not null default now(),
  last_seen   timestamptz not null default now()
);

-- Leads pipeline on contact messages
alter table public.messages add column if not exists status text not null default 'new';
alter table public.messages add column if not exists notes  text;

-- Counters (run by the server only)
create or replace function public.log_404(p_path text, p_referrer text)
returns void language sql security definer set search_path = public as $$
  insert into public.seo_404 (path, referrer) values (left(p_path, 300), left(p_referrer, 300))
  on conflict (path) do update
    set hits = seo_404.hits + 1, last_seen = now(), referrer = coalesce(excluded.referrer, seo_404.referrer);
$$;
create or replace function public.redirect_hit(p_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.redirects set hits = hits + 1, last_hit = now() where id = p_id;
$$;
revoke all on function public.log_404(text, text) from public, anon, authenticated;
revoke all on function public.redirect_hit(uuid) from public, anon, authenticated;
grant execute on function public.log_404(text, text) to service_role;
grant execute on function public.redirect_hit(uuid) to service_role;

-- ---------------------------------------------------------------------
-- Give every existing service a URL slug (only fills empty ones)
-- ---------------------------------------------------------------------
update public.services
set slug = trim(both '-' from lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g')))
where slug is null or slug = '';
create unique index if not exists services_slug_key on public.services (slug);

-- ---------------------------------------------------------------------
-- Table permissions (GRANTs)
-- Newer Supabase projects don't grant API access to new tables
-- automatically — without these you get "permission denied for table".
-- Visitors can only READ public content; the server (service_role) can write.
-- ---------------------------------------------------------------------
-- Schema access for the API roles
grant usage on schema public to anon, authenticated, service_role;

-- Public content: read-only for visitors
grant select on table public.site_content, public.services, public.projects, public.posts
  to anon, authenticated;

-- Server (API routes): full access to every app table
grant select, insert, update, delete on table
  public.site_content, public.services, public.projects, public.posts,
  public.messages, public.page_views
  to service_role;

-- Private tables: make sure the public roles have NO access
revoke all on table public.messages, public.page_views from anon, authenticated;

-- Advanced SEO tables: page overrides & active redirects are public metadata;
-- keywords and the 404 log are private.
grant select on table public.seo_pages, public.redirects to anon, authenticated;
grant select, insert, update, delete on table
  public.seo_pages, public.redirects, public.seo_keywords, public.seo_404
  to service_role;
revoke all on table public.seo_keywords, public.seo_404 from anon, authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security
-- Public can READ published content. All writes go through Next.js API
-- routes using the service-role key, after the admin check.
-- ---------------------------------------------------------------------
alter table public.site_content enable row level security;
alter table public.services     enable row level security;
alter table public.projects     enable row level security;
alter table public.messages     enable row level security;
alter table public.posts        enable row level security;
alter table public.page_views   enable row level security;

drop policy if exists "public read content"  on public.site_content;
drop policy if exists "public read services" on public.services;
drop policy if exists "public read projects" on public.projects;
drop policy if exists "public read posts"    on public.posts;

create policy "public read content"  on public.site_content for select using (true);
create policy "public read services" on public.services     for select using (is_active);
create policy "public read projects" on public.projects     for select using (is_active);
create policy "public read posts"    on public.posts        for select using (status = 'published' and published_at <= now());
alter table public.seo_pages    enable row level security;
alter table public.redirects    enable row level security;
alter table public.seo_keywords enable row level security;
alter table public.seo_404      enable row level security;
drop policy if exists "public read seo pages" on public.seo_pages;
drop policy if exists "public read redirects" on public.redirects;
create policy "public read seo pages" on public.seo_pages for select using (true);
create policy "public read redirects" on public.redirects for select using (enabled);
-- messages, page_views, seo_keywords, seo_404: no public policies → only the service role can read/write.

-- ---------------------------------------------------------------------
-- Storage bucket for images
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects
  for select using (bucket_id = 'media');

-- =====================================================================
-- Seed content (only inserted if missing — your edits are never overwritten)
-- =====================================================================
insert into public.site_content (key, data) values
('site', '{
  "company_name": "Camellia Nexus",
  "tagline": "Connecting Ideas. Powering Innovation.",
  "announcement": "Free website & SEO audit for new clients this month",
  "logo_url": "",
  "footer_text": "IT Services & IT Consulting. Websites, SEO and software that make your business the first choice on search."
}'),
('seo', '{
  "site_url": "",
  "title_template": "%s | Camellia Nexus",
  "default_title": "Camellia Nexus — Websites, SEO & Software",
  "default_description": "IT services & consulting: fast business websites, next-gen SEO and custom software that make your business the first choice on search.",
  "keywords": ["IT services", "website development", "SEO services", "custom software", "digital agency India"],
  "og_image": "",
  "twitter_handle": "",
  "locale": "en_IN",
  "allow_indexing": "true",
  "google_verification": "",
  "bing_verification": "",
  "ga_measurement_id": "",
  "org_legal_name": "Camellia Nexus",
  "org_logo": "",
  "org_founded": "",
  "address_street": "",
  "address_city": "",
  "address_region": "",
  "address_postal": "",
  "address_country": "IN",
  "social_links": ["https://www.linkedin.com/company/camellia-nexus/"]
}')
on conflict (key) do nothing;
-- (All other home-page sections fall back to built-in defaults until you save them in /admin.)

-- @@SEED-START (generated by scripts/gen-seed.mjs — only runs when the table is empty)
do $seed$ begin
if not exists (select 1 from public.services) then
insert into public.services (slug, title, description, icon, color, cover_url, content_html, features, faq, seo, sort_order, is_active) values
($cn$business-websites$cn$, $cn$Business Websites$cn$, $cn$Fast, mobile-first websites that turn visitors into customers.$cn$, $cn$MonitorSmartphone$cn$, $cn$#e0112b$cn$, $cn$https://images.unsplash.com/photo-1581291519195-ef11498d1cf2?auto=format&fit=crop&w=1600&q=75$cn$, $cn$<h2>A website that works as hard as you do</h2><p>Your website is often the first conversation a customer has with your business. We design and build websites that look premium, load fast and guide visitors towards calling, booking or buying.</p><h3>What's included</h3><ul><li><strong>Strategy first</strong> — we map your customers, services and the actions you want visitors to take.</li><li><strong>Custom design</strong> — no recycled templates. Every page is designed around your brand.</li><li><strong>Built for speed</strong> — modern code, optimised images and clean hosting.</li><li><strong>Edit it yourself</strong> — change text, images and blog posts from a simple admin panel.</li></ul><h3>Perfect for</h3><p>Service businesses, clinics, consultants, manufacturers, startups and local brands that want a website they're proud to share.</p><blockquote>Good websites don't just look nice — they make the next step obvious.</blockquote>$cn$, $cn$["Custom, on-brand design","Mobile-first & lightning fast","SEO-ready structure","Easy admin panel","Contact forms & WhatsApp","Analytics set up"]$cn$::jsonb, $cn$[{"q":"How many pages do I need?","a":"Most businesses start with 5–8 pages: home, about, services, a page per key service, blog and contact. We'll recommend what fits your goals."},{"q":"Will I own the website?","a":"Yes. The design, content and code are yours."}]$cn$::jsonb, $cn${}$cn$::jsonb, 1, true),
($cn$next-gen-seo$cn$, $cn$Next-Gen SEO$cn$, $cn$Technical SEO, content and local search that push you to page one.$cn$, $cn$Search$cn$, $cn$#8b0010$cn$, $cn$https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=75$cn$, $cn$<h2>Get found by the people already searching for you</h2><p>SEO is how customers discover you when they're ready to buy. We combine technical fixes, smart content and local search to steadily grow the traffic that actually turns into enquiries.</p><h3>How we approach SEO</h3><ol><li><strong>Audit</strong> — speed, indexing, structure, schema and on-page issues.</li><li><strong>Research</strong> — the keywords your customers use and what competitors rank for.</li><li><strong>Optimise</strong> — titles, content, internal links and structured data.</li><li><strong>Grow</strong> — new content, local listings and monthly improvements.</li></ol><p>You get a clear monthly report showing rankings, traffic and leads — no jargon.</p>$cn$, $cn$["Technical SEO audit","Keyword & competitor research","On-page optimisation","Local SEO & Google Business Profile","Content strategy","Monthly reporting"]$cn$::jsonb, $cn$[{"q":"How long does SEO take?","a":"You'll usually see early movement in 6–12 weeks; strong results build over 4–6 months of consistent work."},{"q":"Do you guarantee #1 rankings?","a":"No honest agency can. We focus on proven work that steadily improves visibility and leads."}]$cn$::jsonb, $cn${}$cn$::jsonb, 2, true),
($cn$custom-software$cn$, $cn$Custom Software$cn$, $cn$Web apps, dashboards and automations built around your workflow.$cn$, $cn$Code2$cn$, $cn$#e0112b$cn$, $cn$https://images.unsplash.com/photo-1763568258458-ef825ca23fdd?auto=format&fit=crop&w=1600&q=75$cn$, $cn$<h2>Software shaped around how you work</h2><p>Spreadsheets and disconnected tools slow teams down. We build web apps, portals and dashboards that fit your process — and automate the repetitive parts.</p><h3>Things we build</h3><ul><li>Customer and partner portals</li><li>Booking, inventory and order systems</li><li>Internal dashboards and reports</li><li>Integrations with payment gateways, CRMs and APIs</li></ul><p>We work in short, visible milestones so you can try things early and steer as we go.</p>$cn$, $cn$["Web apps & portals","Admin dashboards","API integrations","Workflow automation","Secure user accounts","Ongoing maintenance"]$cn$::jsonb, $cn$[]$cn$::jsonb, $cn${}$cn$::jsonb, 3, true),
($cn$e-commerce$cn$, $cn$E-commerce$cn$, $cn$Online stores that load quickly and check out smoothly.$cn$, $cn$ShoppingBag$cn$, $cn$#8b0010$cn$, $cn$https://images.unsplash.com/photo-1560472354-ed287d7dcf55?auto=format&fit=crop&w=1600&q=75$cn$, $cn$<h2>Stores that make buying easy</h2><p>We build online stores that are fast, trustworthy and simple to manage — on Shopify, WooCommerce or fully custom.</p><h3>Focused on conversions</h3><ul><li>Clear product pages with great photos and details</li><li>Quick, mobile-friendly checkout</li><li>Payment, shipping and tax set up correctly</li><li>Product and category SEO from day one</li></ul>$cn$, $cn$["Shopify & custom stores","Payment gateway setup","Product SEO","Fast, simple checkout","Inventory & orders","Marketing integrations"]$cn$::jsonb, $cn$[]$cn$::jsonb, $cn${}$cn$::jsonb, 4, true),
($cn$cloud-devops$cn$, $cn$Cloud & DevOps$cn$, $cn$Hosting, CI/CD and monitoring so things just keep running.$cn$, $cn$Cloud$cn$, $cn$#e0112b$cn$, $cn$https://images.unsplash.com/photo-1677078610072-7f11ebc4d4d7?auto=format&fit=crop&w=1600&q=75$cn$, $cn$<h2>Reliable infrastructure, without the headaches</h2><p>We set up and look after the hosting, deployments and monitoring behind your website and apps, so they stay fast, secure and online.</p><ul><li>Hosting on AWS, Vercel, DigitalOcean and more</li><li>Automatic deployments and backups</li><li>Monitoring with alerts before small issues become big ones</li></ul>$cn$, $cn$["Cloud hosting setup","CI/CD pipelines","Backups & recovery","Uptime monitoring","Security hardening","Cost optimisation"]$cn$::jsonb, $cn$[]$cn$::jsonb, $cn${}$cn$::jsonb, 5, true),
($cn$it-consulting$cn$, $cn$IT Consulting$cn$, $cn$Clear technical advice to plan, budget and scale with confidence.$cn$, $cn$Lightbulb$cn$, $cn$#8b0010$cn$, $cn$https://images.unsplash.com/photo-1758873268998-2f77c2d38862?auto=format&fit=crop&w=1600&q=75$cn$, $cn$<h2>Make better technology decisions</h2><p>Not sure which platform to choose, what to build first or how much it should cost? We give you straight answers and a practical plan.</p><ul><li>Technology and website roadmaps</li><li>Help choosing tools, vendors and platforms</li><li>Reviews of existing systems and security</li></ul>$cn$, $cn$["Technology roadmaps","Vendor & tool selection","Digital transformation","Budget planning","Team & process advice","Security reviews"]$cn$::jsonb, $cn$[]$cn$::jsonb, $cn${}$cn$::jsonb, 6, true);
end if;
if not exists (select 1 from public.projects) then
insert into public.projects (title, category, color, sort_order) values
($cn$Retail brand relaunch$cn$, $cn$Website + SEO$cn$, $cn$#e0112b$cn$, 1),
($cn$Clinic booking app$cn$, $cn$Custom Software$cn$, $cn$#8b0010$cn$, 2),
($cn$Local services growth$cn$, $cn$Local SEO$cn$, $cn$#ff2d48$cn$, 3),
($cn$B2B product catalogue$cn$, $cn$E-commerce$cn$, $cn$#8b0010$cn$, 4);
end if;
if not exists (select 1 from public.posts) then
insert into public.posts (slug, title, excerpt, content_html, cover_url, category, tags, author, status, featured, reading_time, published_at) values
($cn$why-website-speed-matters$cn$, $cn$Why website speed matters more than you think$cn$, $cn$Slow pages quietly cost you visitors, rankings and sales. Here's what affects speed and the simple fixes that make the biggest difference.$cn$, $cn$<p>People decide in seconds whether to stay on a website. If a page feels slow, many simply go back to the search results and choose someone else. Speed isn't a technical detail — it's part of the customer experience.</p><h2>How speed affects your business</h2><ul><li><strong>Fewer people leave</strong> — fast pages keep visitors exploring.</li><li><strong>Better rankings</strong> — Google uses page experience signals, including Core Web Vitals.</li><li><strong>More enquiries</strong> — smoother pages make it easier to call, book or buy.</li></ul><h2>What usually slows a site down</h2><h3>1. Heavy images</h3><p>Uploading photos straight from a camera is the most common problem. Resize images and use modern formats like WebP or AVIF.</p><h3>2. Too many plugins and scripts</h3><p>Every chat widget, tracker and slider adds weight. Keep only what earns its place.</p><h3>3. Cheap or distant hosting</h3><p>Good hosting with a CDN serves your pages from close to your visitors.</p><h2>Quick wins you can do this week</h2><ol><li>Test your site with PageSpeed Insights.</li><li>Compress and resize your largest images.</li><li>Remove plugins and scripts you no longer use.</li><li>Ask your developer about caching and a CDN.</li></ol><blockquote>A fast website respects your customer's time — and they notice.</blockquote><p>Want a free speed check? <a href="/contact">Get in touch</a> and we'll send you a short report.</p>$cn$, $cn$https://images.unsplash.com/photo-1763568258458-ef825ca23fdd?auto=format&fit=crop&w=1600&q=75$cn$, $cn$Web Design$cn$, array[$cn$performance$cn$,$cn$web design$cn$]::text[], $cn$Camellia Nexus Team$cn$, 'published', true, 4, $cn$2026-12-01T09:00:00.000Z$cn$::timestamptz),
($cn$local-seo-checklist$cn$, $cn$The local SEO checklist for small businesses$cn$, $cn$Show up when nearby customers search for what you offer. A practical checklist you can work through in an afternoon.$cn$, $cn$<p>When someone searches “near me”, Google shows a map with a handful of businesses. Local SEO is how you earn one of those spots.</p><h2>1. Claim and complete your Google Business Profile</h2><p>Add your exact business name, category, hours, phone number, photos and services. Complete profiles get more clicks.</p><h2>2. Keep your name, address and phone consistent</h2><p>Use the same details on your website, social pages and directories. Inconsistent details confuse search engines.</p><h2>3. Ask happy customers for reviews</h2><p>Reviews build trust and help rankings. Reply to every review — good or bad — politely.</p><h2>4. Create a page for each service and area</h2><p>A dedicated page for each main service (and the areas you serve) helps you rank for specific searches.</p><h2>5. Add local schema markup</h2><p>Structured data tells Google your business type, address and hours in a format it understands.</p><h2>Checklist</h2><ul><li>Google Business Profile verified and complete</li><li>Consistent name, address, phone everywhere</li><li>Regular reviews with replies</li><li>Service and location pages</li><li>LocalBusiness schema on your website</li></ul>$cn$, $cn$https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=75$cn$, $cn$SEO$cn$, array[$cn$local seo$cn$,$cn$google business profile$cn$]::text[], $cn$Camellia Nexus Team$cn$, 'published', false, 5, $cn$2026-11-20T09:00:00.000Z$cn$::timestamptz),
($cn$planning-a-business-website$cn$, $cn$Planning a business website: 7 questions to answer first$cn$, $cn$Before design or code, get clear on these seven questions. It saves time, money and endless revisions.$cn$, $cn$<p>The best websites start with clear answers, not colours and fonts. Work through these questions before your project begins.</p><h2>1. Who is the website for?</h2><p>Describe your ideal customers and what they need to know before contacting you.</p><h2>2. What should visitors do?</h2><p>Call, book, buy, or send an enquiry? Pick one main action per page.</p><h2>3. What pages do you need?</h2><p>List your core pages and one page per key service.</p><h2>4. Who will write the content?</h2><p>Content is often the biggest delay. Decide early who owns it.</p><h2>5. How will you measure success?</h2><p>Enquiries, calls, sales or bookings — set up tracking from day one.</p><h2>6. Who will update it?</h2><p>Choose a platform with an admin panel your team can actually use.</p><h2>7. What's your budget and timeline?</h2><p>Being clear here helps your partner recommend the right scope.</p><p>Have answers ready? <a href="/contact">Let's plan your website together.</a></p>$cn$, $cn$https://images.unsplash.com/photo-1581291519195-ef11498d1cf2?auto=format&fit=crop&w=1600&q=75$cn$, $cn$Strategy$cn$, array[$cn$planning$cn$,$cn$web design$cn$]::text[], $cn$Camellia Nexus Team$cn$, 'published', false, 4, $cn$2026-11-05T09:00:00.000Z$cn$::timestamptz);
end if;
end $seed$;
-- @@SEED-END
