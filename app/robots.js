import { getContent } from "@/lib/data";
import { siteUrl } from "@/lib/seo";

export const revalidate = 3600;

// /robots.txt — follows the "Allow search engines" switch in Admin → SEO
export default async function robots() {
  const content = await getContent();
  const base = siteUrl(content.seo);
  const allow = String(content.seo?.allow_indexing ?? "true") === "true";
  return {
    rules: allow
      ? [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }]
      : [{ userAgent: "*", disallow: "/" }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
