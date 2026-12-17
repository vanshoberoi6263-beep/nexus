"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Search, ChevronRight, Globe, X } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { ScoreRing } from "@/components/admin/SeoPanel";

const TABS = [
  { k: "all", label: "All", count: "all" },
  { k: "edited", label: "Edited", count: "edited" },
  { k: "needs", label: "Needs work", count: "needsWork" },
  { k: "noindex", label: "Noindex", count: "noindex" },
];
const cls = (n, lo, hi) => (n === 0 ? "bad" : n > hi ? "bad" : n < lo ? "warn" : "ok");

export default function PagesSeo() {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [section, setSection] = useState("all");
  const [add, setAdd] = useState({ open: false, path: "", label: "", err: "", busy: false });

  useEffect(() => {
    try { const s = JSON.parse(sessionStorage.getItem("cn_seo_filters") || "{}"); if (s.tab) setTab(s.tab); if (s.section) setSection(s.section); if (s.q) setQ(s.q); } catch {}
    adminFetch("/api/admin/seo/pages").then(setData).catch((e) => setErr(e.message));
  }, []);
  useEffect(() => { try { sessionStorage.setItem("cn_seo_filters", JSON.stringify({ tab, section, q })); } catch {} }, [tab, section, q]);

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (data?.rows || []).filter((r) =>
      (tab === "all" || (tab === "edited" && r.edited) || (tab === "needs" && r.needsWork) || (tab === "noindex" && r.noindex)) &&
      (section === "all" || r.section === section) &&
      (!t || `${r.name} ${r.path} ${r.title} ${r.description}`.toLowerCase().includes(t))
    );
  }, [data, tab, q, section]);

  async function addPage(e) {
    e.preventDefault();
    setAdd((a) => ({ ...a, busy: true, err: "" }));
    try {
      const r = await adminFetch("/api/admin/seo/pages", { method: "POST", body: { path: add.path, label: add.label } });
      router.push(`/admin/seo/edit?path=${encodeURIComponent(r.path)}`);
    } catch (ex) {
      setAdd((a) => ({ ...a, busy: false, err: ex.message }));
    }
  }

  return (
    <>
      <PageHead title="Pages SEO" subtitle="Meta tags, robots, Open Graph, schema and image alt text for every page.">
        <button className="a-btn a-btn-lg" onClick={() => setAdd({ open: true, path: "", label: "", err: "", busy: false })}><Plus size={17} /> Add page</button>
      </PageHead>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}

      <div className="a-card seo-list">
        <div className="seo-filters">
          <div className="seg">
            {TABS.map((t) => (
              <button key={t.k} className={`seg-b ${tab === t.k ? "on" : ""}`} onClick={() => setTab(t.k)}>
                {t.label} <span className="seg-n">{data ? data.counts[t.count] : "–"}</span>
              </button>
            ))}
          </div>
          <label className="a-search grow"><Search size={17} /><input placeholder="Search page, URL, title…" value={q} onChange={(e) => setQ(e.target.value)} />{q ? <button className="a-x" onClick={() => setQ("")} aria-label="Clear"><X size={15} /></button> : null}</label>
          <select className="a-input sel" value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section">
            <option value="all">All sections</option>
            <option value="Pages">Main pages</option>
            <option value="Services">Services</option>
            <option value="Blog">Blog</option>
            <option value="Custom">Custom pages</option>
          </select>
        </div>

        {!data ? <div className="a-empty">Loading pages…</div> : !rows.length ? (
          <div className="a-empty"><Globe size={30} />No pages match these filters.</div>
        ) : rows.map((r) => (
          <Link key={r.path} href={`/admin/seo/edit?path=${encodeURIComponent(r.path)}`} className="seo-row">
            <div className="seo-row-main">
              <div className="seo-row-h">
                <b>{r.name}</b>
                {r.edited ? <span className="tag-b blue">Edited</span> : null}
                {r.noindex ? <span className="tag-b grey">Noindex</span> : null}
                {r.status !== "published" ? <span className="tag-b amber">{r.status === "hidden" ? "Hidden" : r.status === "scheduled" ? "Scheduled" : "Draft"}</span> : null}
                {r.needsWork && r.topIssue ? <span className="tag-b red" title={r.topIssue}>{r.topIssue}</span> : null}
              </div>
              <div className="seo-row-path">{r.path}</div>
              <div className="seo-row-t">{r.title}</div>
              <div className="seo-row-d">{r.description || <i>No meta description</i>}</div>
            </div>
            <div className="seo-row-side">
              <ScoreRing score={r.score} size={44} />
              <div className="seo-row-n">
                <span className={`a-count ${cls(r.titleLen, 30, 60)}`}>Title {r.titleLen}/60</span>
                <span className={`a-count ${cls(r.descLen, 70, 160)}`}>Desc {r.descLen}/160</span>
              </div>
              <ChevronRight size={20} className="seo-row-go" />
            </div>
          </Link>
        ))}
      </div>

      {add.open ? (
        <div className="a-modal-bg" onClick={() => setAdd((a) => ({ ...a, open: false }))}>
          <form className="a-modal" onClick={(e) => e.stopPropagation()} onSubmit={addPage}>
            <h3>Add a page</h3>
            <p style={{ color: "var(--muted)" }}>Manage SEO for any URL on your site that isn&apos;t listed automatically (e.g. a landing page).</p>
            <div><label className="a-label">Page path</label><input className="a-input" autoFocus placeholder="/landing/free-audit" value={add.path} onChange={(e) => setAdd({ ...add, path: e.target.value })} /></div>
            <div><label className="a-label">Name (optional)</label><input className="a-input" placeholder="Free audit landing page" value={add.label} onChange={(e) => setAdd({ ...add, label: e.target.value })} /></div>
            {add.err ? <div className="a-err">{add.err}</div> : null}
            <div className="a-row" style={{ justifyContent: "flex-end" }}>
              <button type="button" className="a-btn" onClick={() => setAdd((a) => ({ ...a, open: false }))}>Cancel</button>
              <button className="a-btn a-btn-red" disabled={add.busy || !add.path.trim()}>{add.busy ? "Adding…" : "Add & edit"}</button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
