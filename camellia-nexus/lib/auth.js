import { NextResponse } from "next/server";
import { getServiceClient } from "./supabase";

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

/**
 * Verifies the Supabase access token sent as `Authorization: Bearer <token>`
 * and checks the user's email is in ADMIN_EMAILS.
 * Returns { supabase, user } on success, or { error: NextResponse } on failure.
 */
export async function requireAdmin(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return { error: NextResponse.json({ error: "Not signed in" }, { status: 401 }) };

  let supabase;
  try {
    supabase = getServiceClient();
  } catch (e) {
    return { error: NextResponse.json({ error: e.message }, { status: 500 }) };
  }

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return { error: NextResponse.json({ error: "Session expired — sign in again" }, { status: 401 }) };
  }
  const email = (data.user.email || "").toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) {
    return { error: NextResponse.json({ error: "This account is not an admin" }, { status: 403 }) };
  }
  return { supabase, user: data.user };
}
