"use client";
import { useRef, useState } from "react";
import { Upload, Trash2 } from "lucide-react";
import { uploadImage } from "./api";

// Image picker: drag & drop, click to upload (to Supabase Storage), or paste a URL.
export default function ImageField({ value, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);

  async function handle(file) {
    if (!file) return;
    setBusy(true);
    setErr("");
    try {
      onChange(await uploadImage(file));
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className={`a-drop ${over ? "over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files?.[0]); }}
    >
      <div className="a-image" style={{ padding: 8 }}>
        <div className="a-thumb">{value ? <img src={value} alt="" /> : <span>{busy ? "Uploading…" : "Drop image"}</span>}</div>
        <div style={{ flex: 1, display: "grid", gap: 8, minWidth: 0 }}>
          <input className="a-input" placeholder="https://… or drop / upload an image" value={value || ""} onChange={(e) => onChange(e.target.value)} />
          <div className="a-row" style={{ flexWrap: "wrap" }}>
            <button type="button" className="a-btn a-btn-blue a-btn-sm" onClick={() => input.current?.click()} disabled={busy}>
              <Upload size={14} /> {busy ? "Uploading…" : "Upload"}
            </button>
            {value ? <button type="button" className="a-btn a-btn-sm a-btn-danger" onClick={() => onChange("")}><Trash2 size={14} /> Remove</button> : null}
          </div>
          {err ? <div className="a-err">{err}</div> : null}
        </div>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
    </div>
  );
}
