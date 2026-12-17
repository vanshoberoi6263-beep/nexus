"use client";
import { useEffect, useState } from "react";
import { adminFetch } from "./api";
import ImageField from "./ImageField";
import { Toggle } from "./Fields";

// Config for the two editable lists
export const COLLECTIONS = {
  projects: {
    label: "Work / Projects",
    endpoint: "/api/admin/projects",
    blank: { title: "New project", category: "", color: "#ffcc00", image_url: "", link: "", sort_order: 99, is_active: true },
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "category", label: "Category tag", type: "text" },
      { name: "image_url", label: "Cover image", type: "image" },
      { name: "link", label: "Link (optional)", type: "text" },
      { name: "color", label: "Colour", type: "color" },
      { name: "sort_order", label: "Order", type: "number" },
      { name: "is_active", label: "Show on site", type: "bool" },
    ],
  },
};

function ItemForm({ cfg, item, onSaved, onDeleted }) {
  const [row, setRow] = useState(item);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState({ ok: "", err: "" });
  const isNew = !item.id;

  const set = (k, v) => setRow((r) => ({ ...r, [k]: v }));

  async function save() {
    setBusy(true);
    setNote({ ok: "", err: "" });
    try {
      const r = isNew
        ? await adminFetch(cfg.endpoint, { method: "POST", body: row })
        : await adminFetch(`${cfg.endpoint}/${item.id}`, { method: "PUT", body: row });
      setRow(r.item);
      setNote({ ok: "Saved ✓", err: "" });
      onSaved(r.item, isNew);
    } catch (e) {
      setNote({ ok: "", err: e.message });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (isNew) return onDeleted(item);
    if (!confirm(`Delete "${row.title}"? This can't be undone.`)) return;
    setBusy(true);
    try {
      await adminFetch(`${cfg.endpoint}/${item.id}`, { method: "DELETE" });
      onDeleted(item);
    } catch (e) {
      setNote({ ok: "", err: e.message });
      setBusy(false);
    }
  }

  return (
    <div className="a-card a-item" style={{ borderLeft: `6px solid ${row.color || "#ccc"}` }}>
      <div className="a-fields a-fields-2">
        {cfg.fields.map((f) => (
          <div className={`a-field ${f.type === "image" || f.type === "textarea" ? "a-span2" : ""}`} key={f.name}>
            <label className="a-label">{f.label}</label>
            {f.type === "textarea" ? (
              <textarea className="a-input" rows={3} value={row[f.name] || ""} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === "image" ? (
              <ImageField value={row[f.name]} onChange={(v) => set(f.name, v)} />
            ) : f.type === "color" ? (
              <div className="a-row">
                <input type="color" className="a-color" value={row[f.name] || "#000000"} onChange={(e) => set(f.name, e.target.value)} />
                <input className="a-input" value={row[f.name] || ""} onChange={(e) => set(f.name, e.target.value)} />
              </div>
            ) : f.type === "bool" ? (
              <Toggle checked={!!row[f.name]} onChange={(v) => set(f.name, v)} label={row[f.name] ? "Visible" : "Hidden"} />
            ) : (
              <input
                className="a-input"
                type={f.type === "number" ? "number" : "text"}
                value={row[f.name] ?? ""}
                onChange={(e) => set(f.name, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>
      <div className="a-savebar">
        {note.ok ? <span className="a-ok">{note.ok}</span> : null}
        {note.err ? <span className="a-err">{note.err}</span> : null}
        <button className="a-btn a-btn-danger" onClick={remove} disabled={busy}>Delete</button>
        <button className="a-btn a-btn-red" onClick={save} disabled={busy}>{busy ? "Saving…" : isNew ? "Create" : "Save"}</button>
      </div>
    </div>
  );
}

export default function CollectionEditor({ type }) {
  const cfg = COLLECTIONS[type];
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    setItems(null);
    adminFetch(cfg.endpoint).then((r) => setItems(r.items)).catch((e) => setErr(e.message));
  }, [cfg.endpoint]);

  if (err) return <div className="a-card a-err">{err}</div>;
  if (!items) return <div className="a-card">Loading…</div>;

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <div className="a-head">
        <h2 className="a-h2">{cfg.label}</h2>
        <button className="a-btn a-btn-red" onClick={() => setItems([{ ...cfg.blank, _key: Date.now() }, ...items])}>+ Add new</button>
      </div>
      {items.length === 0 ? <div className="a-card">Nothing here yet.</div> : null}
      {items.map((it) => (
        <ItemForm
          key={it.id || it._key}
          cfg={cfg}
          item={it}
          onSaved={(saved, wasNew) =>
            wasNew ? setItems((list) => list.map((x) => (x === it ? saved : x))) : null
          }
          onDeleted={(gone) => setItems((list) => list.filter((x) => x !== gone))}
        />
      ))}
    </div>
  );
}
