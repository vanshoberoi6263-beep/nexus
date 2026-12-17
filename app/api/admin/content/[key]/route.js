import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { SECTION_SCHEMAS, storageKey } from "@/lib/sections";
import { DEFAULT_CONTENT } from "@/lib/defaults";

// GET /api/admin/content/:key → section data (stored values over defaults)
export async function GET(request, { params }) {
  const { key } = await params;
  if (!SECTION_SCHEMAS[key]) return NextResponse.json({ error: "Unknown section" }, { status: 404 });
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const store = storageKey(key);
  const { data, error } = await auth.supabase.from("site_content").select("data").eq("key", store).maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ key, data: { ...(DEFAULT_CONTENT[store] || {}), ...(data?.data || {}) } });
}

// PUT /api/admin/content/:key  body: { data: {...} }
export async function PUT(request, { params }) {
  const { key } = await params;
  const schema = SECTION_SCHEMAS[key];
  if (!schema) return NextResponse.json({ error: "Unknown section" }, { status: 404 });
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => null);
  if (!body || typeof body.data !== "object") {
    return NextResponse.json({ error: "Body must be { data: {...} }" }, { status: 400 });
  }

  // Keep only fields defined in the schema, with the right shape
  const clean = {};
  for (const f of schema.fields) {
    const v = body.data[f.name];
    if (f.type === "strings") clean[f.name] = Array.isArray(v) ? v.map(String).map((s) => s.trim()).filter(Boolean) : [];
    else if (f.type === "objects") {
      clean[f.name] = Array.isArray(v)
        ? v.map((item) => Object.fromEntries(f.fields.map((sf) => [sf.name, String(item?.[sf.name] ?? "")])))
        : [];
    } else if (f.type === "toggle") clean[f.name] = v === true || v === "true" ? "true" : "false";
    else clean[f.name] = String(v ?? "").trim().slice(0, 5000);
    if (f.pattern && clean[f.name] && !new RegExp(f.pattern).test(clean[f.name])) {
      return NextResponse.json({ error: `“${f.label}” doesn't look right — please check the ID.` }, { status: 400 });
    }
  }

  // Merge with what's stored, so two admin views of one key don't overwrite each other
  const store = storageKey(key);
  const { data: existing } = await auth.supabase.from("site_content").select("data").eq("key", store).maybeSingle();
  const merged = { ...(existing?.data || {}), ...clean };

  const { error } = await auth.supabase
    .from("site_content")
    .upsert({ key: store, data: merged, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, data: { ...(DEFAULT_CONTENT[store] || {}), ...merged } });
}
