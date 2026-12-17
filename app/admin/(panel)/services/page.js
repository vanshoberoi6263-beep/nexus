"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, ExternalLink, Trash2, ArrowUp, ArrowDown, Layers } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { Toggle, Confirm } from "@/components/admin/Fields";
import { seoChecks, ScoreRing } from "@/components/admin/SeoPanel";
import Icon from "@/components/Icon";

export default function ServicesAdmin() {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => adminFetch("/api/admin/services").then((r) => setItems(r.items)).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);

  async function patch(item, body) {
    setItems((list) => list.map((x) => (x.id === item.id ? { ...x, ...body } : x)));
    try { await adminFetch(`/api/admin/services/${item.id}`, { method: "PUT", body }); } catch (e) { setErr(e.message); load(); }
  }
  async function move(i, dir) {
    const list = [...items];
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    const ordered = list.map((x, k) => ({ ...x, sort_order: k + 1 }));
    setItems(ordered);
    try {
      await Promise.all([ordered[i], ordered[j]].map((x) => adminFetch(`/api/admin/services/${x.id}`, { method: "PUT", body: { sort_order: x.sort_order } })));
    } catch (e) { setErr(e.message); load(); }
  }
  async function remove() {
    setBusy(true);
    try { await adminFetch(`/api/admin/services/${del.id}`, { method: "DELETE" }); setItems((l) => l.filter((x) => x.id !== del.id)); setDel(null); }
    catch (e) { setErr(e.message); }
    finally { setBusy(false); }
  }

  return (
    <>
      <PageHead title="Services" subtitle="Each service has its own page on your website. Drag order with the arrows.">
        <Link href="/admin/services/new" className="a-btn a-btn-red"><Plus size={16} /> Add service</Link>
      </PageHead>
      {err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{err}</div> : null}
      <div className="a-card">
        {!items ? "Loading…" : !items.length ? (
          <div className="a-empty"><Layers size={34} /><b>No services yet</b><Link href="/admin/services/new" className="a-btn a-btn-red"><Plus size={16} /> Add your first service</Link></div>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Order</th><th>Service</th><th>SEO</th><th>Visible</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
              <tbody>
                {items.map((s, i) => {
                  const { score } = seoChecks({ title: s.title, slug: s.slug, description: s.description, content: s.content_html, cover: s.cover_url, seo: s.seo || {} });
                  return (
                    <tr key={s.id}>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <button className="a-btn a-btn-icon a-btn-sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={14} /></button>{" "}
                        <button className="a-btn a-btn-icon a-btn-sm" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown size={14} /></button>
                      </td>
                      <td>
                        <Link href={`/admin/services/${s.id}`} style={{ display: "flex", gap: 12, alignItems: "center" }}>
                          <span className="a-ic-s"><Icon name={s.icon} size={18} /></span>
                          <span className="a-title-cell"><b>{s.title}</b><small>/services/{s.slug}</small></span>
                        </Link>
                      </td>
                      <td><ScoreRing score={score} size={40} /></td>
                      <td><Toggle checked={s.is_active} onChange={(v) => patch(s, { is_active: v })} /></td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Link href={`/admin/services/${s.id}`} className="a-btn a-btn-sm"><Pencil size={14} /> Edit</Link>{" "}
                        <a href={`/services/${s.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn-sm a-btn-icon" aria-label="View"><ExternalLink size={14} /></a>{" "}
                        <button className="a-btn a-btn-sm a-btn-icon a-btn-danger" onClick={() => setDel(s)} aria-label="Delete"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Confirm open={!!del} title={`Delete “${del?.title}”?`} body="Its page will disappear from your website. This can't be undone." busy={busy} onCancel={() => setDel(null)} onConfirm={remove} />
    </>
  );
}
