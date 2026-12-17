// The SEO engine — shared by the public site and the admin panel so that what
// you preview in /admin is exactly what Google sees.
//
// Precedence for every field:  Pages SEO override  >  post/service SEO  >  defaults
import { stripHtml } from "./sanitize";

export const SECTIONS = ["Pages", "Services", "Blog", "Custom"];
const yes = (v) => v === true || v === "true";
const clean = (v) => (v == null ? "" : String(v).trim());

/* ------------------------------------------------------------------ */
/* Every URL on the site, with its default SEO                          */
/* ------------------------------------------------------------------ */
export function staticPages(content) {
  const sp = content.seo_pages || {};
  const seo = content.seo || {};
  const page = (path, name, title, description, image, absolute = false) => ({
    path, section: "Pages", name, status: "published",
    defaults: { title: title || name, absolute, description: description || seo.default_description || "", image: image || "", type: "website" },
  });
  return [
    page("/", "Home", sp.home_title || seo.default_title, sp.home_description, sp.home_og_image, true),
    page("/services", "Services", sp.services_title || "Services", sp.services_description, sp.services_og_image),
    page("/about", "About", sp.about_title || "About Us", sp.about_description, sp.about_og_image),
    page("/blog", "Blog", sp.blog_title || "Blog", sp.blog_description, sp.blog_og_image),
    page("/contact", "Contact", sp.contact_title || "Contact Us", sp.contact_description, sp.contact_og_image),
  ];
}

export function servicePage(s) {
  const legacy = s.seo || {};
  return {
    path: `/services/${s.slug}`, section: "Services", name: s.title, id: s.id,
    status: s.is_active === false ? "hidden" : "published",
    html: s.content_html || "", cover: s.cover_url || "", updated_at: s.updated_at,
    defaults: {
      title: legacy.meta_title || s.title, absolute: !!legacy.meta_title,
      description: legacy.meta_description || s.description || "",
      image: legacy.og_image || s.cover_url || "", type: "website",
      focus_keyword: legacy.focus_keyword || "", noindex: yes(legacy.noindex), canonical: legacy.canonical || "",
    },
  };
}

export function postPage(p) {
  const legacy = p.seo || {};
  const live = p.status === "published" && (!p.published_at || new Date(p.published_at) <= new Date());
  return {
    path: `/blog/${p.slug}`, section: "Blog", name: p.title, id: p.id,
    status: live ? "published" : p.status === "published" ? "scheduled" : "draft",
    html: p.content_html || "", cover: p.cover_url || "", updated_at: p.updated_at,
    defaults: {
      title: legacy.meta_title || p.title, absolute: !!legacy.meta_title,
      description: legacy.meta_description || p.excerpt || "",
      image: legacy.og_image || p.cover_url || "", type: "article",
      focus_keyword: legacy.focus_keyword || "", noindex: yes(legacy.noindex), canonical: legacy.canonical || "",
    },
  };
}

/** Collect all pages. `overrides` = { [path]: data } so custom (added) pages appear too. */
export function collectPages(content, services, posts, overrides = {}) {
  const list = [...staticPages(content), ...services.map(servicePage), ...posts.map(postPage)];
  const known = new Set(list.map((p) => p.path));
  for (const path of Object.keys(overrides)) {
    if (!known.has(path)) {
      list.push({ path, section: "Custom", name: overrides[path].label || path, status: "published", defaults: { title: path, absolute: false, description: "", image: "", type: "website" } });
    }
  }
  return list;
}

/* ------------------------------------------------------------------ */
/* Effective (final) SEO for one page                                   */
/* ------------------------------------------------------------------ */
export function effective(page, ov = {}, content) {
  const seo = content.seo || {};
  const tpl = seo.title_template || `%s | ${content.site?.company_name || ""}`;
  const d = page.defaults;
  const defaultFinalTitle = d.absolute ? d.title : tpl.replace("%s", d.title);
  const title = clean(ov.meta_title) || defaultFinalTitle;
  const description = clean(ov.meta_description) || d.description;
  const noindex = ov.robots_index ? ov.robots_index === "noindex" : !!d.noindex;
  const nofollow = ov.robots_follow === "nofollow";
  return {
    title,
    defaultFinalTitle,
    description,
    defaultDescription: d.description,
    canonical: clean(ov.canonical) || d.canonical || "",
    focus_keyword: clean(ov.focus_keyword) || d.focus_keyword || "",
    noindex,
    nofollow,
    robots: {
      noarchive: yes(ov.noarchive), nosnippet: yes(ov.nosnippet), noimageindex: yes(ov.noimageindex),
      max_image_preview: ov.max_image_preview || "large",
      max_snippet: ov.max_snippet === "" || ov.max_snippet == null ? -1 : Number(ov.max_snippet),
    },
    og: {
      title: clean(ov.og_title) || title,
      description: clean(ov.og_description) || description,
      image: clean(ov.og_image) || d.image || seo.og_image || "/og-default.png",
      isDefault: !clean(ov.og_image) && !d.image && !seo.og_image,
      type: ov.og_type || d.type || "website",
    },
    twitter: {
      card: ov.twitter_card || "summary_large_image",
      title: clean(ov.twitter_title) || clean(ov.og_title) || title,
      description: clean(ov.twitter_description) || clean(ov.og_description) || description,
    },
    schema: { preset: ov.schema_preset || "auto", custom: ov.schema_custom || "" },
    sitemap: {
      include: ov.sitemap_include ? ov.sitemap_include === "true" : true,
      priority: ov.sitemap_priority || "",
      changefreq: ov.sitemap_changefreq || "",
    },
    image_alts: ov.image_alts || {},
  };
}

/* ------------------------------------------------------------------ */
/* Images on a page (for the alt-text editor & audit)                   */
/* ------------------------------------------------------------------ */
export function pageImages(page, alts = {}) {
  const out = [];
  const seen = new Set();
  if (page.cover) {
    seen.add(page.cover);
    out.push({ src: page.cover, where: "Cover image", alt: alts[page.cover] ?? page.name, original: page.name, overridden: page.cover in alts });
  }
  const re = /<img\b[^>]*>/gi;
  for (const tag of String(page.html || "").match(re) || []) {
    const src = (tag.match(/\ssrc="([^"]+)"/i) || [])[1];
    if (!src || seen.has(src)) continue;
    seen.add(src);
    const original = ((tag.match(/\salt="([^"]*)"/i) || [])[1] || "").trim();
    out.push({ src, where: "In content", alt: alts[src] ?? original, original, overridden: src in alts });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Checks (used by the list badges and the audit)                       */
/* ------------------------------------------------------------------ */
export function checkPage(page, eff, { dupTitles = new Set(), dupDescs = new Set() } = {}) {
  const c = [];
  const add = (level, msg) => c.push({ level, msg });
  const t = eff.title.length, dl = eff.description.length;
  if (!t) add("error", "Missing meta title");
  else if (t < 30) add("warn", `Title is short (${t} chars, aim 30–60)`);
  else if (t > 60) add("warn", `Title is long (${t} chars) — Google may cut it off`);
  if (!dl) add("error", "Missing meta description");
  else if (dl < 70) add("warn", `Description is short (${dl} chars, aim 70–160)`);
  else if (dl > 160) add("warn", `Description is long (${dl} chars)`);
  if (dupTitles.has(eff.title.toLowerCase())) add("error", "Duplicate title — another page uses the same title");
  if (eff.description && dupDescs.has(eff.description.toLowerCase())) add("warn", "Duplicate description — another page uses it too");
  if (eff.og.isDefault) add("info", "Uses the default share image");
  const imgs = pageImages(page, eff.image_alts);
  const noAlt = imgs.filter((i) => !String(i.alt || "").trim()).length;
  if (noAlt) add("error", `${noAlt} image${noAlt > 1 ? "s" : ""} without alt text`);
  if (page.html !== undefined && page.section !== "Pages" && page.section !== "Custom") {
    const words = stripHtml(page.html).split(" ").filter(Boolean).length;
    if (words < 300) add("warn", `Thin content (${words} words, aim 300+)`);
    const h2 = (page.html.match(/<h2/gi) || []).length;
    if (h2 < 2) add("info", `Only ${h2} H2 subheading${h2 === 1 ? "" : "s"}`);
    const kw = eff.focus_keyword.toLowerCase();
    if (!kw) add("info", "No focus keyword set");
    else {
      if (!eff.title.toLowerCase().includes(kw)) add("warn", "Focus keyword not in the title");
      if (!eff.description.toLowerCase().includes(kw)) add("info", "Focus keyword not in the description");
    }
  }
  if (eff.noindex) add("info", "Hidden from Google (noindex)");
  if (eff.canonical) add("info", `Canonical points to ${eff.canonical}`);
  const weights = { error: 25, warn: 10, info: 0 };
  const score = Math.max(0, 100 - c.reduce((s, x) => s + weights[x.level], 0));
  return { checks: c, score, needsWork: c.some((x) => x.level !== "info"), imagesMissingAlt: noAlt, images: imgs.length };
}

/** Run checks across all pages (with duplicate detection). */
export function auditAll(pages, overrides, content) {
  const effs = pages.map((p) => effective(p, overrides[p.path], content));
  const count = (arr) => arr.reduce((m, v) => (v ? m.set(v, (m.get(v) || 0) + 1) : m), new Map());
  const live = pages.map((p, i) => (p.status === "published" && !effs[i].noindex ? i : -1)).filter((i) => i >= 0);
  const tc = count(live.map((i) => effs[i].title.toLowerCase()));
  const dc = count(live.map((i) => effs[i].description.toLowerCase()));
  const dupTitles = new Set([...tc].filter(([, n]) => n > 1).map(([k]) => k));
  const dupDescs = new Set([...dc].filter(([, n]) => n > 1).map(([k]) => k));
  return pages.map((p, i) => {
    const isLive = live.includes(i);
    const r = checkPage(p, effs[i], isLive ? { dupTitles, dupDescs } : {});
    return { page: p, eff: effs[i], ...r };
  });
}

/* ------------------------------------------------------------------ */
/* Next.js metadata from the effective SEO                              */
/* ------------------------------------------------------------------ */
export function toMetadata(eff, url, content) {
  const robots = eff.noindex || eff.nofollow
    ? { index: !eff.noindex, follow: !eff.nofollow }
    : {
        index: true, follow: true,
        ...(eff.robots.noarchive ? { noarchive: true } : {}),
        ...(eff.robots.nosnippet ? { nosnippet: true } : {}),
        ...(eff.robots.noimageindex ? { noimageindex: true } : {}),
        googleBot: {
          index: true, follow: true,
          "max-image-preview": eff.robots.max_image_preview,
          "max-snippet": Number.isFinite(eff.robots.max_snippet) ? eff.robots.max_snippet : -1,
        },
      };
  const siteIndexable = String(content.seo?.allow_indexing ?? "true") === "true";
  return {
    title: { absolute: eff.title },
    description: eff.description,
    alternates: { canonical: eff.canonical || url },
    robots: siteIndexable ? robots : { index: false, follow: false },
    openGraph: {
      type: eff.og.type, url, title: eff.og.title, description: eff.og.description,
      siteName: content.site?.company_name, locale: content.seo?.locale || "en_IN",
      ...(eff.og.image ? { images: [{ url: eff.og.image, width: 1200, height: 630, alt: eff.og.title }] } : {}),
    },
    twitter: {
      card: eff.twitter.card, title: eff.twitter.title, description: eff.twitter.description,
      ...(eff.og.image ? { images: [eff.og.image] } : {}),
      ...(content.seo?.twitter_handle ? { site: content.seo.twitter_handle, creator: content.seo.twitter_handle } : {}),
    },
  };
}

/** Final JSON-LD list for a page: auto schema (unless turned off) + custom schema. */
export function finalSchema(auto, eff) {
  const list = eff.schema.preset === "none" ? [] : [...auto];
  const raw = String(eff.schema.custom || "").trim();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      list.push(...(Array.isArray(parsed) ? parsed : [parsed]));
    } catch {
      /* invalid custom JSON is ignored (the admin shows an error) */
    }
  }
  return list.filter(Boolean);
}
