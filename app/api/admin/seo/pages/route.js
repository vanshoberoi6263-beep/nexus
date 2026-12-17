import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { loadSeoData, pageRows } from "@/lib/seo-admin";

// GET /api/admin/seo/pages → every URL with its final title/description and status flags
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  try {
    const data = await loadSeoData(auth.supabase);
    const rows = pageRows(data);
    const counts = {
      all: rows.length,
      edited: rows.filter((r) => r.edited).length,
      needsWork: rows.filter((r) => r.needsWork).length,
      noindex: rows.filter((r) => r.noindex).length,
    };
    return NextResponse.json({ rows, counts, base: data.base });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// POST /api/admin/seo/pages { path, label } → add a custom URL to manage
export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const b = await request.json().catch(() => ({}));
  let path = String(b.path || "").trim();
  try { if (/^https?:\/\//i.test(path)) path = new URL(path).pathname; } catch {}
  path = ("/" + path.replace(/^\/+/, "")).replace(/\/+$/, "") || "/";
  if (!/^\/[a-zA-Z0-9\-._~/%]*$/.test(path) || path.startsWith("/admin") || path.startsWith("/api")) {
    return NextResponse.json({ error: "Enter a page path like /landing/seo-offer" }, { status: 400 });
  }
  const { data: existing } = await auth.supabase.from("seo_pages").select("path").eq("path", path).maybeSingle();
  if (!existing) {
    const { error } = await auth.supabase.from("seo_pages").insert({ path, data: { label: String(b.label || "").slice(0, 120) } });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true, path });
}
