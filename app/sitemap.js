import { getContent, getServices, getPosts, getSeoOverrides } from "@/lib/data";
import { siteUrl } from "@/lib/seo";
import { collectPages, effective } from "@/lib/seo-engine";

export const revalidate = 3600;

const PRIORITY = { Pages: 0.8, Services: 0.8, Blog: 0.6, Custom: 0.5 };
const FREQ = { Pages: "monthly", Services: "monthly", Blog: "monthly", Custom: "monthly" };

// /sitemap.xml — built from every page, honouring Pages SEO (noindex,
// "include in sitemap", priority, change frequency) and Sitemap settings.
export default async function sitemap() {
  const [content, services, posts, overrides] = await Promise.all([getContent(), getServices(), getPosts(), getSeoOverrides()]);
  const base = siteUrl(content.seo);
  const sm = content.sitemap || {};
  const on = (v) => String(v ?? "true") === "true";
  const exclude = new Set((sm.exclude_paths || []).map((p) => p.replace(/\/+$/, "") || "/"));
  const now = new Date();

  return collectPages(content, services, posts, overrides)
    .filter((p) => p.status === "published")
    .filter((p) => (p.section === "Pages" ? on(sm.include_pages) : p.section === "Services" ? on(sm.include_services) : p.section === "Blog" ? on(sm.include_blog) : true))
    .map((p) => ({ p, eff: effective(p, overrides[p.path], content) }))
    .filter(({ p, eff }) => !eff.noindex && eff.sitemap.include && !exclude.has(p.path) && !eff.canonical)
    .filter(({ p, eff }) => p.section !== "Custom" || overrides[p.path]?.sitemap_include === "true")
    .map(({ p, eff }) => ({
      url: `${base}${p.path === "/" ? "" : p.path}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : now,
      changeFrequency: eff.sitemap.changefreq || (p.path === "/" || p.path === "/blog" ? "weekly" : FREQ[p.section]),
      priority: eff.sitemap.priority ? Number(eff.sitemap.priority) : p.path === "/" ? 1 : PRIORITY[p.section],
    }));
}
