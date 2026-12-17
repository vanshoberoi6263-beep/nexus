"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, ExternalLink, Trash2, Search, Newspaper, Star } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { Confirm } from "@/components/admin/Fields";
import { seoLite, ScoreRing } from "@/components/admin/SeoPanel";
import { statusOf } from "@/components/admin/status";
import { fmtDate } from "@/lib/format";


export default function BlogAdmin() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { adminFetch("/api/admin/posts").then((r) => setItems(r.items)).catch((e) => setErr(e.message)); }, []);

  const list = useMemo(() => (items || []).filter((p) => {
    const st = statusOf(p).cls;
    const okF = filter === "all" || (filter === "published" && st === "pub") || (filter === "draft" && st === "draft") || (filter === "scheduled" && st === "sched");
    const t = q.toLowerCase();
    return okF && (!t || `${p.title} ${p.category} ${(p.tags || []).join(" ")}`.toLowerCase().includes(t));
  }), [items, filter, q]);

  const counts = useMemo(() => {
    const c = { all: 0, published: 0, draft: 0, scheduled: 0 };
    (items || []).forEach((p) => { c.all++; const s = statusOf(p).cls; c[s === "pub" ? "published" : s === "sched" ? "scheduled" : "draft"]++; });
    return c;
  }, [items]);

  async function remove() {
    setBusy(true);
    try { await adminFetch(`/api/admin/posts/${del.id}`, { method: "DELETE" }); setItems((l) => l.filter((x) => x.id !== del.id)); setDel(null); }
    catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Blog" subtitle="Write, schedule and optimise articles for search.">
        <Link href="/admin/blog/new" className="a-btn a-btn-red"><Plus size={16} /> New post</Link>
      </PageHead>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}

      <div className="a-row" style={{ justifyContent: "space-between", flexWrap: "wrap", marginBottom: 14 }}>
        <div className="a-tabs" style={{ margin: 0 }}>
          {[["all", "All"], ["published", "Published"], ["draft", "Drafts"], ["scheduled", "Scheduled"]].map(([k, l]) => (
            <button key={k} className={`a-tab ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l} <span style={{ opacity: .6 }}>{counts[k]}</span></button>
          ))}
        </div>
        <label className="a-search"><Search size={16} /><input placeholder="Search posts…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>

      <div className="a-card">
        {!items ? "Loading…" : !list.length ? (
          <div className="a-empty"><Newspaper size={34} /><b>{items.length ? "No posts match" : "No posts yet"}</b>{!items.length ? <Link href="/admin/blog/new" className="a-btn a-btn-red"><Plus size={16} /> Write your first post</Link> : null}</div>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th /><th>Title</th><th>Status</th><th>Category</th><th>Date</th><th>SEO</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
              <tbody>
                {list.map((p) => {
                  const st = statusOf(p);
                  const score = seoLite({ title: p.title, description: p.excerpt, cover: p.cover_url, seo: p.seo || {} });
                  return (
                    <tr key={p.id}>
                      <td>{p.cover_url ? <img className="a-thumb-s" src={p.cover_url} alt="" /> : <span className="a-thumb-s" />}</td>
                      <td className="a-title-cell">
                        <Link href={`/admin/blog/${p.id}`}><b>{p.featured ? <Star size={13} fill="#e0112b" color="#e0112b" style={{ marginRight: 4 }} /> : null}{p.title}</b></Link>
                        <small>/blog/{p.slug} · {p.reading_time || 1} min read</small>
                      </td>
                      <td><span className={`a-pill ${st.cls}`}>{st.label}</span></td>
                      <td>{p.category}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{fmtDate(p.published_at || p.updated_at)}</td>
                      <td><ScoreRing score={score} size={40} /></td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Link href={`/admin/blog/${p.id}`} className="a-btn a-btn-sm"><Pencil size={14} /> Edit</Link>{" "}
                        {st.cls === "pub" ? <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn-sm a-btn-icon" aria-label="View"><ExternalLink size={14} /></a> : null}{" "}
                        <button className="a-btn a-btn-sm a-btn-icon a-btn-danger" onClick={() => setDel(p)} aria-label="Delete"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Confirm open={!!del} title={`Delete “${del?.title}”?`} body="The post will be removed from your website. This can't be undone." busy={busy} onCancel={() => setDel(null)} onConfirm={remove} />
    </>
  );
}
