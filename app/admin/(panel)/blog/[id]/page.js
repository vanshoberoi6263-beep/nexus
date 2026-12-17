"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, Send, ExternalLink, Trash2, CheckCircle2, EyeOff } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import RichEditor from "@/components/admin/RichEditor";
import SeoPanel from "@/components/admin/SeoPanel";
import ImageField from "@/components/admin/ImageField";
import { Toggle, Label, TagsInput, Confirm, CharCount } from "@/components/admin/Fields";
import { useSiteUrl, useUnsavedWarning, slugify } from "@/components/admin/hooks";
import { statusOf } from "@/components/admin/status";

const BLANK = { title: "", slug: "", excerpt: "", content_html: "", cover_url: "", category: "Insights", tags: [], author: "Camellia Nexus Team", status: "draft", featured: false, published_at: null, seo: {} };

// datetime-local needs "YYYY-MM-DDTHH:mm" in local time
const toLocal = (iso) => { if (!iso) return ""; const d = new Date(iso); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };

export default function PostEditor({ params }) {
  const { id } = use(params);
  const isNew = id === "new";
  const router = useRouter();
  const siteUrl = useSiteUrl();
  const [p, setP] = useState(isNew ? BLANK : null);
  const [cats, setCats] = useState([]);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState({ saving: false, msg: "", err: "" });
  const [del, setDel] = useState(false);
  useUnsavedWarning(dirty);

  useEffect(() => {
    adminFetch("/api/admin/posts").then((r) => setCats([...new Set(r.items.map((x) => x.category).filter(Boolean))])).catch(() => {});
    if (isNew) return;
    adminFetch(`/api/admin/posts/${id}`).then((r) => setP({ ...BLANK, ...r.item, tags: r.item.tags || [], seo: r.item.seo || {} })).catch((e) => setState({ saving: false, msg: "", err: e.message }));
  }, [id, isNew]);

  const set = (k, v) => {
    setDirty(true);
    setP((cur) => {
      const next = { ...cur, [k]: v };
      if (k === "title" && !slugTouched) next.slug = slugify(v);
      return next;
    });
  };

  async function save(statusOverride) {
    if (!p.title.trim()) return setState({ saving: false, msg: "", err: "Please add a title." });
    const body = { ...p, status: statusOverride || p.status };
    setState({ saving: true, msg: "", err: "" });
    try {
      const r = isNew
        ? await adminFetch("/api/admin/posts", { method: "POST", body })
        : await adminFetch(`/api/admin/posts/${id}`, { method: "PUT", body });
      setDirty(false);
      const st = statusOf(r.item);
      setState({ saving: false, msg: st.cls === "pub" ? "Published — live on your blog." : st.cls === "sched" ? "Scheduled — it will go live automatically." : "Draft saved.", err: "" });
      if (isNew) router.replace(`/admin/blog/${r.item.id}`);
      else setP({ ...BLANK, ...r.item, tags: r.item.tags || [], seo: r.item.seo || {} });
    } catch (e) {
      setState({ saving: false, msg: "", err: e.message });
    }
  }
  async function remove() {
    await adminFetch(`/api/admin/posts/${id}`, { method: "DELETE" });
    setDirty(false);
    router.replace("/admin/blog");
  }

  if (!p) return <div className="a-card">{state.err ? <span className="a-err">{state.err}</span> : "Loading…"}</div>;
  const st = statusOf(p);
  const published = p.status === "published";

  return (
    <>
      <PageHead title={isNew ? "New blog post" : "Edit post"} subtitle={<span><span className={`a-pill ${st.cls}`}>{st.label}</span> {dirty ? <span className="a-pill sched">Unsaved changes</span> : null}</span>}>
        <Link href="/admin/blog" className="a-btn"><ArrowLeft size={16} /> All posts</Link>
        {!isNew && st.cls === "pub" ? <a href={`/blog/${p.slug}`} target="_blank" rel="noopener noreferrer" className="a-btn"><ExternalLink size={16} /> View</a> : null}
        <button className="a-btn" onClick={() => save(published ? "published" : "draft")} disabled={state.saving}><Save size={16} /> {published ? "Update" : "Save draft"}</button>
        {!published ? <button className="a-btn a-btn-red" onClick={() => save("published")} disabled={state.saving}><Send size={16} /> Publish</button> : null}
      </PageHead>
      {state.msg ? <div className="a-card" style={{ marginBottom: 16 }}><span className="a-ok"><CheckCircle2 size={16} /> {state.msg}</span></div> : null}
      {state.err ? <div className="a-card a-err" style={{ marginBottom: 16 }}>{state.err}</div> : null}

      <div className="a-grid side">
        <div className="a-grid">
          <div className="a-card">
            <div className="a-fields">
              <div>
                <Label right={<CharCount value={p.title} min={20} max={70} />}>Title</Label>
                <input className="a-input big" placeholder="A clear, helpful headline" value={p.title} onChange={(e) => set("title", e.target.value)} />
              </div>
              <div>
                <Label>Post URL</Label>
                <div className="a-slug">
                  <span>{(siteUrl || "").replace(/^https?:\/\//, "")}/blog/</span>
                  <input className="a-input" value={p.slug} onChange={(e) => { setSlugTouched(true); set("slug", slugify(e.target.value)); }} />
                </div>
              </div>
              <div>
                <Label right={<CharCount value={p.excerpt} min={70} max={200} />}>Excerpt <span className="a-hint">shown on cards and at the top of the post</span></Label>
                <textarea className="a-input" rows={3} value={p.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
              </div>
            </div>
          </div>

          <RichEditor value={p.content_html} onChange={(v) => set("content_html", v)} placeholder="Write your article… Use Heading 2 for main sections." />

          <SeoPanel
            seo={p.seo}
            onChange={(v) => set("seo", v)}
            siteUrl={siteUrl}
            path={`/blog/${p.slug}`}
            title={p.title}
            description={p.excerpt}
            content={p.content_html}
            cover={p.cover_url}
            slug={p.slug}
          />
        </div>

        <div className="a-sticky">
          <div className="a-card">
            <div className="a-card-h"><h2>Publishing</h2></div>
            <div className="a-fields">
              <div>
                <Label>Status</Label>
                <select className="a-input" value={p.status} onChange={(e) => set("status", e.target.value)}>
                  <option value="draft">Draft (not visible)</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div>
                <Label>Publish date <span className="a-hint">future = scheduled</span></Label>
                <input className="a-input" type="datetime-local" value={toLocal(p.published_at)} onChange={(e) => set("published_at", e.target.value ? new Date(e.target.value).toISOString() : null)} />
              </div>
              <Toggle checked={p.featured} onChange={(v) => set("featured", v)} label="Featured on blog page" />
              <button className="a-btn a-btn-red" onClick={() => save("published")} disabled={state.saving}><Send size={16} /> {published ? "Update post" : "Publish now"}</button>
              {published ? <button className="a-btn" onClick={() => save("draft")} disabled={state.saving}><EyeOff size={16} /> Unpublish (back to draft)</button> : null}
              {!isNew ? <button className="a-btn a-btn-danger" onClick={() => setDel(true)}><Trash2 size={15} /> Delete post</button> : null}
            </div>
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Cover image</h2></div>
            <ImageField value={p.cover_url} onChange={(v) => set("cover_url", v)} />
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Organise</h2></div>
            <div className="a-fields">
              <div>
                <Label>Category</Label>
                <input className="a-input" list="cats" value={p.category} onChange={(e) => set("category", e.target.value)} />
                <datalist id="cats">{cats.map((c) => <option key={c} value={c} />)}</datalist>
              </div>
              <div>
                <Label>Tags</Label>
                <TagsInput value={p.tags} onChange={(v) => set("tags", v)} />
              </div>
              <div>
                <Label>Author</Label>
                <input className="a-input" value={p.author} onChange={(e) => set("author", e.target.value)} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <Confirm open={del} title="Delete this post?" body="It will be removed from your website. This can't be undone." onCancel={() => setDel(false)} onConfirm={remove} />
    </>
  );
}
