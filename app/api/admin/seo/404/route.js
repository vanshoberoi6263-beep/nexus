import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

// GET → most-hit broken URLs; DELETE ?path=… (one) or ?all=1 (clear)
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const { data, error } = await auth.supabase.from("seo_404").select("*").order("hits", { ascending: false }).limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}

export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const u = new URL(request.url);
  const q = auth.supabase.from("seo_404").delete();
  const { error } = u.searchParams.get("all") ? await q.neq("path", "") : await q.eq("path", u.searchParams.get("path") || "");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
