// Server-only helpers for the admin SEO screens.
import { DEFAULT_CONTENT } from "./defaults";
import { collectPages, effective, auditAll } from "./seo-engine";
import { stripHtml } from "./sanitize";
import { siteUrl } from "./seo";

/** Load everything the SEO tools need (including drafts and hidden services). */
export async function loadSeoData(db) {
  const [c, s, p, o] = await Promise.all([
    db.from("site_content").select("key,data"),
    db.from("services").select("*").order("sort_order"),
    db.from("posts").select("*").order("published_at", { ascending: false, nullsFirst: true }),
    db.from("seo_pages").select("path,data,updated_at"),
  ]);
  for (const r of [c, s, p]) if (r.error) throw r.error;
  if (o.error && !/does not exist|Could not find the table/i.test(o.error.message)) throw o.error;
  if (o.error) throw new Error("The SEO tables are missing — run supabase/schema.sql again (it's safe to re-run).");

  const content = structuredClone(DEFAULT_CONTENT);
  for (const row of c.data || []) content[row.key] = { ...(content[row.key] || {}), ...row.data };
  const overrides = Object.fromEntries((o.data || []).map((r) => [r.path, r.data || {}]));
  const overrideTimes = Object.fromEntries((o.data || []).map((r) => [r.path, r.updated_at]));
  const pages = collectPages(content, s.data || [], p.data || [], overrides);
  return { content, overrides, overrideTimes, pages, base: siteUrl(content.seo) };
}

const hasValue = (ov) => !!ov && Object.entries(ov).some(([k, v]) => k !== "label" && (typeof v === "object" ? v && Object.keys(v).length : String(v ?? "").trim() !== ""));

/** Rows for the Pages SEO list. */
export function pageRows({ content, overrides, overrideTimes, pages }) {
  return auditAll(pages, overrides, content).map(({ page, eff, checks, score, needsWork }) => ({
    path: page.path,
    section: page.section,
    name: page.name,
    status: page.status,
    title: eff.title,
    description: eff.description,
    titleLen: eff.title.length,
    descLen: eff.description.length,
    edited: hasValue(overrides[page.path]),
    noindex: eff.noindex,
    needsWork,
    score,
    topIssue: (checks.find((x) => x.level === "error") || checks.find((x) => x.level === "warn"))?.msg || "",
    updated_at: overrideTimes[page.path] || page.updated_at || null,
  }));
}

/* ------------------------------- Overrides ------------------------------- */
const ENUMS = {
  robots_index: ["", "index", "noindex"],
  robots_follow: ["", "follow", "nofollow"],
  max_image_preview: ["", "large", "standard", "none"],
  og_type: ["", "website", "article", "profile"],
  twitter_card: ["", "summary_large_image", "summary"],
  schema_preset: ["auto", "none"],
  sitemap_include: ["", "true", "false"],
  sitemap_changefreq: ["", "always", "hourly", "daily", "weekly", "monthly", "yearly", "never"],
};
const TEXT = { meta_title: 200, meta_description: 400, focus_keyword: 100, og_title: 200, og_description: 400, twitter_title: 200, twitter_description: 400, label: 120 };
const URLS = ["canonical", "og_image"];
const BOOLS = ["noarchive", "nosnippet", "noimageindex"];

/** Validate and clean an override object. Throws Error with a friendly message. */
export function cleanOverride(input = {}) {
  const out = {};
  for (const [k, max] of Object.entries(TEXT)) if (input[k] != null) out[k] = String(input[k]).trim().slice(0, max);
  for (const k of URLS) {
    const v = String(input[k] ?? "").trim();
    if (!v) { out[k] = ""; continue; }
    if (!/^https?:\/\/\S+$/i.test(v) && !(k === "canonical" && /^\/\S*$/.test(v))) throw new Error(`${k === "canonical" ? "Canonical URL" : "Share image"} must be a full https:// address`);
    out[k] = v.slice(0, 500);
  }
  for (const [k, allowed] of Object.entries(ENUMS)) {
    const v = String(input[k] ?? "");
    out[k] = allowed.includes(v) ? v : allowed[0];
  }
  for (const k of BOOLS) out[k] = input[k] === true || input[k] === "true" ? "true" : "";
  const ms = String(input.max_snippet ?? "").trim();
  out.max_snippet = ms === "" ? "" : String(Math.max(-1, Number.parseInt(ms, 10) || -1));
  const pr = String(input.sitemap_priority ?? "").trim();
  out.sitemap_priority = pr === "" ? "" : String(Math.min(1, Math.max(0, Number(pr) || 0)).toFixed(1));
  const sc = String(input.schema_custom ?? "").trim();
  if (sc) {
    try { JSON.parse(sc); } catch { throw new Error("Custom schema isn't valid JSON — fix it or clear the box."); }
  }
  out.schema_custom = sc.slice(0, 20000);
  const alts = {};
  if (input.image_alts && typeof input.image_alts === "object") {
    for (const [src, alt] of Object.entries(input.image_alts).slice(0, 300)) alts[String(src).slice(0, 1000)] = String(alt ?? "").slice(0, 250);
  }
  out.image_alts = alts;
  // drop empties so "edited" means something
  return Object.fromEntries(Object.entries(out).filter(([k, v]) => (typeof v === "object" ? Object.keys(v).length : v !== "" && !(k === "schema_preset" && v === "auto"))));
}

/* -------------------------------- Keywords -------------------------------- */
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** How well a page targets a keyword, plus other pages competing for it. */
export function analyseKeyword(kw, targetPath, data) {
  const k = String(kw || "").toLowerCase().trim();
  const page = data.pages.find((p) => p.path === targetPath);
  const competing = [];
  for (const p of data.pages) {
    if (p.path === targetPath || p.status !== "published") continue;
    const e = effective(p, data.overrides[p.path], data.content);
    if (e.title.toLowerCase().includes(k) || e.focus_keyword.toLowerCase() === k) competing.push({ path: p.path, name: p.name });
  }
  if (!page) return { found: false, checks: [], score: 0, competing };
  const e = effective(page, data.overrides[page.path], data.content);
  const text = stripHtml(page.html || "").toLowerCase();
  const words = text ? text.split(" ").length : 0;
  const count = k ? (text.match(new RegExp(`\\b${esc(k)}\\b`, "g")) || []).length : 0;
  const kwWords = k.split(/\s+/).length || 1;
  const density = words ? +((count * kwWords * 100) / words).toFixed(2) : 0;
  const h2s = (String(page.html || "").match(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi) || []).map((h) => h.replace(/<[^>]+>/g, "").toLowerCase());
  const slug = page.path.replace(/[-/]/g, " ").toLowerCase();
  const checks = [
    { ok: e.title.toLowerCase().includes(k), label: "In the meta title" },
    { ok: e.description.toLowerCase().includes(k), label: "In the meta description" },
    { ok: slug.includes(k), label: "In the URL" },
    { ok: String(page.name || "").toLowerCase().includes(k), label: "In the page heading (H1)" },
    { ok: h2s.some((h) => h.includes(k)), label: "In a subheading (H2/H3)" },
    { ok: text.slice(0, 700).includes(k), label: "In the first paragraph" },
    { ok: page.section === "Pages" || (density >= 0.5 && density <= 2.5), label: page.section === "Pages" ? "Density (n/a for main pages)" : `Density ${density}% (aim 0.5–2.5%)` },
    { ok: !competing.length, label: competing.length ? `${competing.length} other page(s) target it too` : "No other pages compete for it" },
  ];
  return {
    found: true, name: page.name, title: e.title, count, density, words,
    checks, score: Math.round((checks.filter((c) => c.ok).length / checks.length) * 100), competing,
  };
}
