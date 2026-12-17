"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, Search, CheckCircle2, XCircle, ExternalLink, Pencil, KeyRound, AlertTriangle } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { ScoreRing } from "@/components/admin/SeoPanel";
import { Confirm } from "@/components/admin/Fields";

export default function Keywords() {
  const [items, setItems] = useState(null);
  const [pages, setPages] = useState([]);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ keyword: "", target_path: "/", busy: false });
  const [del, setDel] = useState(null);
  const [q, setQ] = useState("");

  const load = () => adminFetch("/api/admin/seo/keywords").then((r) => { setItems(r.items); setPages(r.pages); setErr(""); }).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  async function add(e) {
    e.preventDefault();
    setForm((f) => ({ ...f, busy: true }));
    try {
      await adminFetch("/api/admin/seo/keywords", { method: "POST", body: form });
      setForm({ keyword: "", target_path: form.target_path, busy: false });
      load();
    } catch (ex) { setErr(ex.message); setForm((f) => ({ ...f, busy: false })); }
  }
  async function update(k, body) {
    setItems((l) => l.map((x) => (x.id === k.id ? { ...x, ...body } : x)));
    try { await adminFetch(`/api/admin/seo/keywords/${k.id}`, { method: "PUT", body }); if ("target_path" in body) load(); } catch (ex) { setErr(ex.message); }
  }

  const list = (items || []).filter((k) => !q || k.keyword.includes(q.toLowerCase()));

  return (
    <>
      <PageHead title="Keywords" subtitle="Track the searches you want to win and check each target page is optimised for them." />
      {err ? <div className="a-flash err"><XCircle size={16} /> {err}</div> : null}

      <form className="a-card kw-add" onSubmit={add} style={{ marginBottom: 16 }}>
        <div className="sf" style={{ flex: 2 }}><div className="sf-h"><label>Keyword</label></div>
          <input className="a-input" placeholder="e.g. website development company in india" value={form.keyword} onChange={(e) => setForm({ ...form, keyword: e.target.value })} /></div>
        <div className="sf" style={{ flex: 2 }}><div className="sf-h"><label>Target page</label></div>
          <select className="a-input" value={form.target_path} onChange={(e) => setForm({ ...form, target_path: e.target.value })}>
            {pages.map((p) => <option key={p.path} value={p.path}>{p.name} — {p.path}</option>)}
          </select></div>
        <button className="a-btn a-btn-red a-btn-lg" disabled={form.busy || !form.keyword.trim()}><Plus size={16} /> Track keyword</button>
      </form>

      <div className="a-card">
        <div className="a-card-h">
          <h2>Tracked keywords {items ? <span className="seg-n">{items.length}</span> : null}</h2>
          <label className="a-search"><Search size={16} /><input placeholder="Filter…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        {!items ? <div className="a-empty">Loading…</div> : !list.length ? (
          <div className="a-empty"><KeyRound size={30} /><b>No keywords yet</b><span>Add the searches your customers use, like “seo services in pune”.</span></div>
        ) : list.map((k) => {
          const a = k.analysis;
          return (
            <div key={k.id} className="kw-row">
              <ScoreRing score={a.score} size={48} />
              <div className="kw-main">
                <div className="kw-h">
                  <b>{k.keyword}</b>
                  <a className="a-btn a-btn-sm a-btn-icon" href={`https://www.google.com/search?q=${encodeURIComponent(k.keyword)}`} target="_blank" rel="noopener noreferrer" title="Search on Google"><ExternalLink size={14} /></a>
                </div>
                <div className="kw-target">
                  Target:&nbsp;
                  <select className="kw-sel" value={k.target_path} onChange={(e) => update(k, { target_path: e.target.value })}>
                    {pages.map((p) => <option key={p.path} value={p.path}>{p.name}</option>)}
                  </select>
                  {a.found ? <span className="sf-hint" style={{ margin: 0 }}>· used {a.count}× · {a.density}% density · {a.words} words</span> : <span className="tag-b red">Page not found</span>}
                </div>
                <div className="kw-checks">
                  {a.checks.map((c, i) => (
                    <span key={i} className={`kw-c ${c.ok ? "ok" : "no"}`}>{c.ok ? <CheckCircle2 size={13} /> : <XCircle size={13} />}{c.label}</span>
                  ))}
                </div>
                {a.competing?.length ? (
                  <div className="kw-warn"><AlertTriangle size={14} /> Also targeted by: {a.competing.map((c, i) => <span key={c.path}>{i ? ", " : ""}<Link href={`/admin/seo/edit?path=${encodeURIComponent(c.path)}`}>{c.name}</Link></span>)} — pick one page per keyword to avoid competing with yourself.</div>
                ) : null}
                <input className="kw-notes" placeholder="Notes…" defaultValue={k.notes || ""} onBlur={(e) => e.target.value !== (k.notes || "") && update(k, { notes: e.target.value })} />
              </div>
              <div className="kw-side">
                <label className="kw-pos">
                  <span>Google position</span>
                  <input type="number" min={1} placeholder="–" defaultValue={k.position ?? ""} onBlur={(e) => update(k, { position: e.target.value })} title="Enter the position you see in Google or Search Console" />
                </label>
                <Link className="a-btn a-btn-sm" href={`/admin/seo/edit?path=${encodeURIComponent(k.target_path)}`}><Pencil size={14} /> Optimise page</Link>
                <button className="a-btn a-btn-sm a-btn-danger" onClick={() => setDel(k)}><Trash2 size={14} /> Remove</button>
              </div>
            </div>
          );
        })}
        <div className="sf-hint" style={{ marginTop: 12 }}>Positions are entered by you (from Google Search Console → Performance). The on-page checks update automatically whenever you edit the page.</div>
      </div>
      <Confirm open={!!del} title={`Stop tracking “${del?.keyword}”?`} body="Only the tracking is removed — your page isn't changed." confirmText="Remove"
        onCancel={() => setDel(null)} onConfirm={async () => { await adminFetch(`/api/admin/seo/keywords/${del.id}`, { method: "DELETE" }); setDel(null); load(); }} />
    </>
  );
}
