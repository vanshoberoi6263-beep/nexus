"use client";
import { useEffect, useMemo, useState } from "react";
import { Mail, Phone, Reply, Trash2, Download, Search, Inbox, Layers, Wallet, FileText, Check } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead, useAdmin } from "@/components/admin/AdminShell";
import { Confirm } from "@/components/admin/Fields";

const STAGES = [["new", "New"], ["contacted", "Contacted"], ["qualified", "Qualified"], ["proposal", "Proposal sent"], ["won", "Won"], ["lost", "Lost"]];

export default function LeadsPage() {
  const { refreshCounts } = useAdmin();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [del, setDel] = useState(null);

  useEffect(() => { adminFetch("/api/admin/messages").then((r) => setItems(r.items)).catch((e) => setErr(e.message)); }, []);

  const list = useMemo(() => (items || []).filter((m) =>
    (filter === "all" || (filter === "unread" ? !m.is_read : (m.status || "new") === filter)) &&
    (!q || `${m.name} ${m.email} ${m.message} ${m.service || ""}`.toLowerCase().includes(q.toLowerCase()))
  ), [items, filter, q]);

  async function toggleRead(m) {
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, is_read: !m.is_read } : x)));
    await adminFetch("/api/admin/messages", { method: "PATCH", body: { id: m.id, is_read: !m.is_read } }).catch((e) => setErr(e.message));
    refreshCounts();
  }
  async function patch(m, body) {
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, ...body, ...(body.status ? { is_read: true } : {}) } : x)));
    try { await adminFetch("/api/admin/messages", { method: "PATCH", body: { id: m.id, ...body } }); refreshCounts(); }
    catch (e) { setErr(e.message); }
  }
  async function remove() {
    await adminFetch(`/api/admin/messages?id=${encodeURIComponent(del.id)}`, { method: "DELETE" }).catch((e) => setErr(e.message));
    setItems((l) => l.filter((x) => x.id !== del.id));
    setDel(null);
    refreshCounts();
  }
  function exportCsv() {
    const cols = ["created_at", "name", "email", "phone", "service", "budget", "page", "message", "status", "notes", "is_read"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const text = [cols.join(","), ...(items || []).map((m) => cols.map((c) => esc(m[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    a.download = "camellia-nexus-leads.csv";
    a.click();
  }

  const unread = (items || []).filter((m) => !m.is_read).length;
  const count = (k) => (items || []).filter((m) => (m.status || "new") === k).length;

  return (
    <>
      <PageHead title="Leads" subtitle="Every enquiry from your website — move each one through your sales pipeline.">
        <button className="a-btn" onClick={exportCsv} disabled={!items?.length}><Download size={16} /> Export CSV</button>
      </PageHead>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}

      <div className="a-row" style={{ justifyContent: "space-between", flexWrap: "wrap", marginBottom: 14 }}>
        <div className="seg">
          <button className={`seg-b ${filter === "all" ? "on" : ""}`} onClick={() => setFilter("all")}>All <span className="seg-n">{items?.length ?? "–"}</span></button>
          <button className={`seg-b ${filter === "unread" ? "on" : ""}`} onClick={() => setFilter("unread")}>Unread <span className={`seg-n ${unread ? "red" : ""}`}>{unread}</span></button>
          {STAGES.map(([k, l]) => (
            <button key={k} className={`seg-b ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l} <span className="seg-n">{count(k)}</span></button>
          ))}
        </div>
        <label className="a-search"><Search size={16} /><input placeholder="Search leads…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>

      {!items ? <div className="a-card">Loading…</div> : !list.length ? (
        <div className="a-card a-empty"><Inbox size={34} /><b>{items.length ? "Nothing here" : "No leads yet"}</b><span>New enquiries from your contact forms will appear here.</span></div>
      ) : list.map((m) => (
        <div className={`a-card a-msg ${m.is_read ? "read" : ""}`} key={m.id}>
          <div className="a-card-h" style={{ marginBottom: 8 }}>
            <div>
              <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>{m.name} {!m.is_read ? <span className="a-pill new">Unread</span> : null}</h2>
              <div className="a-meta" style={{ marginTop: 6 }}>
                <span><Mail size={13} /> <a href={`mailto:${m.email}`}>{m.email}</a></span>
                {m.phone ? <span><Phone size={13} /> <a href={`tel:${m.phone}`}>{m.phone}</a></span> : null}
                {m.service ? <span><Layers size={13} /> {m.service}</span> : null}
                {m.budget ? <span><Wallet size={13} /> {m.budget}</span> : null}
                {m.page ? <span><FileText size={13} /> sent from {m.page}</span> : null}
                <span>{new Date(m.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</span>
              </div>
            </div>
            <div className="adm-actions">
              <select className={`lead-status ${m.status || "new"}`} value={m.status || "new"} onChange={(e) => patch(m, { status: e.target.value })} aria-label="Lead stage">
                {STAGES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
              </select>
              <a className="a-btn a-btn-sm a-btn-red" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your enquiry to Camellia Nexus")}`} onClick={() => !m.is_read && toggleRead(m)}><Reply size={14} /> Reply</a>
              <button className="a-btn a-btn-sm" onClick={() => toggleRead(m)}><Check size={14} /> {m.is_read ? "Mark unread" : "Mark read"}</button>
              <button className="a-btn a-btn-sm a-btn-icon a-btn-danger" onClick={() => setDel(m)} aria-label="Delete"><Trash2 size={14} /></button>
            </div>
          </div>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6, overflowWrap: "anywhere" }}>{m.message}</p>
          <textarea className="lead-notes" placeholder="Private notes — call summary, quote sent, follow-up date… (saves when you click away)" defaultValue={m.notes || ""}
            onBlur={(e) => e.target.value !== (m.notes || "") && patch(m, { notes: e.target.value })} />
        </div>
      ))}
      <Confirm open={!!del} title="Delete this lead?" body={`The lead from ${del?.name} will be permanently deleted.`} onCancel={() => setDel(null)} onConfirm={remove} />
    </>
  );
}
