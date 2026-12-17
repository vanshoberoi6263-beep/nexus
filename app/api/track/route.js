import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";
import { parseUA } from "@/lib/ua";

// POST /api/track → record one page view. Privacy-friendly: no IP stored,
// visitor id is a random id kept in the visitor's own browser.
const ID_RE = /^[a-zA-Z0-9-]{8,64}$/;
const clip = (v, n) => (v == null ? null : String(v).slice(0, n) || null);

export async function POST(request) {
  let b;
  try {
    b = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const path = clip(b.path, 300);
  if (!path || !path.startsWith("/") || path.startsWith("/admin") || path.startsWith("/api")) {
    return NextResponse.json({ ok: false, skipped: true });
  }
  if (!ID_RE.test(b.vid || "") || !ID_RE.test(b.sid || "")) return NextResponse.json({ ok: false }, { status: 400 });

  const ua = parseUA(request.headers.get("user-agent") || "");
  if (ua.bot) return NextResponse.json({ ok: false, skipped: "bot" });

  let referrer = clip(b.referrer, 500);
  let referrer_host = null;
  try {
    if (referrer) {
      const u = new URL(referrer);
      referrer_host = u.hostname.replace(/^www\./, "");
      const self = new URL(request.url).hostname.replace(/^www\./, "");
      if (referrer_host === self) { referrer = null; referrer_host = null; }
    }
  } catch {
    referrer = null;
  }

  const h = request.headers;
  const country = clip(h.get("x-vercel-ip-country") || h.get("cf-ipcountry") || h.get("x-country-code") || "", 2);
  let city = h.get("x-vercel-ip-city") || h.get("cf-ipcity") || "";
  try { city = decodeURIComponent(city); } catch {}

  const row = {
    path,
    title: clip(b.title, 200),
    referrer,
    referrer_host,
    utm_source: clip(b.utm_source, 80),
    utm_medium: clip(b.utm_medium, 80),
    utm_campaign: clip(b.utm_campaign, 120),
    visitor_id: b.vid,
    session_id: b.sid,
    device: ua.device,
    browser: ua.browser,
    os: ua.os,
    country: country ? country.toUpperCase() : null,
    city: clip(city, 80),
    screen: clip(b.screen, 20),
  };

  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase.from("page_views").insert(row).select("id").single();
    if (error) throw error;
    return NextResponse.json({ ok: true, id: data.id });
  } catch (e) {
    // Analytics must never break the site
    return NextResponse.json({ ok: false });
  }
}
