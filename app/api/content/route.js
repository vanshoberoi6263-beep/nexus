import { NextResponse } from "next/server";
import { getSiteData } from "@/lib/data";

export const dynamic = "force-dynamic";

// GET /api/content → all public home-page content
export async function GET() {
  const data = await getSiteData();
  return NextResponse.json(data);
}
