import { NextResponse } from "next/server";
import { getServiceClient } from "@/lib/supabase";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const s = (v, n) => String(v || "").trim().slice(0, n);

// POST /api/contact → save a contact-form message
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  // Honeypot field — bots fill it, people never see it.
  if (body.company_website) return NextResponse.json({ ok: true });

  const row = {
    name: s(body.name, 120),
    email: s(body.email, 200),
    phone: s(body.phone, 40) || null,
    message: s(body.message, 4000),
    service: s(body.service, 120) || null,
    budget: s(body.budget, 60) || null,
    page: s(body.page, 200) || null,
  };
  if (!row.name || !EMAIL_RE.test(row.email) || row.message.length < 5) {
    return NextResponse.json({ error: "Please add your name, a valid email and a short message." }, { status: 400 });
  }

  try {
    const supabase = getServiceClient();
    const { error } = await supabase.from("messages").insert(row);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("contact insert failed:", err.message);
    return NextResponse.json({ error: "Could not send right now. Please email us instead." }, { status: 500 });
  }
}
