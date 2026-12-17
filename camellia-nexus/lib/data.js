import { cache } from "react";
import { getPublicClient } from "./supabase";
import { DEFAULT_CONTENT, DEFAULT_SERVICES, DEFAULT_PROJECTS, DEFAULT_POSTS } from "./defaults";

// All public reads. Every function falls back to built-in defaults so the site
// still renders before Supabase is connected (or if it is briefly unreachable).

const nowIso = () => new Date().toISOString();

// Clear hint for the most common setup problem (Supabase projects created after mid-2026)
function logErr(where, e) {
  if (e?.code === "42501" || /permission denied/i.test(e?.message || "")) {
    console.error(`${where}: ${e.message} → run supabase/fix-permissions.sql in the Supabase SQL Editor (see README › Troubleshooting).`);
  } else {
    console.error(`${where}:`, e?.message || e);
  }
}
const isPublished = (p) => p.status === "published" && (!p.published_at || p.published_at <= nowIso());

export const getContent = cache(async () => {
  const content = structuredClone(DEFAULT_CONTENT);
  const supabase = getPublicClient();
  if (!supabase) return content;
  try {
    const { data, error } = await supabase.from("site_content").select("key,data");
    if (error) throw error;
    for (const row of data || []) content[row.key] = { ...(content[row.key] || {}), ...row.data };
  } catch (e) {
    logErr("getContent", e);
  }
  return content;
});

export const getServices = cache(async () => {
  const supabase = getPublicClient();
  if (!supabase) return DEFAULT_SERVICES;
  try {
    const { data, error } = await supabase.from("services").select("*").eq("is_active", true).order("sort_order");
    if (error) throw error;
    return (data || []).map(normalizeService);
  } catch (e) {
    logErr("getServices", e);
    return DEFAULT_SERVICES;
  }
});

export const getService = cache(async (slug) => {
  const list = await getServices();
  return list.find((s) => s.slug === slug) || null;
});

export const getProjects = cache(async () => {
  const supabase = getPublicClient();
  if (!supabase) return DEFAULT_PROJECTS;
  try {
    const { data, error } = await supabase.from("projects").select("*").eq("is_active", true).order("sort_order");
    if (error) throw error;
    return data || [];
  } catch (e) {
    logErr("getProjects", e);
    return DEFAULT_PROJECTS;
  }
});

const POST_LIST_COLS = "id,slug,title,excerpt,cover_url,category,tags,author,featured,reading_time,published_at,updated_at,status";

export const getPosts = cache(async () => {
  const supabase = getPublicClient();
  if (!supabase) return DEFAULT_POSTS.filter(isPublished);
  try {
    const { data, error } = await supabase
      .from("posts")
      .select(POST_LIST_COLS)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .order("published_at", { ascending: false });
    if (error) throw error;
    return data || [];
  } catch (e) {
    logErr("getPosts", e);
    return DEFAULT_POSTS.filter(isPublished);
  }
});

export const getPost = cache(async (slug) => {
  const supabase = getPublicClient();
  if (!supabase) return DEFAULT_POSTS.find((p) => p.slug === slug && isPublished(p)) || null;
  try {
    const { data, error } = await supabase
      .from("posts")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .lte("published_at", nowIso())
      .maybeSingle();
    if (error) throw error;
    return data;
  } catch (e) {
    logErr("getPost", e);
    return null;
  }
});

// Pages SEO overrides: { "/path": { meta_title, … } }
export const getSeoOverrides = cache(async () => {
  const supabase = getPublicClient();
  if (!supabase) return {};
  try {
    const { data, error } = await supabase.from("seo_pages").select("path,data");
    if (error) throw error;
    return Object.fromEntries((data || []).map((r) => [r.path, r.data || {}]));
  } catch (e) {
    // Table not created yet (older schema) → no overrides, site keeps working
    if (!/relation .* does not exist|Could not find the table/i.test(e.message || "")) logErr("getSeoOverrides", e);
    return {};
  }
});

// Back-compat for the home page & /api/content
export async function getSiteData() {
  const [content, services, projects, posts] = await Promise.all([getContent(), getServices(), getProjects(), getPosts()]);
  return { content, services, projects, posts };
}

function normalizeService(s) {
  return {
    ...s,
    icon: s.icon || "Sparkles",
    features: Array.isArray(s.features) ? s.features : [],
    faq: Array.isArray(s.faq) ? s.faq : [],
    seo: s.seo || {},
  };
}
