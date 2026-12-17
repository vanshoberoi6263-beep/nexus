"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, Save } from "lucide-react";
import { adminFetch } from "./api";
import ImageField from "./ImageField";
import { Toggle, CharCount, StringList, ObjectList } from "./Fields";
import { SECTION_SCHEMAS } from "@/lib/sections";

function Field({ field, value, onChange }) {
  switch (field.type) {
    case "textarea":
      return <textarea className="a-input" rows={field.max ? 3 : 4} value={value || ""} onChange={(e) => onChange(e.target.value)} />;
    case "image":
      return <ImageField value={value} onChange={onChange} />;
    case "toggle":
      return <Toggle checked={value === true || value === "true"} onChange={(v) => onChange(v ? "true" : "false")} label={value === "true" || value === true ? "On" : "Off"} />;
    case "select":
      return (
        <select className="a-input" value={value || ""} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      );
    case "strings":
      return <StringList value={value} onChange={onChange} />;
    case "objects":
      return <ObjectList value={value} onChange={onChange} fields={field.fields} />;
    default:
      return <input className="a-input" value={value || ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

export default function SectionEditor({ sectionKey, intro }) {
  const schema = SECTION_SCHEMAS[sectionKey];
  const [data, setData] = useState(null);
  const [state, setState] = useState({ saving: false, msg: "", err: "" });
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    let live = true;
    setData(null);
    setDirty(false);
    setState({ saving: false, msg: "", err: "" });
    adminFetch(`/api/admin/content/${sectionKey}`)
      .then((r) => live && setData(r.data))
      .catch((e) => live && setState((s) => ({ ...s, err: e.message })));
    return () => { live = false; };
  }, [sectionKey]);

  async function save(e) {
    e.preventDefault();
    setState({ saving: true, msg: "", err: "" });
    try {
      const r = await adminFetch(`/api/admin/content/${sectionKey}`, { method: "PUT", body: { data } });
      setData(r.data);
      setDirty(false);
      setState({ saving: false, msg: "Saved — the live site is updated.", err: "" });
    } catch (ex) {
      setState({ saving: false, msg: "", err: ex.message });
    }
  }

  if (!data) return <div className="a-card">{state.err ? <div className="a-err">{state.err}</div> : "Loading…"}</div>;

  return (
    <form className="a-card" onSubmit={save}>
      <div className="a-card-h">
        <h2>{schema.label}</h2>
        {dirty ? <span className="a-pill sched">Unsaved changes</span> : null}
      </div>
      {intro ? <div className="a-note" style={{ marginBottom: 16 }}>{intro}</div> : null}
      <div className="a-fields">
        {schema.fields.map((f) => (
          <div key={f.name}>
            <label className="a-label">
              <span>{f.label}</span>
              {f.max ? <CharCount value={data[f.name]} min={Math.round(f.max * 0.5)} max={f.max} /> : null}
            </label>
            <Field field={f} value={data[f.name]} onChange={(v) => { setData({ ...data, [f.name]: v }); setDirty(true); }} />
          </div>
        ))}
      </div>
      <div className="a-savebar">
        {state.msg ? <span className="a-ok"><CheckCircle2 size={16} /> {state.msg}</span> : null}
        {state.err ? <span className="a-err">{state.err}</span> : null}
        <button className="a-btn a-btn-red" type="submit" disabled={state.saving}>
          <Save size={16} /> {state.saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
