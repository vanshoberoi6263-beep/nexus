import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { parseUA } from "@/lib/ua";

// POST /api/track/404 → counts a broken link (shown in Admin → SEO → Redirects)
export async function POST(request) {
  if (parseUA(request.headers.get("user-agent") || "").bot) return NextResponse.json({ ok: false });
  const b = await request.json().catch(() => ({}));
  const path = String(b.path || "").slice(0, 300);
  if (!path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api") || /\.(php|env|git|aspx?|cgi|sql)(\/|$)/i.test(path)) {
    return NextResponse.json({ ok: false });
  }
  let ref = null;
  try { if (b.referrer) ref = new URL(b.referrer).toString().slice(0, 300); } catch {}
  try {
    await getServiceClient().rpc("log_404", { p_path: path, p_referrer: ref });
  } catch {}
  return NextResponse.json({ ok: true });
}
