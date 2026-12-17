"use client";
import { useEffect, useMemo, useState } from "react";
import { Mail, Phone, Reply, Trash2, Download, Search, Inbox, Layers, Wallet, FileText, Check } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead, useAdmin } from "@/components/admin/AdminShell";
import { Confirm } from "@/components/admin/Fields";

export default function MessagesPage() {
  const { refreshCounts } = useAdmin();
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [del, setDel] = useState(null);

  useEffect(() => { adminFetch("/api/admin/messages").then((r) => setItems(r.items)).catch((e) => setErr(e.message)); }, []);

  const list = useMemo(() => (items || []).filter((m) =>
    (filter === "all" || (filter === "unread" ? !m.is_read : m.is_read)) &&
    (!q || `${m.name} ${m.email} ${m.message} ${m.service || ""}`.toLowerCase().includes(q.toLowerCase()))
  ), [items, filter, q]);

  async function toggleRead(m) {
    setItems((l) => l.map((x) => (x.id === m.id ? { ...x, is_read: !m.is_read } : x)));
    await adminFetch("/api/admin/messages", { method: "PATCH", body: { id: m.id, is_read: !m.is_read } }).catch((e) => setErr(e.message));
    refreshCounts();
  }
  async function remove() {
    await adminFetch(`/api/admin/messages?id=${encodeURIComponent(del.id)}`, { method: "DELETE" }).catch((e) => setErr(e.message));
    setItems((l) => l.filter((x) => x.id !== del.id));
    setDel(null);
    refreshCounts();
  }
  function exportCsv() {
    const cols = ["created_at", "name", "email", "phone", "service", "budget", "page", "message", "is_read"];
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const text = [cols.join(","), ...(items || []).map((m) => cols.map((c) => esc(m[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
    a.download = "camellia-nexus-messages.csv";
    a.click();
  }

  const unread = (items || []).filter((m) => !m.is_read).length;

  return (
    <>
      <PageHead title="Messages" subtitle="Enquiries from your website's contact forms.">
        <button className="a-btn" onClick={exportCsv} disabled={!items?.length}><Download size={16} /> Export CSV</button>
      </PageHead>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}

      <div className="a-row" style={{ justifyContent: "space-between", flexWrap: "wrap", marginBottom: 14 }}>
        <div className="a-tabs" style={{ margin: 0 }}>
          {[["all", "All"], ["unread", `Unread (${unread})`], ["read", "Read"]].map(([k, l]) => (
            <button key={k} className={`a-tab ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        <label className="a-search"><Search size={16} /><input placeholder="Search messages…" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      </div>

      {!items ? <div className="a-card">Loading…</div> : !list.length ? (
        <div className="a-card a-empty"><Inbox size={34} /><b>{items.length ? "Nothing here" : "No messages yet"}</b><span>New enquiries from your contact forms will appear here.</span></div>
      ) : list.map((m) => (
        <div className={`a-card a-msg ${m.is_read ? "read" : ""}`} key={m.id}>
          <div className="a-card-h" style={{ marginBottom: 8 }}>
            <div>
              <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>{m.name} {!m.is_read ? <span className="a-pill new">New</span> : null}</h2>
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
              <a className="a-btn a-btn-sm a-btn-red" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your enquiry to Camellia Nexus")}`} onClick={() => !m.is_read && toggleRead(m)}><Reply size={14} /> Reply</a>
              <button className="a-btn a-btn-sm" onClick={() => toggleRead(m)}><Check size={14} /> {m.is_read ? "Mark unread" : "Mark read"}</button>
              <button className="a-btn a-btn-sm a-btn-icon a-btn-danger" onClick={() => setDel(m)} aria-label="Delete"><Trash2 size={14} /></button>
            </div>
          </div>
          <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>{m.message}</p>
        </div>
      ))}
      <Confirm open={!!del} title="Delete this message?" body={`The message from ${del?.name} will be permanently deleted.`} onCancel={() => setDel(null)} onConfirm={remove} />
    </>
  );
}
