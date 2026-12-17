"use client";
import { useState } from "react";
import Icon, { ICON_NAMES } from "@/components/Icon";

export function Toggle({ checked, onChange, label }) {
  return (
    <label className="a-toggle">
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="a-switch" />
      {label}
    </label>
  );
}

/** Character counter coloured against an ideal range (e.g. SEO title 30–60). */
export function CharCount({ value = "", min = 0, max }) {
  const n = String(value || "").length;
  const cls = !max ? "" : n === 0 ? "bad" : n > max ? "bad" : n < min ? "warn" : "ok";
  return <span className={`a-count ${cls}`}>{n}{max ? ` / ${max}` : ""}</span>;
}

export function Label({ children, right }) {
  return <label className="a-label"><span>{children}</span>{right}</label>;
}

export function IconPicker({ value, onChange }) {
  const [q, setQ] = useState("");
  const list = ICON_NAMES.filter((n) => n.toLowerCase().includes(q.toLowerCase()));
  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div className="a-row">
        <span className="a-ic-s"><Icon name={value} size={20} /></span>
        <input className="a-input" placeholder="Search icons…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="a-icons">
        {list.map((n) => (
          <button type="button" key={n} title={n} className={`a-icon-btn ${value === n ? "on" : ""}`} onClick={() => onChange(n)}>
            <Icon name={n} size={20} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Comma/enter separated tags */
export function TagsInput({ value = [], onChange, placeholder = "Add a tag and press Enter" }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const t = draft.trim().replace(/,$/, "");
    if (t && !value.includes(t)) onChange([...value, t]);
    setDraft("");
  };
  return (
    <div className="a-input" style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: 7 }}>
      {value.map((t) => (
        <span key={t} className="a-pill new">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} style={{ border: 0, background: "none", cursor: "pointer", color: "inherit", padding: 0 }} aria-label={`Remove ${t}`}>×</button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); } if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1)); }}
        onBlur={add}
        placeholder={value.length ? "" : placeholder}
        style={{ border: 0, outline: 0, flex: 1, minWidth: 140, font: "inherit", padding: "4px 6px" }}
      />
    </div>
  );
}

/** List of plain strings */
export function StringList({ value, onChange, placeholder }) {
  const list = Array.isArray(value) ? value : [];
  return (
    <div className="a-list">
      {list.map((item, i) => (
        <div className="a-row" key={i}>
          <input className="a-input" value={item} placeholder={placeholder} onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))} />
          <button type="button" className="a-btn a-btn-icon a-btn-danger" onClick={() => onChange(list.filter((_, j) => j !== i))} aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" className="a-btn a-btn-sm" style={{ justifySelf: "start" }} onClick={() => onChange([...list, ""])}>+ Add</button>
    </div>
  );
}

/** List of {q, a} style objects */
export function ObjectList({ value, onChange, fields }) {
  const list = Array.isArray(value) ? value : [];
  const blank = Object.fromEntries(fields.map((f) => [f.name, ""]));
  return (
    <div className="a-list">
      {list.map((item, i) => (
        <div className="a-obj" key={i}>
          {fields.map((f) => (
            <div key={f.name}>
              <span className="a-sublabel">{f.label}</span>
              {f.type === "textarea" ? (
                <textarea className="a-input" rows={2} value={item[f.name] || ""} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, [f.name]: e.target.value } : x)))} />
              ) : (
                <input className="a-input" value={item[f.name] || ""} onChange={(e) => onChange(list.map((x, j) => (j === i ? { ...x, [f.name]: e.target.value } : x)))} />
              )}
            </div>
          ))}
          <div className="a-row" style={{ justifyContent: "flex-end", marginTop: 4 }}>
            <button type="button" className="a-btn a-btn-sm" disabled={i === 0} onClick={() => { const c = [...list]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; onChange(c); }}>↑</button>
            <button type="button" className="a-btn a-btn-sm" disabled={i === list.length - 1} onClick={() => { const c = [...list]; [c[i + 1], c[i]] = [c[i], c[i + 1]]; onChange(c); }}>↓</button>
            <button type="button" className="a-btn a-btn-sm a-btn-danger" onClick={() => onChange(list.filter((_, j) => j !== i))}>Remove</button>
          </div>
        </div>
      ))}
      <button type="button" className="a-btn a-btn-sm" style={{ justifySelf: "start" }} onClick={() => onChange([...list, blank])}>+ Add item</button>
    </div>
  );
}

/** Small confirm dialog */
export function Confirm({ open, title, body, confirmText = "Delete", onCancel, onConfirm, busy }) {
  if (!open) return null;
  return (
    <div className="a-modal-bg" onClick={onCancel}>
      <div className="a-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h3>{title}</h3>
        <p style={{ color: "var(--muted)" }}>{body}</p>
        <div className="a-row" style={{ justifyContent: "flex-end" }}>
          <button className="a-btn" onClick={onCancel}>Cancel</button>
          <button className="a-btn a-btn-red" onClick={onConfirm} disabled={busy}>{busy ? "Working…" : confirmText}</button>
        </div>
      </div>
    </div>
  );
}
