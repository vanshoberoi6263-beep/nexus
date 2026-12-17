import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";

// POST /api/track/leave (sent with navigator.sendBeacon) → time spent on a page
const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function POST(request) {
  let b;
  try {
    b = JSON.parse(await request.text());
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  const ms = Math.round(Number(b.ms));
  if (!UUID_RE.test(b.id || "") || !Number.isFinite(ms) || ms < 0) return new NextResponse(null, { status: 204 });
  try {
    const supabase = getServiceClient();
    // Only set it once, and cap at 30 minutes (tabs left open)
    await supabase.from("page_views").update({ duration_ms: Math.min(ms, 30 * 60000) }).eq("id", b.id).is("duration_ms", null);
  } catch {}
  return new NextResponse(null, { status: 204 });
}
