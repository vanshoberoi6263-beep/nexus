import { getContent } from "@/lib/data";
import { siteUrl } from "@/lib/seo";

export const revalidate = 3600;

// /robots.txt — follows Admin → SEO (indexing switch) and Tracking & Sitemap (extra blocked paths)
export default async function robots() {
  const content = await getContent();
  const base = siteUrl(content.seo);
  const allow = String(content.seo?.allow_indexing ?? "true") === "true";
  const extra = (content.sitemap?.robots_disallow || []).filter((p) => /^\/[^\s]*$/.test(p));
  return {
    rules: allow
      ? [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", ...extra] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
