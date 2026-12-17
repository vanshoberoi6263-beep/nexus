"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Users, Mail, Newspaper, Layers, PenSquare, Plus, Home, Globe, BarChart3, ArrowUpRight } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead, useAdmin } from "@/components/admin/AdminShell";
import { AreaChart, BarList, fmtNum } from "@/components/admin/Charts";

function Kpi({ icon: I, label, value, sub, hot }) {
  return (
    <div className={`kpi ${hot ? "hot" : ""}`}>
      <div className="kpi-top"><span>{label}</span><span className="kpi-ic"><I size={18} /></span></div>
      <b>{value}</b>
      {sub ? <small>{sub}</small> : null}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAdmin();
  const [a, setA] = useState(null);
  const [o, setO] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    adminFetch(`/api/admin/analytics?days=7&tz=${encodeURIComponent(tz)}`).then(setA).catch((e) => setErr(e.message));
    adminFetch("/api/admin/overview").then(setO).catch((e) => setErr(e.message));
  }, []);

  const [hello, setHello] = useState("Welcome back");
  useEffect(() => {
    const h = new Date().getHours();
    setHello(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");
  }, []);
  const name = (user?.email || "").split("@")[0];
  const change = a?.totals.viewsChange;

  return (
    <>
      <PageHead title={`${hello}${name ? `, ${name}` : ""} 👋`} subtitle="Here's how your website is doing this week.">
        <Link href="/admin/blog/new" className="a-btn a-btn-red"><Plus size={16} /> New blog post</Link>
        <Link href="/admin/services/new" className="a-btn"><Plus size={16} /> New service</Link>
      </PageHead>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}

      <div className="a-grid c4" style={{ marginBottom: 16 }}>
        <Kpi hot icon={Eye} label="Page views · 7 days" value={a ? fmtNum(a.totals.views) : "…"} sub={change == null ? "" : `${change >= 0 ? "▲" : "▼"} ${Math.abs(change)}% vs previous week`} />
        <Kpi icon={Users} label="Visitors · 7 days" value={a ? fmtNum(a.totals.visitors) : "…"} sub={a ? `${a.totals.live} online now` : ""} />
        <Kpi icon={Mail} label="Unread messages" value={o ? o.counts.unread : "…"} sub={o ? `${o.counts.viewsToday} views today` : ""} />
        <Kpi icon={Newspaper} label="Published posts" value={o ? o.counts.posts : "…"} sub={o ? `${o.counts.drafts} drafts · ${o.counts.services} services` : ""} />
      </div>

      <div className="a-grid side">
        <div className="a-grid">
          <div className="a-card">
            <div className="a-card-h">
              <h2>Traffic this week</h2>
              <div className="chart-legend"><span><i style={{ background: "#e0112b" }} />Views</span><span><i style={{ background: "#140a0b" }} />Visitors</span></div>
            </div>
            {a ? <AreaChart data={a.series} height={240} /> : <div style={{ height: 240 }} />}
          </div>
          <div className="a-grid c2">
            <div className="a-card">
              <div className="a-card-h"><h2>Top pages</h2><Link href="/admin/analytics" className="a-btn a-btn-sm">All analytics</Link></div>
              <BarList items={(a?.pages || []).map((p) => ({ name: p.path, value: p.views }))} limit={6} />
            </div>
            <div className="a-card">
              <div className="a-card-h"><h2>Where visitors come from</h2></div>
              <BarList items={a?.referrers || []} limit={6} />
            </div>
          </div>
        </div>

        <div className="a-sticky">
          <div className="a-card">
            <div className="a-card-h"><h2>Quick actions</h2></div>
            <div className="a-grid" style={{ gap: 8 }}>
              <Link href="/admin/blog/new" className="qa"><span className="kpi-ic"><PenSquare size={18} /></span>Write a blog post</Link>
              <Link href="/admin/services" className="qa"><span className="kpi-ic"><Layers size={18} /></span>Manage services</Link>
              <Link href="/admin/content" className="qa"><span className="kpi-ic"><Home size={18} /></span>Edit home page</Link>
              <Link href="/admin/seo" className="qa"><span className="kpi-ic"><Globe size={18} /></span>SEO settings & audit</Link>
              <Link href="/admin/analytics" className="qa"><span className="kpi-ic"><BarChart3 size={18} /></span>Visitor analytics</Link>
            </div>
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Latest messages</h2><Link href="/admin/messages" className="a-btn a-btn-sm">Inbox</Link></div>
            {o?.latestMessages?.length ? (
              <div className="a-grid" style={{ gap: 10 }}>
                {o.latestMessages.map((m) => (
                  <Link key={m.id} href="/admin/messages" style={{ display: "grid", gap: 2 }}>
                    <b style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span>{m.name}</span>{!m.is_read ? <span className="a-pill new">New</span> : null}
                    </b>
                    <small style={{ color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.service ? `${m.service} · ` : ""}{m.message}</small>
                  </Link>
                ))}
              </div>
            ) : <div className="a-empty" style={{ padding: 20 }}>No messages yet</div>}
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Recently edited posts</h2></div>
            {o?.latestPosts?.length ? o.latestPosts.map((p) => (
              <Link key={p.id} href={`/admin/blog/${p.id}`} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <span style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</span>
                <span className={`a-pill ${p.status === "published" ? "pub" : "draft"}`}>{p.status}</span>
              </Link>
            )) : <div className="a-empty" style={{ padding: 20 }}>No posts yet</div>}
            <Link href="/blog" target="_blank" className="a-btn a-btn-sm" style={{ marginTop: 12 }}>View blog <ArrowUpRight size={14} /></Link>
          </div>
        </div>
      </div>
    </>
  );
}
