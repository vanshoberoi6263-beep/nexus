import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { summarize } from "@/lib/analytics";

const COLS = "created_at,path,title,referrer_host,utm_source,visitor_id,session_id,device,browser,os,country,city,duration_ms";
const MAX_ROWS = 60000;

// GET /api/admin/analytics?days=30&tz=Asia/Kolkata
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;

  const url = new URL(request.url);
  const days = Math.min(365, Math.max(1, Number.parseInt(url.searchParams.get("days") || "30", 10) || 30));
  let tz = url.searchParams.get("tz") || "Asia/Kolkata";
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { tz = "Asia/Kolkata"; }

  const now = new Date();
  const since = new Date(now.getTime() - days * 86400000).toISOString();
  const prevSince = new Date(now.getTime() - 2 * days * 86400000).toISOString();

  // Supabase returns max 1000 rows per request → page through.
  const rows = [];
  for (let from = 0; from < MAX_ROWS; from += 1000) {
    const { data, error } = await auth.supabase
      .from("page_views")
      .select(COLS)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .range(from, from + 999);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    rows.push(...data);
    if (data.length < 1000) break;
  }

  const { count: prevViews } = await auth.supabase
    .from("page_views")
    .select("id", { count: "exact", head: true })
    .gte("created_at", prevSince)
    .lt("created_at", since);

  return NextResponse.json({ ...summarize(rows, { days, now, tz, prevViews: prevViews ?? null }), truncated: rows.length >= MAX_ROWS });
}

// DELETE /api/admin/analytics?older_than_days=365 → housekeeping
export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const days = Math.max(30, Number.parseInt(new URL(request.url).searchParams.get("older_than_days") || "365", 10));
  const cut = new Date(Date.now() - days * 86400000).toISOString();
  const { error, count } = await auth.supabase.from("page_views").delete({ count: "exact" }).lt("created_at", cut);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true, deleted: count });
}
