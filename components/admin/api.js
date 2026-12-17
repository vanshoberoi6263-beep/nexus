"use client";
import { getBrowserClient } from "@/lib/supabase";

// Calls our Next.js API routes with the signed-in admin's access token.
export async function adminFetch(path, options = {}) {
  const supabase = getBrowserClient();
  if (!supabase) throw new Error("Supabase is not configured. Add your keys to .env.local");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not signed in");

  const headers = { Authorization: `Bearer ${token}`, ...(options.headers || {}) };
  if (options.body && !(options.body instanceof FormData)) headers["Content-Type"] = "application/json";

  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

export async function uploadImage(file) {
  const fd = new FormData();
  fd.append("file", file);
  const { url } = await adminFetch("/api/admin/upload", { method: "POST", body: fd });
  return url;
}
