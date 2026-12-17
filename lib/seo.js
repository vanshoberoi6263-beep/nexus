// SEO helpers: Next.js Metadata objects + schema.org JSON-LD builders.
import { stripHtml } from "./sanitize";

export function siteUrl(seo) {
  const u = (seo?.site_url || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").trim();
  return u.replace(/\/+$/, "");
}

const yes = (v) => v === true || v === "true" || v === "1" || v === "yes";

/**
 * Build a Next.js Metadata object.
 * page: { title, description, image, path, type, noindex, keywords, canonical, publishedTime, modifiedTime, authors }
 */
export function buildMetadata(content, page = {}) {
  const seo = content.seo || {};
  const site = content.site || {};
  const base = siteUrl(seo);
  const title = page.title || seo.default_title || site.company_name;
  const description = (page.description || seo.default_description || "").slice(0, 300);
  const image = page.image || seo.og_image || `${base}/og-default.png`;
  const url = page.canonical || `${base}${page.path || "/"}`;
  const indexable = yes(seo.allow_indexing ?? "true") && !page.noindex;
  const keywords = [...(page.keywords || []), ...(Array.isArray(seo.keywords) ? seo.keywords : [])].filter(Boolean);

  return {
    title: page.absoluteTitle ? { absolute: page.absoluteTitle } : title,
    description,
    keywords: keywords.length ? [...new Set(keywords)] : undefined,
    alternates: { canonical: url },
    robots: indexable
      ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
      : { index: false, follow: false },
    openGraph: {
      type: page.type || "website",
      url,
      title: page.ogTitle || title,
      description,
      siteName: site.company_name,
      locale: seo.locale || "en_IN",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      ...(page.publishedTime ? { publishedTime: page.publishedTime } : {}),
      ...(page.modifiedTime ? { modifiedTime: page.modifiedTime } : {}),
      ...(page.authors ? { authors: page.authors } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: page.ogTitle || title,
      description,
      images: [image],
      ...(seo.twitter_handle ? { site: seo.twitter_handle, creator: seo.twitter_handle } : {}),
    },
  };
}

/** Per-item SEO (posts/services) merged over sensible defaults. */
export function itemMeta(item, fallback) {
  const s = item.seo || {};
  return {
    title: s.meta_title || fallback.title,
    absoluteTitle: s.meta_title ? s.meta_title : undefined,
    description: s.meta_description || fallback.description,
    image: s.og_image || fallback.image,
    keywords: (s.keywords || "").split(",").map((k) => k.trim()).filter(Boolean),
    canonical: s.canonical || undefined,
    noindex: yes(s.noindex),
  };
}

/* ------------------------------ JSON-LD ------------------------------ */

export function organizationLd(content) {
  const seo = content.seo || {};
  const site = content.site || {};
  const c = content.contact || {};
  const base = siteUrl(seo);
  const address = seo.address_city || seo.address_street
    ? {
        "@type": "PostalAddress",
        streetAddress: seo.address_street || undefined,
        addressLocality: seo.address_city || undefined,
        addressRegion: seo.address_region || undefined,
        postalCode: seo.address_postal || undefined,
        addressCountry: seo.address_country || undefined,
      }
    : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${base}/#organization`,
    name: site.company_name,
    legalName: seo.org_legal_name || site.company_name,
    url: base,
    logo: seo.org_logo || site.logo_url || `${base}/icon.svg`,
    slogan: site.tagline,
    description: seo.default_description,
    email: c.email || undefined,
    telephone: c.phone || undefined,
    foundingDate: seo.org_founded || undefined,
    address,
    sameAs: (seo.social_links || []).filter(Boolean),
    contactPoint: c.phone || c.email
      ? [{ "@type": "ContactPoint", contactType: "customer service", telephone: c.phone || undefined, email: c.email || undefined, availableLanguage: ["English", "Hindi"] }]
      : undefined,
  };
}

export function websiteLd(content) {
  const base = siteUrl(content.seo);
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${base}/#website`,
    url: base,
    name: content.site?.company_name,
    publisher: { "@id": `${base}/#organization` },
    inLanguage: "en",
  };
}

export function breadcrumbLd(content, items) {
  const base = siteUrl(content.seo);
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${base}${it.path}` })),
  };
}

export function serviceLd(content, s) {
  const base = siteUrl(content.seo);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.seo?.meta_description || s.description,
    serviceType: s.title,
    url: `${base}/services/${s.slug}`,
    image: s.cover_url || undefined,
    provider: { "@id": `${base}/#organization` },
    areaServed: content.seo?.address_country || "IN",
  };
}

export function articleLd(content, p) {
  const base = siteUrl(content.seo);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.seo?.meta_description || p.excerpt,
    image: p.seo?.og_image || p.cover_url || undefined,
    datePublished: p.published_at,
    dateModified: p.updated_at || p.published_at,
    author: { "@type": "Person", name: p.author },
    publisher: { "@id": `${base}/#organization` },
    mainEntityOfPage: `${base}/blog/${p.slug}`,
    keywords: (p.tags || []).join(", ") || undefined,
    articleSection: p.category,
    wordCount: stripHtml(p.content_html).split(" ").length,
  };
}

export function faqLd(items) {
  const list = (items || []).filter((f) => f.q && f.a);
  if (!list.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: list.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

/** Parse admin-entered custom JSON-LD safely (returns null if invalid). */
export function customLd(text) {
  if (!text || !String(text).trim()) return null;
  try { return JSON.parse(text); } catch { return null; }
}
