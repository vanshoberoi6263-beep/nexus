"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// First-party, cookie-free analytics. Sends a page view on every route change and
// the time spent when the visitor leaves the page. Respects "Do Not Track".
const SESSION_GAP = 30 * 60 * 1000;

function rid() {
  return (crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`).replace(/[^a-zA-Z0-9-]/g, "");
}
function ids() {
  let vid = localStorage.getItem("cn_vid");
  if (!vid) { vid = rid(); localStorage.setItem("cn_vid", vid); }
  let sid = sessionStorage.getItem("cn_sid");
  const last = Number(sessionStorage.getItem("cn_last") || 0);
  const fresh = !sid || Date.now() - last > SESSION_GAP;
  if (fresh) { sid = rid(); sessionStorage.setItem("cn_sid", sid); }
  sessionStorage.setItem("cn_last", String(Date.now()));
  return { vid, sid, fresh };
}

export default function Tracker() {
  const pathname = usePathname();
  const current = useRef({ id: null, start: 0 });

  useEffect(() => {
    const leave = () => {
      const c = current.current;
      if (!c.id) return;
      const body = JSON.stringify({ id: c.id, ms: Date.now() - c.start });
      navigator.sendBeacon?.("/api/track/leave", new Blob([body], { type: "application/json" }));
      current.current = { id: null, start: 0 };
    };
    const onHide = () => document.visibilityState === "hidden" && leave();
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", leave);
    };
  }, []);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1") return;
    let ignore = false;
    let vid, sid, fresh;
    try { ({ vid, sid, fresh } = ids()); } catch { return; }

    // close the previous page's timer
    const prev = current.current;
    if (prev.id) {
      const body = JSON.stringify({ id: prev.id, ms: Date.now() - prev.start });
      navigator.sendBeacon?.("/api/track/leave", new Blob([body], { type: "application/json" }));
    }

    const q = new URLSearchParams(window.location.search);
    const t = setTimeout(() => {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          path: pathname,
          title: document.title,
          referrer: fresh ? document.referrer : "",
          utm_source: q.get("utm_source"),
          utm_medium: q.get("utm_medium"),
          utm_campaign: q.get("utm_campaign"),
          vid, sid,
          screen: `${window.screen.width}x${window.screen.height}`,
        }),
      })
        .then((r) => r.json())
        .then((j) => { if (!ignore && j.id) current.current = { id: j.id, start: Date.now() }; })
        .catch(() => {});
    }, 400); // let the page title update first

    return () => { ignore = true; clearTimeout(t); };
  }, [pathname]);

  return null;
}
