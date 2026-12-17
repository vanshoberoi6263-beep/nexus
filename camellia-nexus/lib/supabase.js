import { createClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const isSupabaseConfigured = Boolean(URL && ANON);
export const BUCKET = process.env.SUPABASE_BUCKET || "media";

// Browser / public client (anon key, respects RLS)
let browserClient;
export function getBrowserClient() {
  if (!isSupabaseConfigured) return null;
  if (!browserClient) browserClient = createClient(URL, ANON);
  return browserClient;
}

// Public read client for server components
export function getPublicClient() {
  if (!isSupabaseConfigured) return null;
  return createClient(URL, ANON, { auth: { persistSession: false } });
}

// SERVER ONLY — service role bypasses RLS. Never import in client components.
export function getServiceClient() {
  if (!URL || !SERVICE) {
    throw new Error("Supabase service role is not configured (SUPABASE_SERVICE_ROLE_KEY).");
  }
  return createClient(URL, SERVICE, { auth: { persistSession: false } });
}
