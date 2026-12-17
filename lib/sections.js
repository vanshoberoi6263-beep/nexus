// Every editable settings/content block. The admin builds its forms from this.
// type: text | textarea | image | link | number | toggle | select | strings | objects
// group: which admin page shows it (home | seo | settings)

const seoPage = (key, label) => [
  { name: `${key}_title`, label: `${label} – meta title`, type: "text", max: 60 },
  { name: `${key}_description`, label: `${label} – meta description`, type: "textarea", max: 160 },
  { name: `${key}_og_image`, label: `${label} – social share image (1200×630)`, type: "image" },
];

export const SECTION_SCHEMAS = {
  /* ---------------- Home page ---------------- */
  hero: {
    group: "home", label: "Hero", icon: "Sparkles",
    fields: [
      { name: "badge", label: "Small badge", type: "text" },
      { name: "title_line1", label: "Headline – line 1", type: "text" },
      { name: "title_highlight", label: "Headline – highlighted words", type: "text" },
      { name: "title_line2", label: "Headline – line 2", type: "text" },
      { name: "subtitle", label: "Subtitle", type: "textarea" },
      { name: "cta_primary_text", label: "Main button text", type: "text" },
      { name: "cta_primary_link", label: "Main button link", type: "link" },
      { name: "cta_secondary_text", label: "Second button text", type: "text" },
      { name: "cta_secondary_link", label: "Second button link", type: "link" },
      { name: "image_url", label: "Hero main image", type: "image" },
      { name: "image_2_url", label: "Hero second (small) image", type: "image" },
      { name: "pills", label: "Feature pills", type: "strings" },
    ],
  },
  marquee: { group: "home", label: "Scrolling ribbons", icon: "Waves", fields: [{ name: "items", label: "Words", type: "strings" }] },
  showcase: {
    group: "home", label: "Zoom photo scene", icon: "Maximize2",
    fields: [
      { name: "eyebrow", label: "Small label", type: "text" },
      { name: "title", label: "Big title (before zoom)", type: "text" },
      { name: "image_url", label: "Photo that zooms to full screen", type: "image" },
      { name: "overlay_title", label: "Title on the photo", type: "text" },
      { name: "overlay_text", label: "Text on the photo", type: "textarea" },
    ],
  },
  statement: {
    group: "home", label: "Big statement scene", icon: "Type",
    fields: [
      { name: "lines", label: "Lines (one appears at a time)", type: "strings" },
      { name: "caption", label: "Caption under the last line", type: "text" },
    ],
  },
  why: {
    group: "home", label: "Why us (bento grid)", icon: "LayoutGrid",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "subtitle", label: "Subtitle", type: "text" },
      { name: "image_url", label: "Big card image", type: "image" },
      { name: "items", label: "Cards (first 4 are shown)", type: "objects", fields: [
        { name: "title", label: "Card title", type: "text" },
        { name: "body", label: "Card text", type: "textarea" },
      ] },
    ],
  },
  about: {
    group: "home", label: "About", icon: "Users",
    fields: [
      { name: "eyebrow", label: "Small label", type: "text" },
      { name: "title", label: "Title", type: "text" },
      { name: "body", label: "Body text", type: "textarea" },
      { name: "image_url", label: "Image", type: "image" },
      { name: "stats", label: "Stats", type: "objects", fields: [
        { name: "value", label: "Value (e.g. 120+)", type: "text" },
        { name: "label", label: "Label", type: "text" },
      ] },
    ],
  },
  process: {
    group: "home", label: "Process steps", icon: "Workflow",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "steps", label: "Steps", type: "objects", fields: [
        { name: "title", label: "Step title", type: "text" },
        { name: "body", label: "Step text", type: "textarea" },
      ] },
    ],
  },
  tech: {
    group: "home", label: "Tech stack ticker", icon: "Cpu",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "items", label: "Technologies", type: "strings" },
    ],
  },
  faq: {
    group: "home", label: "FAQ", icon: "HelpCircle",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "items", label: "Questions", type: "objects", fields: [
        { name: "q", label: "Question", type: "text" },
        { name: "a", label: "Answer", type: "textarea" },
      ] },
    ],
  },
  blog_home: {
    group: "home", label: "Latest blog block", icon: "Newspaper",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "subtitle", label: "Subtitle", type: "text" },
    ],
  },
  cta: {
    group: "home", label: "Call to action", icon: "Megaphone",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "subtitle", label: "Subtitle", type: "text" },
      { name: "button_text", label: "Button text", type: "text" },
      { name: "button_link", label: "Button link", type: "link" },
    ],
  },

  /* ---------------- Settings ---------------- */
  site: {
    group: "settings", label: "Brand & site", icon: "Palette",
    fields: [
      { name: "company_name", label: "Company name", type: "text" },
      { name: "tagline", label: "Tagline", type: "text" },
      { name: "announcement", label: "Top announcement bar (empty = hidden)", type: "text" },
      { name: "logo_url", label: "Logo image (empty = built-in logo)", type: "image" },
      { name: "footer_text", label: "Footer text", type: "textarea" },
    ],
  },
  contact: {
    group: "settings", label: "Contact details", icon: "Phone",
    fields: [
      { name: "title", label: "Contact title", type: "text" },
      { name: "subtitle", label: "Contact subtitle", type: "textarea" },
      { name: "email", label: "Email", type: "text" },
      { name: "phone", label: "Phone", type: "text" },
      { name: "whatsapp", label: "WhatsApp number (digits with country code, e.g. 919876543210)", type: "text" },
      { name: "address", label: "Address", type: "textarea" },
      { name: "hours", label: "Working hours", type: "text" },
      { name: "linkedin", label: "LinkedIn URL", type: "link" },
      { name: "map_embed_url", label: "Google Maps embed URL (Share → Embed a map → copy the src)", type: "link" },
      { name: "budgets", label: "Budget options in the form", type: "strings" },
    ],
  },

  /* ---------------- SEO ---------------- */
  seo: {
    group: "seo", label: "Global SEO", icon: "Globe",
    fields: [
      { name: "site_url", label: "Website URL (e.g. https://camellianexus.com) — used for canonical links & sitemap", type: "link" },
      { name: "title_template", label: "Title template (%s = page title)", type: "text" },
      { name: "default_title", label: "Home / default meta title", type: "text", max: 60 },
      { name: "default_description", label: "Default meta description", type: "textarea", max: 160 },
      { name: "keywords", label: "Site keywords", type: "strings" },
      { name: "og_image", label: "Default social share image (1200×630)", type: "image" },
      { name: "twitter_handle", label: "X / Twitter handle (e.g. @camellianexus)", type: "text" },
      { name: "locale", label: "Locale", type: "select", options: ["en_IN", "en_US", "en_GB", "hi_IN"] },
      { name: "allow_indexing", label: "Allow search engines to index the site", type: "toggle" },
      { name: "google_verification", label: "Google Search Console verification code", type: "text" },
      { name: "bing_verification", label: "Bing Webmaster verification code", type: "text" },
    ],
  },
  tracking: {
    group: "tracking", label: "Tracking codes", icon: "Activity",
    fields: [
      { name: "ga4_id", label: "Google Analytics 4 — Measurement ID (G-XXXXXXX)", type: "text", pattern: "^G-[A-Z0-9]{4,15}$" },
      { name: "gtm_id", label: "Google Tag Manager — Container ID (GTM-XXXXXX)", type: "text", pattern: "^GTM-[A-Z0-9]{4,12}$" },
      { name: "meta_pixel_id", label: "Meta (Facebook) Pixel ID (digits)", type: "text", pattern: "^[0-9]{8,20}$" },
      { name: "clarity_id", label: "Microsoft Clarity project ID", type: "text", pattern: "^[a-z0-9]{6,20}$" },
      { name: "hotjar_id", label: "Hotjar site ID (digits)", type: "text", pattern: "^[0-9]{5,12}$" },
    ],
  },
  sitemap: {
    group: "tracking", label: "Sitemap & robots", icon: "Map",
    fields: [
      { name: "include_pages", label: "Include main pages (home, about, services, blog, contact)", type: "toggle" },
      { name: "include_services", label: "Include service pages", type: "toggle" },
      { name: "include_blog", label: "Include blog posts", type: "toggle" },
      { name: "exclude_paths", label: "Never list these paths in the sitemap (e.g. /thank-you)", type: "strings" },
      { name: "robots_disallow", label: "Extra paths to block in robots.txt (e.g. /private)", type: "strings" },
    ],
  },
  seo_org: {
    group: "seo", label: "Business schema", icon: "Building2", storeIn: "seo",
    fields: [
      { name: "org_legal_name", label: "Legal business name", type: "text" },
      { name: "org_logo", label: "Logo for Google (square, PNG)", type: "image" },
      { name: "org_founded", label: "Founded (year)", type: "text" },
      { name: "address_street", label: "Street address", type: "text" },
      { name: "address_city", label: "City", type: "text" },
      { name: "address_region", label: "State / region", type: "text" },
      { name: "address_postal", label: "PIN / postal code", type: "text" },
      { name: "address_country", label: "Country code (e.g. IN)", type: "text" },
      { name: "social_links", label: "Social profile URLs", type: "strings" },
    ],
  },
  seo_pages: {
    group: "seo", label: "Page SEO", icon: "FileSearch",
    fields: [
      ...seoPage("home", "Home"),
      ...seoPage("services", "Services page"),
      ...seoPage("about", "About page"),
      ...seoPage("blog", "Blog page"),
      ...seoPage("contact", "Contact page"),
    ],
  },
};

// Some admin "sections" are just a different view of another stored key.
export const storageKey = (key) => SECTION_SCHEMAS[key]?.storeIn || key;
export const SECTION_KEYS = Object.keys(SECTION_SCHEMAS);
export const keysInGroup = (g) => SECTION_KEYS.filter((k) => SECTION_SCHEMAS[k].group === g);
