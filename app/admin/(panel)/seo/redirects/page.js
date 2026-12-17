"use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, ArrowRight, Search, XCircle, CheckCircle2, Upload, Link2Off, Repeat, Pencil, X } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { Toggle, Confirm } from "@/components/admin/Fields";

const BLANK = { id: null, source: "", destination: "", code: 301, note: "" };
const when = (d) => (d ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");

export default function Redirects() {
  const [tab, setTab] = useState("redirects");
  const [items, setItems] = useState(null);
  const [f404, setF404] = useState(null);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [form, setForm] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [del, setDel] = useState(null);
  const [bulk, setBulk] = useState({ open: false, text: "", result: "" });

  const load = () => {
    adminFetch("/api/admin/seo/redirects").then((r) => setItems(r.items)).catch((e) => setErr(e.message));
    adminFetch("/api/admin/seo/404").then((r) => setF404(r.items)).catch(() => setF404([]));
  };
  useEffect(() => { load(); }, []);

  async function save(e) {
    e?.preventDefault();
    setBusy(true); setErr(""); setOk("");
    try {
      if (form.id) await adminFetch(`/api/admin/seo/redirects/${form.id}`, { method: "PUT", body: form });
      else await adminFetch("/api/admin/seo/redirects", { method: "POST", body: form });
      setOk(form.id ? "Redirect updated." : "Redirect added — live within a minute.");
      setForm(BLANK);
      load();
    } catch (ex) { setErr(ex.message); }
    finally { setBusy(false); }
  }
  async function toggle(r, enabled) {
    setItems((l) => l.map((x) => (x.id === r.id ? { ...x, enabled } : x)));
    try { await adminFetch(`/api/admin/seo/redirects/${r.id}`, { method: "PUT", body: { enabled } }); } catch (ex) { setErr(ex.message); load(); }
  }
  async function importBulk() {
    const lines = bulk.text.split("\n").map((l) => l.trim()).filter(Boolean);
    let done = 0; const fails = [];
    for (const line of lines) {
      const [source, destination, code] = line.split(/[,\t]|\s+->\s+|\s+/).map((x) => x && x.trim()).filter(Boolean);
      try { await adminFetch("/api/admin/seo/redirects", { method: "POST", body: { source, destination, code: code ? Number(code) : 301 } }); done++; }
      catch (ex) { fails.push(`${line} — ${ex.message}`); }
    }
    setBulk({ open: fails.length > 0, text: fails.map((f) => f.split(" — ")[0]).join("\n"), result: `${done} added${fails.length ? `, ${fails.length} failed:\n${fails.join("\n")}` : ""}` });
    load();
  }

  const list = useMemo(() => (items || []).filter((r) => !q || `${r.source} ${r.destination} ${r.note || ""}`.toLowerCase().includes(q.toLowerCase())), [items, q]);

  return (
    <>
      <PageHead title="Redirects" subtitle="Send old or broken URLs to the right page — keeps your Google rankings when URLs change.">
        <button className="a-btn a-btn-lg" onClick={() => setBulk({ open: true, text: "", result: "" })}><Upload size={16} /> Bulk import</button>
      </PageHead>
      {err ? <div className="a-flash err"><XCircle size={16} /> {err}</div> : null}
      {ok ? <div className="a-flash ok"><CheckCircle2 size={16} /> {ok}</div> : null}

      <div className="seg big" style={{ marginBottom: 16 }}>
        <button className={`seg-b ${tab === "redirects" ? "on" : ""}`} onClick={() => setTab("redirects")}>Redirects <span className="seg-n">{items ? items.length : "–"}</span></button>
        <button className={`seg-b ${tab === "404" ? "on" : ""}`} onClick={() => setTab("404")}>404 monitor <span className={`seg-n ${f404?.length ? "red" : ""}`}>{f404 ? f404.length : "–"}</span></button>
      </div>

      {tab === "redirects" ? (
        <>
          <form className="a-card rd-form" onSubmit={save} style={{ marginBottom: 16 }}>
            <div className="sf"><div className="sf-h"><label>From (old URL)</label></div><input className="a-input" placeholder="/old-page  or  /old-blog/*" value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} /></div>
            <ArrowRight className="rd-arrow" size={20} />
            <div className="sf"><div className="sf-h"><label>To (new URL)</label></div><input className="a-input" placeholder="/new-page  or  https://…" value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} /></div>
            <div className="sf rd-code"><div className="sf-h"><label>Type</label></div>
              <select className="a-input" value={form.code} onChange={(e) => setForm({ ...form, code: Number(e.target.value) })}>
                <option value={301}>301 Permanent</option><option value={302}>302 Temporary</option><option value={307}>307 Temporary</option><option value={308}>308 Permanent</option>
              </select></div>
            <div className="sf rd-note"><div className="sf-h"><label>Note</label></div><input className="a-input" placeholder="optional" value={form.note || ""} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
            <div className="rd-btns">
              {form.id ? <button type="button" className="a-btn" onClick={() => setForm(BLANK)}><X size={15} /> Cancel</button> : null}
              <button className="a-btn a-btn-red" disabled={busy || !form.source.trim() || !form.destination.trim()}>{form.id ? "Update" : <><Plus size={16} /> Add redirect</>}</button>
            </div>
            <div className="sf-hint rd-help">Use <code>/*</code> at the end to move a whole folder, e.g. <code>/news/*</code> → <code>/blog/*</code>. When you change a post or service URL, a 301 redirect is added automatically.</div>
          </form>

          <div className="a-card">
            <div className="a-card-h"><h2>All redirects</h2><label className="a-search"><Search size={16} /><input placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} /></label></div>
            {!items ? <div className="a-empty">Loading…</div> : !list.length ? (
              <div className="a-empty"><Repeat size={30} /><b>No redirects yet</b></div>
            ) : (
              <div className="a-table-wrap">
                <table className="a-table">
                  <thead><tr><th>On</th><th>From</th><th /><th>To</th><th>Type</th><th>Hits</th><th>Last used</th><th /></tr></thead>
                  <tbody>
                    {list.map((r) => (
                      <tr key={r.id} style={{ opacity: r.enabled ? 1 : 0.55 }}>
                        <td><Toggle checked={r.enabled} onChange={(v) => toggle(r, v)} /></td>
                        <td className="a-title-cell"><b className="mono-s">{r.source}</b>{r.note ? <small>{r.note}</small> : null}</td>
                        <td><ArrowRight size={15} color="#8a7d7f" /></td>
                        <td className="mono-s" style={{ wordBreak: "break-all" }}><a href={r.destination} target="_blank" rel="noopener noreferrer">{r.destination}</a></td>
                        <td><span className="tag-b grey">{r.code}</span></td>
                        <td><b>{r.hits}</b></td>
                        <td style={{ whiteSpace: "nowrap" }}>{when(r.last_hit)}</td>
                        <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                          <button className="a-btn a-btn-sm a-btn-icon" onClick={() => { setForm({ id: r.id, source: r.source, destination: r.destination, code: r.code, note: r.note || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }} aria-label="Edit"><Pencil size={14} /></button>{" "}
                          <button className="a-btn a-btn-sm a-btn-icon a-btn-danger" onClick={() => setDel(r)} aria-label="Delete"><Trash2 size={14} /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="a-card">
          <div className="a-card-h">
            <h2>Broken links people hit</h2>
            {f404?.length ? <button className="a-btn a-btn-sm a-btn-danger" onClick={async () => { await adminFetch("/api/admin/seo/404?all=1", { method: "DELETE" }); load(); }}><Trash2 size={14} /> Clear list</button> : null}
          </div>
          {!f404 ? <div className="a-empty">Loading…</div> : !f404.length ? (
            <div className="a-empty"><Link2Off size={30} /><b>No broken links recorded</b><span>When a visitor lands on a page that doesn&apos;t exist, it shows up here so you can redirect it.</span></div>
          ) : (
            <div className="a-table-wrap">
              <table className="a-table">
                <thead><tr><th>Missing URL</th><th>Hits</th><th>Last seen</th><th>Came from</th><th /></tr></thead>
                <tbody>
                  {f404.map((r) => (
                    <tr key={r.path}>
                      <td><b className="mono-s">{r.path}</b></td>
                      <td><b>{r.hits}</b></td>
                      <td style={{ whiteSpace: "nowrap" }}>{when(r.last_seen)}</td>
                      <td style={{ maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={r.referrer || ""}>{r.referrer || <span style={{ color: "var(--muted)" }}>Direct / unknown</span>}</td>
                      <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                        <button className="a-btn a-btn-sm a-btn-red" onClick={() => { setForm({ ...BLANK, source: r.path }); setTab("redirects"); }}><Repeat size={14} /> Redirect</button>{" "}
                        <button className="a-btn a-btn-sm" onClick={async () => { await adminFetch(`/api/admin/seo/404?path=${encodeURIComponent(r.path)}`, { method: "DELETE" }); load(); }}>Ignore</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {bulk.open ? (
        <div className="a-modal-bg" onClick={() => setBulk((b) => ({ ...b, open: false }))}>
          <div className="a-modal" style={{ width: "min(620px,100%)" }} onClick={(e) => e.stopPropagation()}>
            <h3>Bulk import redirects</h3>
            <p style={{ color: "var(--muted)" }}>One per line: <code>/old-url, /new-url</code> (optionally <code>, 302</code>). You can paste from a spreadsheet.</p>
            <textarea className="a-input mono" rows={8} value={bulk.text} onChange={(e) => setBulk({ ...bulk, text: e.target.value })} placeholder={"/old-services, /services\n/blog/old-post, /blog/new-post\n/news/*, /blog/*"} />
            {bulk.result ? <pre className="bulk-res">{bulk.result}</pre> : null}
            <div className="a-row" style={{ justifyContent: "flex-end" }}>
              <button className="a-btn" onClick={() => setBulk((b) => ({ ...b, open: false }))}>Close</button>
              <button className="a-btn a-btn-red" onClick={importBulk} disabled={!bulk.text.trim()}><Upload size={15} /> Import</button>
            </div>
          </div>
        </div>
      ) : null}
      <Confirm open={!!del} title="Delete this redirect?" body={`${del?.source} will stop redirecting to ${del?.destination}.`} onCancel={() => setDel(null)}
        onConfirm={async () => { await adminFetch(`/api/admin/seo/redirects/${del.id}`, { method: "DELETE" }); setDel(null); load(); }} />
    </>
  );
}
