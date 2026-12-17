import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

// PUT → update keyword (target page, manual Google position, notes); DELETE → remove
export async function PUT(request, { params }) {
  const { id } = await params;
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const b = await request.json().catch(() => ({}));
  const row = { updated_at: new Date().toISOString() };
  if ("keyword" in b) row.keyword = String(b.keyword).trim().toLowerCase().slice(0, 120);
  if ("target_path" in b) row.target_path = String(b.target_path).slice(0, 300);
  if ("notes" in b) row.notes = String(b.notes || "").slice(0, 1000);
  if ("position" in b) row.position = b.position === "" || b.position == null ? null : Math.max(1, Math.min(1000, Number.parseInt(b.position, 10) || 1));
  const { data, error } = await auth.supabase.from("seo_keywords").update(row).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ item: data });
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const { error } = await auth.supabase.from("seo_keywords").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
