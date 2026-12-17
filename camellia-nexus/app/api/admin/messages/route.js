import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

// GET /api/admin/messages → latest contact messages
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const { data, error } = await auth.supabase
    .from("messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}

const STATUSES = ["new", "contacted", "qualified", "proposal", "won", "lost"];

// PATCH /api/admin/messages  body: { id, is_read?, status?, notes? }
export async function PATCH(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const b = await request.json().catch(() => ({}));
  if (!b.id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const row = {};
  if ("is_read" in b) row.is_read = Boolean(b.is_read);
  if ("status" in b) {
    if (!STATUSES.includes(b.status)) return NextResponse.json({ error: "Unknown status" }, { status: 400 });
    row.status = b.status;
    row.is_read = true;
  }
  if ("notes" in b) row.notes = String(b.notes || "").slice(0, 5000);
  const { error } = await auth.supabase.from("messages").update(row).eq("id", b.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

// DELETE /api/admin/messages?id=...
export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const { error } = await auth.supabase.from("messages").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
