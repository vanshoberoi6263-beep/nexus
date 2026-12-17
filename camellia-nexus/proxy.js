import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Redirects managed in Admin → SEO → Redirects.
// The list is cached in memory for 60 seconds, so new redirects go live within a minute.
//   Exact:     /old-page          → /new-page
//   Wildcard:  /old-blog/*        → /blog/*   (the rest of the path is carried over)
//   External:  /linkedin          → https://www.linkedin.com/company/…
const TTL = 60_000;
let cache = { at: 0, list: [] };

async function loadRedirects() {
  if (Date.now() - cache.at < TTL) return cache.list;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const db = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await db.from("redirects").select("id,source,destination,code").eq("enabled", true);
    if (error) throw error;
    cache = { at: Date.now(), list: data || [] };
  } catch {
    cache = { at: Date.now(), list: cache.list }; // keep the last good list; retry after TTL
  }
  return cache.list;
}

const norm = (p) => (p.length > 1 ? p.replace(/\/+$/, "") : p).toLowerCase();

function match(list, pathname) {
  const path = norm(pathname);
  const exact = list.find((r) => norm(r.source) === path);
  if (exact) return { r: exact, rest: "" };
  for (const r of list) {
    if (!r.source.endsWith("/*")) continue;
    const base = norm(r.source.slice(0, -2));
    if (path === base || path.startsWith(base + "/")) return { r, rest: pathname.slice(base.length) };
  }
  return null;
}

function countHit(id) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return Promise.resolve();
  return createClient(url, key, { auth: { persistSession: false } }).rpc("redirect_hit", { p_id: id }).then(() => {}, () => {});
}

export async function proxy(request, event) {
  const list = await loadRedirects();
  if (!list.length) return NextResponse.next();
  const { pathname, search } = request.nextUrl;
  const m = match(list, pathname);
  if (!m) return NextResponse.next();

  let dest = m.r.destination.trim();
  if (dest.endsWith("/*")) dest = dest.slice(0, -2) + (m.rest || "");
  let target;
  try {
    target = /^https?:\/\//i.test(dest) ? new URL(dest) : new URL(dest, request.url);
  } catch {
    return NextResponse.next();
  }
  if (!/^https?:\/\//i.test(dest) && !target.search && search) target.search = search; // keep ?utm=… etc.
  if (target.pathname === pathname && target.host === request.nextUrl.host) return NextResponse.next(); // never loop

  event?.waitUntil?.(countHit(m.r.id));
  return NextResponse.redirect(target, m.r.code || 301);
}

export const config = {
  // Skip Next internals, API, admin and files with an extension (images, sitemap.xml, robots.txt…)
  matcher: ["/((?!_next/|api/|admin|.*\\.[a-zA-Z0-9]{2,5}$).*)"],
};
