import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { cleanRedirect, friendlyDb } from "@/lib/redirects";

export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const { data, error } = await auth.supabase.from("redirects").select("*").order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ items: data });
}

export async function POST(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  let row;
  try { row = cleanRedirect(await request.json()); } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
  const { data, error } = await auth.supabase.from("redirects").insert({ code: 301, enabled: true, ...row }).select().single();
  if (error) return NextResponse.json({ error: friendlyDb(error) }, { status: 400 });
  // A fixed 404 no longer needs to be listed
  await auth.supabase.from("seo_404").delete().eq("path", row.source);
  return NextResponse.json({ item: data }, { status: 201 });
}
