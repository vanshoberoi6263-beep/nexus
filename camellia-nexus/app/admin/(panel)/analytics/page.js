"use client";
import { useCallback, useEffect, useState } from "react";
import {
  Eye, Users, MousePointerClick, Timer, LogOut, Layers, Download, RefreshCw, Monitor, Smartphone, Tablet, ChevronRight, Globe2, Trash2,
} from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { AreaChart, BarList, Heatmap, fmtNum, fmtDur } from "@/components/admin/Charts";
import { Confirm } from "@/components/admin/Fields";

const RANGES = [
  { d: 1, label: "Today" },
  { d: 7, label: "7 days" },
  { d: 30, label: "30 days" },
  { d: 90, label: "90 days" },
  { d: 365, label: "12 months" },
];
const DeviceIcon = ({ d }) => (d === "Mobile" ? <Smartphone size={14} /> : d === "Tablet" ? <Tablet size={14} /> : <Monitor size={14} />);

function Kpi({ icon: I, label, value, sub, hot }) {
  return (
    <div className={`kpi ${hot ? "hot" : ""}`}>
      <div className="kpi-top"><span>{label}</span><span className="kpi-ic"><I size={18} /></span></div>
      <b>{value}</b>
      {sub ? <small>{sub}</small> : null}
    </div>
  );
}

function csv(rows) {
  const head = Object.keys(rows[0] || {});
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [head.join(","), ...rows.map((r) => head.map((h) => esc(r[h])).join(","))].join("\n");
}
function download(name, text) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  a.download = name;
  a.click();
}

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [a, setA] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("referrers");
  const [purge, setPurge] = useState({ open: false, busy: false, msg: "" });

  const load = useCallback(() => {
    setLoading(true);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    adminFetch(`/api/admin/analytics?days=${days}&tz=${encodeURIComponent(tz)}`)
      .then((r) => { setA(r); setErr(""); })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [days]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(load, 60000); return () => clearInterval(t); }, [load]);

  const t = a?.totals;
  const sourceTabs = { referrers: "Websites", sources: "Campaigns (UTM)", countries: "Countries", cities: "Cities" };
  const techTabs = { devices: "Devices", browsers: "Browsers", os: "Systems" };
  const [tech, setTech] = useState("devices");

  async function doPurge() {
    setPurge((p) => ({ ...p, busy: true }));
    try {
      const r = await adminFetch("/api/admin/analytics?older_than_days=365", { method: "DELETE" });
      setPurge({ open: false, busy: false, msg: `Deleted ${r.deleted ?? 0} old page views.` });
      load();
    } catch (e) {
      setPurge({ open: false, busy: false, msg: e.message });
    }
  }

  return (
    <>
      <PageHead title="Analytics" subtitle="Privacy-friendly visitor tracking — no cookies, no IP addresses stored.">
        {t ? <span className="a-pill new" style={{ padding: "7px 12px" }}><span className="live-dot" /> {t.live} online now</span> : null}
        <button className="a-btn" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? "spin" : ""} /> Refresh</button>
      </PageHead>

      <div className="a-tabs">
        {RANGES.map((r) => (
          <button key={r.d} className={`a-tab ${days === r.d ? "on" : ""}`} onClick={() => setDays(r.d)}>{r.label}</button>
        ))}
      </div>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}

      <div className="a-grid c4" style={{ marginBottom: 16 }}>
        <Kpi hot icon={Eye} label="Page views" value={t ? fmtNum(t.views) : "…"} sub={t?.viewsChange == null ? "" : `${t.viewsChange >= 0 ? "▲" : "▼"} ${Math.abs(t.viewsChange)}% vs previous period`} />
        <Kpi icon={Users} label="Unique visitors" value={t ? fmtNum(t.visitors) : "…"} sub={t ? `${fmtNum(t.sessions)} visits` : ""} />
        <Kpi icon={Layers} label="Pages per visit" value={t ? t.pagesPerSession : "…"} sub={t ? `Bounce rate ${t.bounceRate}%` : ""} />
        <Kpi icon={Timer} label="Avg. time on page" value={t ? fmtDur(t.avgTimeMs) : "…"} sub="Measured when visitors leave a page" />
      </div>

      <div className="a-card" style={{ marginBottom: 16 }}>
        <div className="a-card-h">
          <h2>Views & visitors</h2>
          <div className="chart-legend"><span><i style={{ background: "#e0112b" }} />Views</span><span><i style={{ background: "#140a0b" }} />Visitors</span></div>
        </div>
        {a ? <AreaChart data={a.series} /> : <div style={{ height: 260 }} />}
      </div>

      <div className="a-grid c2" style={{ marginBottom: 16 }}>
        <div className="a-card">
          <div className="a-card-h">
            <h2>Top pages</h2>
            <button className="a-btn a-btn-sm" disabled={!a?.pages?.length} onClick={() => download(`top-pages-${days}d.csv`, csv(a.pages.map((p) => ({ path: p.path, title: p.title, views: p.views, visitors: p.visitors, avg_time_seconds: Math.round(p.avgTimeMs / 1000) }))))}>
              <Download size={14} /> CSV
            </button>
          </div>
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Page</th><th>Views</th><th>Visitors</th><th>Avg. time</th></tr></thead>
              <tbody>
                {(a?.pages || []).slice(0, 12).map((p) => (
                  <tr key={p.path}>
                    <td className="a-title-cell"><b><a href={p.path} target="_blank" rel="noopener noreferrer">{p.path}</a></b><small>{p.title}</small></td>
                    <td><b>{fmtNum(p.views)}</b></td>
                    <td>{fmtNum(p.visitors)}</td>
                    <td>{fmtDur(p.avgTimeMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {a && !a.pages.length ? <div className="a-empty">No visits in this period yet.</div> : null}
          </div>
        </div>

        <div className="a-grid">
          <div className="a-card">
            <div className="a-card-h">
              <h2>Traffic sources</h2>
              <div className="a-tabs" style={{ margin: 0 }}>
                {Object.entries(sourceTabs).map(([k, v]) => <button key={k} className={`a-tab ${tab === k ? "on" : ""}`} onClick={() => setTab(k)} style={{ padding: "5px 10px", fontSize: 12 }}>{v}</button>)}
              </div>
            </div>
            <BarList items={a?.[tab] || []} empty={tab === "sources" ? "Add ?utm_source=… to your campaign links to see them here." : "No data yet"} />
          </div>
          <div className="a-card">
            <div className="a-card-h">
              <h2>Technology</h2>
              <div className="a-tabs" style={{ margin: 0 }}>
                {Object.entries(techTabs).map(([k, v]) => <button key={k} className={`a-tab ${tech === k ? "on" : ""}`} onClick={() => setTech(k)} style={{ padding: "5px 10px", fontSize: 12 }}>{v}</button>)}
              </div>
            </div>
            <BarList items={a?.[tech] || []} format={(v) => (a?.totals.views ? `${Math.round((v / a.totals.views) * 100)}%` : v)} render={tech === "devices" ? (it) => <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><DeviceIcon d={it.name} />{it.name}</span> : undefined} />
          </div>
        </div>
      </div>

      <div className="a-grid c2" style={{ marginBottom: 16 }}>
        <div className="a-card">
          <div className="a-card-h"><h2>Landing pages</h2><small>Where visits start</small></div>
          <BarList items={a?.entryPages || []} />
        </div>
        <div className="a-card">
          <div className="a-card-h"><h2>Exit pages</h2><small>Where visits end</small></div>
          <BarList items={a?.exitPages || []} />
        </div>
      </div>

      <div className="a-card" style={{ marginBottom: 16 }}>
        <div className="a-card-h"><h2>Busiest times</h2><small>Views by weekday and hour (your time zone)</small></div>
        {a ? <Heatmap data={a.heatmap} /> : null}
      </div>

      <div className="a-card" style={{ marginBottom: 16 }}>
        <div className="a-card-h"><h2>Recent visitor journeys</h2><small>Every page each visitor viewed, in order</small></div>
        <div className="a-table-wrap">
          <table className="a-table">
            <thead><tr><th>When</th><th>Visitor</th><th>Came from</th><th>Pages viewed</th><th>Time</th></tr></thead>
            <tbody>
              {(a?.sessions || []).slice(0, 25).map((s) => (
                <tr key={s.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{new Date(s.start).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <span style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><DeviceIcon d={s.device} /> {s.browser}</span>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}><Globe2 size={11} /> {s.city ? `${s.city}, ` : ""}{s.country}</div>
                  </td>
                  <td>{s.utm ? <span className="a-pill sched">{s.utm}</span> : s.referrer || <span style={{ color: "var(--muted)" }}>Direct</span>}</td>
                  <td>
                    <div className="journey">
                      {s.pages.slice(0, 8).map((p, i) => (
                        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          {i ? <ChevronRight size={12} /> : null}
                          <span className="journey-step" title={p.title || p.path}>{p.path}{p.ms ? <small style={{ color: "var(--muted)" }}> · {fmtDur(p.ms)}</small> : null}</span>
                        </span>
                      ))}
                      {s.pages.length > 8 ? <span className="journey-step">+{s.pages.length - 8} more</span> : null}
                    </div>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>{s.duration ? fmtDur(s.duration) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {a && !a.sessions.length ? <div className="a-empty"><MousePointerClick size={28} />Visits will appear here as soon as people browse your site.</div> : null}
        </div>
      </div>

      <div className="a-card">
        <div className="a-card-h"><h2>Data & privacy</h2></div>
        <p style={{ color: "var(--muted)", marginBottom: 12 }}>
          Visitors get a random ID stored in their own browser — no cookies, no IP addresses, and anyone with “Do Not Track” switched on is skipped. Admin pages are never tracked.
          {a?.truncated ? " This period has a lot of data, so only the most recent 60,000 views are analysed." : ""}
        </p>
        <div className="a-row" style={{ flexWrap: "wrap" }}>
          <button className="a-btn a-btn-danger" onClick={() => setPurge({ open: true, busy: false, msg: "" })}><Trash2 size={15} /> Delete data older than 12 months</button>
          {purge.msg ? <span className="a-ok"><LogOut size={14} /> {purge.msg}</span> : null}
        </div>
      </div>
      <Confirm
        open={purge.open}
        title="Delete old analytics?"
        body="Page views older than 12 months will be permanently deleted. This can't be undone."
        busy={purge.busy}
        onCancel={() => setPurge({ open: false, busy: false, msg: "" })}
        onConfirm={doPurge}
      />
    </>
  );
}
