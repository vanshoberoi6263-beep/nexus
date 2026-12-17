import { getContent, getServices, getPosts } from "@/lib/data";
import { siteUrl } from "@/lib/seo";

export const revalidate = 3600;

// /sitemap.xml — every public page, service and published blog post
export default async function sitemap() {
  const [content, services, posts] = await Promise.all([getContent(), getServices(), getPosts()]);
  const base = siteUrl(content.seo);
  const now = new Date();
  const fixed = [
    { path: "", priority: 1, changeFrequency: "weekly" },
    { path: "/services", priority: 0.9, changeFrequency: "monthly" },
    { path: "/about", priority: 0.7, changeFrequency: "monthly" },
    { path: "/blog", priority: 0.8, changeFrequency: "weekly" },
    { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  ].map((p) => ({ url: `${base}${p.path}`, lastModified: now, changeFrequency: p.changeFrequency, priority: p.priority }));

  return [
    ...fixed,
    ...services
      .filter((s) => !(s.seo?.noindex === "true" || s.seo?.noindex === true))
      .map((s) => ({ url: `${base}/services/${s.slug}`, lastModified: s.updated_at ? new Date(s.updated_at) : now, changeFrequency: "monthly", priority: 0.8 })),
    ...posts
      .filter((p) => !(p.seo?.noindex === "true" || p.seo?.noindex === true))
      .map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date(p.updated_at || p.published_at || now), changeFrequency: "monthly", priority: 0.6 })),
  ];
}
