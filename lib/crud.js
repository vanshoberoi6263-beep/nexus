import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "./auth";
import { cleanHtml, readingTime, slugify } from "./sanitize";

// Column types per table. Anything not listed is ignored (mass-assignment safe).
const T = {
  text: (v) => (v == null ? null : String(v)),
  int: (v) => Number.parseInt(v, 10) || 0,
  bool: (v) => v === true || v === "true",
  html: (v) => cleanHtml(v),
  json: (v) => (v == null ? null : typeof v === "string" ? JSON.parse(v) : v),
  array: (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((x) => String(x).trim()).filter(Boolean),
  date: (v) => (v ? new Date(v).toISOString() : null),
};

const SCHEMAS = {
  services: {
    base: "/services",
    order: "sort_order",
    cols: {
      title: T.text, slug: T.text, description: T.text, emoji: T.text, icon: T.text, color: T.text,
      image_url: T.text, cover_url: T.text, content_html: T.html, features: T.json, faq: T.json, seo: T.json,
      sort_order: T.int, is_active: T.bool,
    },
    prepare(row, isNew) {
      if (isNew || "slug" in row) row.slug = slugify(row.slug || row.title);
      row.updated_at = new Date().toISOString();
      return row;
    },
    paths: (r) => ["/services", r?.slug ? `/services/${r.slug}` : null],
  },
  projects: {
    order: "sort_order",
    cols: { title: T.text, category: T.text, image_url: T.text, link: T.text, color: T.text, sort_order: T.int, is_active: T.bool },
    paths: () => [],
  },
  posts: {
    base: "/blog",
    order: "published_at",
    desc: true,
    listCols: "id,slug,title,excerpt,cover_url,category,tags,author,status,featured,reading_time,published_at,updated_at,created_at,seo",
    cols: {
      title: T.text, slug: T.text, excerpt: T.text, content_html: T.html, cover_url: T.text, category: T.text,
      tags: T.array, author: T.text, status: T.text, featured: T.bool, published_at: T.date, seo: T.json,
    },
    prepare(row, isNew) {
      if (isNew || "slug" in row) row.slug = slugify(row.slug || row.title);
      if ("content_html" in row) row.reading_time = readingTime(row.content_html);
      if (row.status && !["draft", "published"].includes(row.status)) row.status = "draft";
      if (row.status === "published" && !row.published_at) row.published_at = new Date().toISOString();
      row.updated_at = new Date().toISOString();
      return row;
    },
    paths: (r) => ["/blog", r?.slug ? `/blog/${r.slug}` : null],
  },
};

/**
 * A URL changed: keep old links working and keep its SEO settings.
 *  • adds a 301 redirect old → new (and repoints existing redirects to avoid chains)
 *  • moves the Pages SEO override to the new URL
 * Failures here never block the save (e.g. older database without the SEO tables).
 */
async function onSlugChange(db, oldPath, newPath) {
  try {
    await db.from("redirects").update({ destination: newPath }).eq("destination", oldPath);
    await db.from("redirects").delete().eq("source", newPath); // the new URL must not redirect away
    await db.from("redirects").upsert(
      { source: oldPath, destination: newPath, code: 301, enabled: true, note: "Automatic — URL changed" },
      { onConflict: "source" }
    );
    const { data: ov } = await db.from("seo_pages").select("data").eq("path", oldPath).maybeSingle();
    if (ov) {
      await db.from("seo_pages").upsert({ path: newPath, data: ov.data, updated_at: new Date().toISOString() });
      await db.from("seo_pages").delete().eq("path", oldPath);
    }
  } catch (e) {
    console.error("onSlugChange:", e.message);
  }
}

function pick(table, body) {
  const { cols } = SCHEMAS[table];
  const out = {};
  for (const [col, fn] of Object.entries(cols)) {
    if (!(col in body)) continue;
    out[col] = fn(body[col]);
  }
  return out;
}

function friendly(error) {
  if (error?.code === "23505") return "That URL slug is already used — please choose another.";
  return error?.message || "Something went wrong";
}

// Purge the whole site cache (layout-level) so menus, home, sitemap all refresh.
function refresh(table, row) {
  revalidatePath("/", "layout");
  for (const p of SCHEMAS[table].paths(row)) if (p) revalidatePath(p);
}

export function collectionHandlers(table) {
  const S = SCHEMAS[table];
  return {
    async GET(request) {
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      const { data, error } = await auth.supabase
        .from(table)
        .select(S.listCols || "*")
        .order(S.order, { ascending: !S.desc, nullsFirst: !!S.desc });
      if (error) return NextResponse.json({ error: friendly(error) }, { status: 500 });
      return NextResponse.json({ items: data });
    },
    async POST(request) {
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      let row;
      try {
        row = pick(table, await request.json());
      } catch {
        return NextResponse.json({ error: "Invalid data (check the JSON fields)" }, { status: 400 });
      }
      if (!row.title) return NextResponse.json({ error: "Title is required" }, { status: 400 });
      if (S.prepare) row = S.prepare(row, true);
      const { data, error } = await auth.supabase.from(table).insert(row).select().single();
      if (error) return NextResponse.json({ error: friendly(error) }, { status: 400 });
      refresh(table, data);
      return NextResponse.json({ item: data }, { status: 201 });
    },
  };
}

export function itemHandlers(table) {
  const S = SCHEMAS[table];
  return {
    async GET(request, { params }) {
      const { id } = await params;
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      const { data, error } = await auth.supabase.from(table).select("*").eq("id", id).maybeSingle();
      if (error) return NextResponse.json({ error: friendly(error) }, { status: 500 });
      if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({ item: data });
    },
    async PUT(request, { params }) {
      const { id } = await params;
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      let row;
      try {
        row = pick(table, await request.json());
      } catch {
        return NextResponse.json({ error: "Invalid data (check the JSON fields)" }, { status: 400 });
      }
      if (S.prepare) row = S.prepare(row, false);
      const { data: before } = await auth.supabase.from(table).select("*").eq("id", id).maybeSingle();
      const { data, error } = await auth.supabase.from(table).update(row).eq("id", id).select().single();
      if (error) return NextResponse.json({ error: friendly(error) }, { status: 400 });
      refresh(table, data);
      if (before?.slug && data?.slug && before.slug !== data.slug && S.base) {
        await onSlugChange(auth.supabase, `${S.base}/${before.slug}`, `${S.base}/${data.slug}`);
        refresh(table, before);
      }
      return NextResponse.json({ item: data });
    },
    async DELETE(request, { params }) {
      const { id } = await params;
      const auth = await requireAdmin(request);
      if (auth.error) return auth.error;
      const { data: before } = await auth.supabase.from(table).select("*").eq("id", id).maybeSingle();
      const { error } = await auth.supabase.from(table).delete().eq("id", id);
      if (error) return NextResponse.json({ error: friendly(error) }, { status: 500 });
      refresh(table, before);
      return NextResponse.json({ ok: true });
    },
  };
}
