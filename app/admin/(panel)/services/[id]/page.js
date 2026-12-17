"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, ExternalLink, Trash2, CheckCircle2 } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import ImageField from "@/components/admin/ImageField";
import { Toggle, Label, IconPicker, StringList, ObjectList, Confirm, CharCount } from "@/components/admin/Fields";
import { useSiteUrl, useUnsavedWarning, slugify } from "@/components/admin/hooks";

const BLANK = { title: "", slug: "", description: "", icon: "Sparkles", color: "#e0112b", cover_url: "", image_url: "", content_html: "", features: [], faq: [], seo: {}, is_active: true, sort_order: 99 };

export default function ServiceEditor({ params }) {
  const { id } = use(params);
  const isNew = id === "new";
  const router = useRouter();
  const siteUrl = useSiteUrl();
  const [s, setS] = useState(isNew ? BLANK : null);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState({ saving: false, msg: "", err: "" });
  const [del, setDel] = useState(false);
  useUnsavedWarning(dirty);

  useEffect(() => {
    if (isNew) return;
    adminFetch(`/api/admin/services/${id}`).then((r) => setS({ ...BLANK, ...r.item, seo: r.item.seo || {} })).catch((e) => setState({ saving: false, msg: "", err: e.message }));
  }, [id, isNew]);

  const set = (k, v) => {
    setDirty(true);
    setS((cur) => {
      const next = { ...cur, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(v);
      return next;
    });
  };

  async function save() {
    if (!s.title.trim()) return setState({ saving: false, msg: "", err: "Please add a title." });
    setState({ saving: true, msg: "", err: "" });
    try {
      const r = isNew
        ? await adminFetch("/api/admin/services", { method: "POST", body: s })
        : await adminFetch(`/api/admin/services/${id}`, { method: "PUT", body: s });
      setDirty(false);
      setState({ saving: false, msg: "Saved — live on your website.", err: "" });
      if (isNew) router.replace(`/admin/services/${r.item.id}`);
      else setS({ ...BLANK, ...r.item });
    } catch (e) {
      setState({ saving: false, msg: "", err: e.message });
    }
  }
  async function remove() {
    await adminFetch(`/api/admin/services/${id}`, { method: "DELETE" });
    setDirty(false);
    router.replace("/admin/services");
  }

  if (!s) return <div className="a-card">{state.err ? <span className="a-err">{state.err}</span> : "Loading…"}</div>;

  return (
    <>
      <PageHead title={isNew ? "New service" : s.title || "Edit service"} subtitle={isNew ? "Create a service with its own page." : `/services/${s.slug}`}>
        <Link href="/admin/services" className="a-btn"><ArrowLeft size={16} /> All services</Link>
        {!isNew ? <a href={`/services/${s.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn"><ExternalLink size={16} /> View</a> : null}
        <button className="a-btn a-btn-red" onClick={save} disabled={state.saving}><Save size={16} /> {state.saving ? "Saving…" : "Save"}</button>
      </PageHead>
      {state.msg ? <div className="a-card" style={{ marginBottom: 16 }}><span className="a-ok"><CheckCircle2 size={16} /> {state.msg}</span></div> : null}
      {state.err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{state.err}</div> : null}

      <div className="a-grid side">
        <div className="a-grid">
          <div className="a-card">
            <div className="a-fields">
              <div>
                <Label right={<CharCount value={s.title} max={70} min={4} />}>Service name</Label>
                <input className="a-input big" placeholder="e.g. Business Websites" value={s.title} onChange={(e) => set("title", e.target.value)} />
              </div>
              <div>
                <Label>Page URL</Label>
                <div className="a-slug">
                  <span>{(siteUrl || "").replace(/^https?:\/\//, "")}/services/</span>
                  <input className="a-input" value={s.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
                </div>
              </div>
              <div>
                <Label right={<CharCount value={s.description} min={50} max={160} />}>Short description <span className="a-hint">shown on cards and in the page header</span></Label>
                <textarea className="a-input" rows={2} value={s.description} onChange={(e) => set("description", e.target.value)} />
              </div>
            </div>
          </div>

          <div>
            <Label>Page content</Label>
            <RichEditor value={s.content_html} onChange={(v) => set("content_html", v)} placeholder="Describe the service: what's included, who it's for, how it works…" />
          </div>

          <div className="a-card">
            <div className="a-card-h"><h2>What&apos;s included</h2><small>Shown as an animated checklist</small></div>
            <StringList value={s.features} onChange={(v) => set("features", v)} placeholder="e.g. Mobile-first design" />
          </div>

          <div className="a-card">
            <div className="a-card-h"><h2>FAQs</h2><small>Also added to Google as FAQ schema</small></div>
            <ObjectList value={s.faq} onChange={(v) => set("faq", v)} fields={[{ name: "q", label: "Question" }, { name: "a", label: "Answer", type: "textarea" }]} />
          </div>

          <SeoPanel
            seo={s.seo}
            onChange={(v) => set("seo", v)}
            siteUrl={siteUrl}
            path={`/services/${s.slug}`}
            title={s.title}
            description={s.description}
            content={s.content_html}
            cover={s.cover_url}
            slug={s.slug}
          />
        </div>

        <div className="a-sticky">
          <div className="a-card">
            <div className="a-card-h"><h2>Publish</h2></div>
            <div className="a-fields">
              <Toggle checked={s.is_active} onChange={(v) => set("is_active", v)} label={s.is_active ? "Visible on website" : "Hidden"} />
              <div>
                <Label>Order</Label>
                <input className="a-input" type="number" value={s.sort_order} onChange={(e) => set("sort_order", e.target.value)} />
              </div>
              <button className="a-btn a-btn-red" onClick={save} disabled={state.saving}><Save size={16} /> {state.saving ? "Saving…" : isNew ? "Create service" : "Save changes"}</button>
              {!isNew ? <button className="a-btn a-btn-danger" onClick={() => setDel(true)}><Trash2 size={15} /> Delete service</button> : null}
            </div>
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Icon</h2></div>
            <IconPicker value={s.icon} onChange={(v) => set("icon", v)} />
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Cover image</h2></div>
            <ImageField value={s.cover_url} onChange={(v) => set("cover_url", v)} />
          </div>
        </div>
      </div>
      <Confirm open={del} title={`Delete “${s.title}”?`} body="Its page will disappear from your website. This can't be undone." onCancel={() => setDel(false)} onConfirm={remove} />
    </>
  );
}
