"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "./api";

/** The public website URL from Admin → SEO (falls back to this browser's origin). */
export function useSiteUrl() {
  const [url, setUrl] = useState("");
  useEffect(() => {
    setUrl(window.location.origin);
    adminFetch("/api/admin/content/seo").then((r) => r.data?.site_url && setUrl(r.data.site_url.replace(/\/+$/, ""))).catch(() => {});
  }, []);
  return url;
}

/** Warn before closing the tab with unsaved changes. */
export function useUnsavedWarning(dirty) {
  useEffect(() => {
    if (!dirty) return;
    const h = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
}

export const slugify = (s) =>
  String(s || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 90);
