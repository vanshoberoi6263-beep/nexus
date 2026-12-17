import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { cleanRedirect, friendlyDb } from "@/lib/redirects";

export async function PUT(request, { params }) {
  const { id } = await params;
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  let row;
  try { row = cleanRedirect(await request.json(), { partial: true }); } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
  const { data, error } = await auth.supabase.from("redirects").update(row).eq("id", id).select().single();
  if (error) return NextResponse.json({ error: friendlyDb(error) }, { status: 400 });
  return NextResponse.json({ item: data });
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const { error } = await auth.supabase.from("redirects").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
