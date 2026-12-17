import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

// GET /api/admin/overview → counts + latest items for the dashboard
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const db = auth.supabase;
  const count = (q) => q.then((r) => r.count ?? 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [posts, drafts, services, projects, unread, viewsToday, latestMessages, latestPosts] = await Promise.all([
    count(db.from("posts").select("id", { count: "exact", head: true }).eq("status", "published")),
    count(db.from("posts").select("id", { count: "exact", head: true }).eq("status", "draft")),
    count(db.from("services").select("id", { count: "exact", head: true })),
    count(db.from("projects").select("id", { count: "exact", head: true })),
    count(db.from("messages").select("id", { count: "exact", head: true }).eq("is_read", false)),
    count(db.from("page_views").select("id", { count: "exact", head: true }).gte("created_at", today.toISOString())),
    db.from("messages").select("id,name,email,message,service,created_at,is_read").order("created_at", { ascending: false }).limit(5).then((r) => r.data || []),
    db.from("posts").select("id,title,status,updated_at,slug").order("updated_at", { ascending: false }).limit(5).then((r) => r.data || []),
  ]);

  return NextResponse.json({ counts: { posts, drafts, services, projects, unread, viewsToday }, latestMessages, latestPosts });
}
