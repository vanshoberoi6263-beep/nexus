// Server helper: final SEO (metadata + effective values) for any public URL.
import { getContent, getSeoOverrides } from "./data";
import { effective, toMetadata, staticPages, finalSchema } from "./seo-engine";
import { siteUrl } from "./seo";

/**
 * @param path   URL path, e.g. "/blog/my-post"
 * @param page   page model from seo-engine (servicePage/postPage); static pages are looked up automatically
 */
export async function seoFor(path, page) {
  const [content, overrides] = await Promise.all([getContent(), getSeoOverrides()]);
  const model = page || staticPages(content).find((p) => p.path === path) || {
    path, section: "Custom", name: path, defaults: { title: path, description: "", image: "", type: "website" },
  };
  const ov = overrides[path] || {};
  const eff = effective(model, ov, content);
  const url = `${siteUrl(content.seo)}${path}`;
  return { content, eff, ov, metadata: toMetadata(eff, url, content), schema: (auto) => finalSchema(auto, eff) };
}
