// Built-in content. Used when Supabase isn't connected yet, or a section hasn't
// been saved in /admin. Free photos from Unsplash (Unsplash License).

const U = (id, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=75`;
export const IMG = {
  team: U("photo-1572021335469-31706a17aaef"),
  meeting: U("photo-1677078610072-7f11ebc4d4d7"),
  analytics: U("photo-1460925895917-afdab827c52f"),
  code: U("photo-1763568258458-ef825ca23fdd"),
  whiteboard: U("photo-1758873268998-2f77c2d38862"),
  ecommerce: U("photo-1560472354-ed287d7dcf55"),
  wireframe: U("photo-1581291519195-ef11498d1cf2"),
};

export const DEFAULT_CONTENT = {
  site: {
    company_name: "Camellia Nexus",
    tagline: "Connecting Ideas. Powering Innovation.",
    announcement: "Free website & SEO audit for new clients this month",
    logo_url: "",
    footer_text:
      "IT Services & IT Consulting. Websites, SEO and software that make your business the first choice on search.",
  },
  hero: {
    badge: "IT Services & Consulting",
    title_line1: "Make your business",
    title_highlight: "the first choice",
    title_line2: "on search.",
    subtitle:
      "We design premium websites, run next-gen SEO and build software that gets you seen, clicked and chosen.",
    cta_primary_text: "Start your project",
    cta_primary_link: "/contact",
    cta_secondary_text: "Explore services",
    cta_secondary_link: "/services",
    image_url: IMG.team,
    image_2_url: IMG.analytics,
    pills: ["Next-Gen SEO", "Business Website", "More Visibility", "More Reach"],
  },
  marquee: {
    items: ["Web Design", "Next-Gen SEO", "Custom Software", "E-commerce", "Branding", "Cloud & DevOps", "App Development", "Digital Marketing"],
  },
  showcase: {
    eyebrow: "Made in-house",
    title: "Ideas, connected. Brands, powered.",
    overlay_title: "One team. Every screen.",
    overlay_text: "Strategy, design, code and SEO under one roof — so everything works together from day one.",
    image_url: U("photo-1572021335469-31706a17aaef", 2200),
  },
  statement: {
    lines: ["Faster websites.", "Higher rankings.", "More customers."],
    caption: "That's the Camellia Nexus promise.",
  },
  about: {
    eyebrow: "Who we are",
    title: "A small crew with big, shiny ideas.",
    body:
      "Camellia Nexus is an IT services and consulting team of 11–50 makers. We connect strategy, design and engineering so your business shows up first — and looks great when people arrive.",
    image_url: IMG.meeting,
    stats: [
      { value: "120+", label: "Projects launched" },
      { value: "3x", label: "Average traffic lift" },
      { value: "24h", label: "Support response" },
    ],
  },
  process: {
    title: "How we make it pop",
    steps: [
      { title: "Discover", body: "We learn your business, customers and competitors." },
      { title: "Design", body: "Premium, fast, on-brand designs you can click through." },
      { title: "Build", body: "Clean code, SEO baked in from the first line." },
      { title: "Grow", body: "Track, tune and keep climbing the rankings." },
    ],
  },
  why: {
    title: "Why businesses pick us",
    subtitle: "Everything you need to get found online, built by one connected team.",
    image_url: IMG.code,
    items: [
      { title: "Built for speed", body: "Lightweight, modern code so pages load fast on every device." },
      { title: "SEO that climbs", body: "Technical SEO and content that move you up the rankings, month after month." },
      { title: "Mobile-first design", body: "Designed for thumbs first, then scaled up beautifully for desktop." },
      { title: "Support that answers", body: "Real people, quick replies and clear updates — no tickets lost in the void." },
    ],
  },
  tech: {
    title: "Tools & technologies we work with",
    items: ["Next.js", "React", "Node.js", "WordPress", "Shopify", "Laravel", "Flutter", "Supabase", "AWS", "Google Ads", "Google Analytics", "Figma"],
  },
  faq: {
    title: "Questions, answered",
    items: [
      { q: "How long does a business website take?", a: "Most business websites go live in 2–4 weeks, depending on pages, content and features." },
      { q: "Do you write the content and handle SEO?", a: "Yes. We can write the copy, set up technical SEO, and keep improving your rankings after launch." },
      { q: "Can I edit the website myself later?", a: "Absolutely. We build with easy admin panels so you can change text and images without any code." },
      { q: "Do you offer support after launch?", a: "Yes — hosting, updates, backups and fixes are available on simple monthly plans." },
    ],
  },
  blog_home: {
    title: "Fresh from the blog",
    subtitle: "Practical ideas on websites, SEO and growing online.",
  },
  cta: {
    title: "Ready to be the first choice?",
    subtitle: "Tell us about your project — we reply within one business day.",
    button_text: "Start a project",
    button_link: "/contact",
  },
  contact: {
    title: "Let's build something remarkable",
    subtitle: "Tell us what you need. We'll reply within one business day with clear next steps.",
    email: "hello@camellianexus.com",
    phone: "+91 00000 00000",
    whatsapp: "",
    address: "India",
    hours: "Mon – Sat, 10:00 – 19:00 IST",
    linkedin: "https://www.linkedin.com/company/camellia-nexus/",
    map_embed_url: "",
    budgets: ["Under ₹50k", "₹50k – ₹2L", "₹2L – ₹5L", "₹5L+", "Not sure yet"],
  },
  seo: {
    site_url: "",
    title_template: "%s | Camellia Nexus",
    default_title: "Camellia Nexus — Websites, SEO & Software",
    default_description:
      "IT services & consulting: fast business websites, next-gen SEO and custom software that make your business the first choice on search.",
    keywords: ["IT services", "website development", "SEO services", "custom software", "digital agency India"],
    og_image: "",
    twitter_handle: "",
    locale: "en_IN",
    allow_indexing: "true",
    google_verification: "",
    bing_verification: "",
    ga_measurement_id: "",
    org_legal_name: "Camellia Nexus",
    org_logo: "",
    org_founded: "",
    address_street: "",
    address_city: "",
    address_region: "",
    address_postal: "",
    address_country: "IN",
    social_links: ["https://www.linkedin.com/company/camellia-nexus/"],
  },
  tracking: {
    ga4_id: "",
    gtm_id: "",
    meta_pixel_id: "",
    clarity_id: "",
    hotjar_id: "",
  },
  sitemap: {
    include_pages: "true",
    include_services: "true",
    include_blog: "true",
    exclude_paths: [],
    robots_disallow: [],
  },
  seo_pages: {
    home_title: "",
    home_description: "",
    home_og_image: "",
    services_title: "Services — Websites, SEO, Software & Cloud",
    services_description: "Explore Camellia Nexus services: business websites, next-gen SEO, custom software, e-commerce, cloud & DevOps and IT consulting.",
    services_og_image: "",
    about_title: "About Camellia Nexus — Our Team & Story",
    about_description: "Meet Camellia Nexus — an IT services & consulting team connecting strategy, design and engineering.",
    about_og_image: "",
    blog_title: "Blog — Websites, SEO & Growth Insights",
    blog_description: "Practical articles on website design, SEO, software and growing your business online.",
    blog_og_image: "",
    contact_title: "Contact Us — Get a Free Website & SEO Quote",
    contact_description: "Talk to Camellia Nexus about your website, SEO or software project. We reply within one business day.",
    contact_og_image: "",
  },
};

// ---------------------------------------------------------------------------
// Services (each has its own page)
// ---------------------------------------------------------------------------
const svc = (o) => ({ image_url: "", is_active: true, faq: [], seo: {}, emoji: "", ...o });

export const DEFAULT_SERVICES = [
  svc({
    id: "d1", sort_order: 1, slug: "business-websites", title: "Business Websites", icon: "MonitorSmartphone", color: "#e0112b",
    description: "Fast, mobile-first websites that turn visitors into customers.",
    cover_url: IMG.wireframe,
    features: ["Custom, on-brand design", "Mobile-first & lightning fast", "SEO-ready structure", "Easy admin panel", "Contact forms & WhatsApp", "Analytics set up"],
    content_html: `<h2>A website that works as hard as you do</h2><p>Your website is often the first conversation a customer has with your business. We design and build websites that look premium, load fast and guide visitors towards calling, booking or buying.</p><h3>What's included</h3><ul><li><strong>Strategy first</strong> — we map your customers, services and the actions you want visitors to take.</li><li><strong>Custom design</strong> — no recycled templates. Every page is designed around your brand.</li><li><strong>Built for speed</strong> — modern code, optimised images and clean hosting.</li><li><strong>Edit it yourself</strong> — change text, images and blog posts from a simple admin panel.</li></ul><h3>Perfect for</h3><p>Service businesses, clinics, consultants, manufacturers, startups and local brands that want a website they're proud to share.</p><blockquote>Good websites don't just look nice — they make the next step obvious.</blockquote>`,
    faq: [
      { q: "How many pages do I need?", a: "Most businesses start with 5–8 pages: home, about, services, a page per key service, blog and contact. We'll recommend what fits your goals." },
      { q: "Will I own the website?", a: "Yes. The design, content and code are yours." },
    ],
  }),
  svc({
    id: "d2", sort_order: 2, slug: "next-gen-seo", title: "Next-Gen SEO", icon: "Search", color: "#8b0010",
    description: "Technical SEO, content and local search that push you to page one.",
    cover_url: IMG.analytics,
    features: ["Technical SEO audit", "Keyword & competitor research", "On-page optimisation", "Local SEO & Google Business Profile", "Content strategy", "Monthly reporting"],
    content_html: `<h2>Get found by the people already searching for you</h2><p>SEO is how customers discover you when they're ready to buy. We combine technical fixes, smart content and local search to steadily grow the traffic that actually turns into enquiries.</p><h3>How we approach SEO</h3><ol><li><strong>Audit</strong> — speed, indexing, structure, schema and on-page issues.</li><li><strong>Research</strong> — the keywords your customers use and what competitors rank for.</li><li><strong>Optimise</strong> — titles, content, internal links and structured data.</li><li><strong>Grow</strong> — new content, local listings and monthly improvements.</li></ol><p>You get a clear monthly report showing rankings, traffic and leads — no jargon.</p>`,
    faq: [
      { q: "How long does SEO take?", a: "You'll usually see early movement in 6–12 weeks; strong results build over 4–6 months of consistent work." },
      { q: "Do you guarantee #1 rankings?", a: "No honest agency can. We focus on proven work that steadily improves visibility and leads." },
    ],
  }),
  svc({
    id: "d3", sort_order: 3, slug: "custom-software", title: "Custom Software", icon: "Code2", color: "#e0112b",
    description: "Web apps, dashboards and automations built around your workflow.",
    cover_url: IMG.code,
    features: ["Web apps & portals", "Admin dashboards", "API integrations", "Workflow automation", "Secure user accounts", "Ongoing maintenance"],
    content_html: `<h2>Software shaped around how you work</h2><p>Spreadsheets and disconnected tools slow teams down. We build web apps, portals and dashboards that fit your process — and automate the repetitive parts.</p><h3>Things we build</h3><ul><li>Customer and partner portals</li><li>Booking, inventory and order systems</li><li>Internal dashboards and reports</li><li>Integrations with payment gateways, CRMs and APIs</li></ul><p>We work in short, visible milestones so you can try things early and steer as we go.</p>`,
  }),
  svc({
    id: "d4", sort_order: 4, slug: "e-commerce", title: "E-commerce", icon: "ShoppingBag", color: "#8b0010",
    description: "Online stores that load quickly and check out smoothly.",
    cover_url: IMG.ecommerce,
    features: ["Shopify & custom stores", "Payment gateway setup", "Product SEO", "Fast, simple checkout", "Inventory & orders", "Marketing integrations"],
    content_html: `<h2>Stores that make buying easy</h2><p>We build online stores that are fast, trustworthy and simple to manage — on Shopify, WooCommerce or fully custom.</p><h3>Focused on conversions</h3><ul><li>Clear product pages with great photos and details</li><li>Quick, mobile-friendly checkout</li><li>Payment, shipping and tax set up correctly</li><li>Product and category SEO from day one</li></ul>`,
  }),
  svc({
    id: "d5", sort_order: 5, slug: "cloud-devops", title: "Cloud & DevOps", icon: "Cloud", color: "#e0112b",
    description: "Hosting, CI/CD and monitoring so things just keep running.",
    cover_url: IMG.meeting,
    features: ["Cloud hosting setup", "CI/CD pipelines", "Backups & recovery", "Uptime monitoring", "Security hardening", "Cost optimisation"],
    content_html: `<h2>Reliable infrastructure, without the headaches</h2><p>We set up and look after the hosting, deployments and monitoring behind your website and apps, so they stay fast, secure and online.</p><ul><li>Hosting on AWS, Vercel, DigitalOcean and more</li><li>Automatic deployments and backups</li><li>Monitoring with alerts before small issues become big ones</li></ul>`,
  }),
  svc({
    id: "d6", sort_order: 6, slug: "it-consulting", title: "IT Consulting", icon: "Lightbulb", color: "#8b0010",
    description: "Clear technical advice to plan, budget and scale with confidence.",
    cover_url: IMG.whiteboard,
    features: ["Technology roadmaps", "Vendor & tool selection", "Digital transformation", "Budget planning", "Team & process advice", "Security reviews"],
    content_html: `<h2>Make better technology decisions</h2><p>Not sure which platform to choose, what to build first or how much it should cost? We give you straight answers and a practical plan.</p><ul><li>Technology and website roadmaps</li><li>Help choosing tools, vendors and platforms</li><li>Reviews of existing systems and security</li></ul>`,
  }),
];

export const DEFAULT_PROJECTS = [
  { id: "p1", title: "Retail brand relaunch", category: "Website + SEO", color: "#e0112b", image_url: "", link: "", sort_order: 1, is_active: true },
  { id: "p2", title: "Clinic booking app", category: "Custom Software", color: "#8b0010", image_url: "", link: "", sort_order: 2, is_active: true },
  { id: "p3", title: "Local services growth", category: "Local SEO", color: "#ff2d48", image_url: "", link: "", sort_order: 3, is_active: true },
  { id: "p4", title: "B2B product catalogue", category: "E-commerce", color: "#8b0010", image_url: "", link: "", sort_order: 4, is_active: true },
];

// ---------------------------------------------------------------------------
// Starter blog posts
// ---------------------------------------------------------------------------
const post = (o) => ({ status: "published", featured: false, tags: [], author: "Camellia Nexus Team", seo: {}, ...o });

export const DEFAULT_POSTS = [
  post({
    id: "b1", slug: "why-website-speed-matters", featured: true,
    title: "Why website speed matters more than you think",
    excerpt: "Slow pages quietly cost you visitors, rankings and sales. Here's what affects speed and the simple fixes that make the biggest difference.",
    cover_url: IMG.code, category: "Web Design", tags: ["performance", "web design"], reading_time: 4,
    published_at: "2026-12-01T09:00:00.000Z", updated_at: "2026-12-01T09:00:00.000Z",
    content_html: `<p>People decide in seconds whether to stay on a website. If a page feels slow, many simply go back to the search results and choose someone else. Speed isn't a technical detail — it's part of the customer experience.</p><h2>How speed affects your business</h2><ul><li><strong>Fewer people leave</strong> — fast pages keep visitors exploring.</li><li><strong>Better rankings</strong> — Google uses page experience signals, including Core Web Vitals.</li><li><strong>More enquiries</strong> — smoother pages make it easier to call, book or buy.</li></ul><h2>What usually slows a site down</h2><h3>1. Heavy images</h3><p>Uploading photos straight from a camera is the most common problem. Resize images and use modern formats like WebP or AVIF.</p><h3>2. Too many plugins and scripts</h3><p>Every chat widget, tracker and slider adds weight. Keep only what earns its place.</p><h3>3. Cheap or distant hosting</h3><p>Good hosting with a CDN serves your pages from close to your visitors.</p><h2>Quick wins you can do this week</h2><ol><li>Test your site with PageSpeed Insights.</li><li>Compress and resize your largest images.</li><li>Remove plugins and scripts you no longer use.</li><li>Ask your developer about caching and a CDN.</li></ol><blockquote>A fast website respects your customer's time — and they notice.</blockquote><p>Want a free speed check? <a href="/contact">Get in touch</a> and we'll send you a short report.</p>`,
  }),
  post({
    id: "b2", slug: "local-seo-checklist",
    title: "The local SEO checklist for small businesses",
    excerpt: "Show up when nearby customers search for what you offer. A practical checklist you can work through in an afternoon.",
    cover_url: IMG.analytics, category: "SEO", tags: ["local seo", "google business profile"], reading_time: 5,
    published_at: "2026-11-20T09:00:00.000Z", updated_at: "2026-11-20T09:00:00.000Z",
    content_html: `<p>When someone searches “near me”, Google shows a map with a handful of businesses. Local SEO is how you earn one of those spots.</p><h2>1. Claim and complete your Google Business Profile</h2><p>Add your exact business name, category, hours, phone number, photos and services. Complete profiles get more clicks.</p><h2>2. Keep your name, address and phone consistent</h2><p>Use the same details on your website, social pages and directories. Inconsistent details confuse search engines.</p><h2>3. Ask happy customers for reviews</h2><p>Reviews build trust and help rankings. Reply to every review — good or bad — politely.</p><h2>4. Create a page for each service and area</h2><p>A dedicated page for each main service (and the areas you serve) helps you rank for specific searches.</p><h2>5. Add local schema markup</h2><p>Structured data tells Google your business type, address and hours in a format it understands.</p><h2>Checklist</h2><ul><li>Google Business Profile verified and complete</li><li>Consistent name, address, phone everywhere</li><li>Regular reviews with replies</li><li>Service and location pages</li><li>LocalBusiness schema on your website</li></ul>`,
  }),
  post({
    id: "b3", slug: "planning-a-business-website",
    title: "Planning a business website: 7 questions to answer first",
    excerpt: "Before design or code, get clear on these seven questions. It saves time, money and endless revisions.",
    cover_url: IMG.wireframe, category: "Strategy", tags: ["planning", "web design"], reading_time: 4,
    published_at: "2026-11-05T09:00:00.000Z", updated_at: "2026-11-05T09:00:00.000Z",
    content_html: `<p>The best websites start with clear answers, not colours and fonts. Work through these questions before your project begins.</p><h2>1. Who is the website for?</h2><p>Describe your ideal customers and what they need to know before contacting you.</p><h2>2. What should visitors do?</h2><p>Call, book, buy, or send an enquiry? Pick one main action per page.</p><h2>3. What pages do you need?</h2><p>List your core pages and one page per key service.</p><h2>4. Who will write the content?</h2><p>Content is often the biggest delay. Decide early who owns it.</p><h2>5. How will you measure success?</h2><p>Enquiries, calls, sales or bookings — set up tracking from day one.</p><h2>6. Who will update it?</h2><p>Choose a platform with an admin panel your team can actually use.</p><h2>7. What's your budget and timeline?</h2><p>Being clear here helps your partner recommend the right scope.</p><p>Have answers ready? <a href="/contact">Let's plan your website together.</a></p>`,
  }),
];
