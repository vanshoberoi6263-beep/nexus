import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { loadSeoData, analyseKeyword } from "@/lib/seo-admin";

// GET → keywords with on-page analysis; POST → add keyword
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  try {
    const [{ data: kws, error }, data] = await Promise.all([
      auth.supabase.from("seo_keywords").select("*").order("created_at", { ascending: false }),
      loadSeoData(auth.supabase),
    ]);
    if (error) throw error;
    const items = (kws || []).map((k) => ({ ...k, analysis: analyseKeyword(k.keyword, k.target_path, data) }));
    const pages = data.pages.filter((p) => p.status === "published").map((p) => ({ path: p.path, name: p.name, section: p.section }));
    return NextResponse.json({ items, pages });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const b = await request.json().catch(() => ({}));
  const keyword = String(b.keyword || "").trim().toLowerCase().slice(0, 120);
  const target_path = String(b.target_path || "/").slice(0, 300);
  if (!keyword) return NextResponse.json({ error: "Enter a keyword" }, { status: 400 });
  const { data, error } = await auth.supabase.from("seo_keywords").insert({ keyword, target_path, notes: String(b.notes || "").slice(0, 1000) }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data }, { status: 201 });
}
