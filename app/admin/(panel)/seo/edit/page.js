"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, Save, ChevronRight, RotateCcw, CheckCircle2, AlertCircle, XCircle, Info, Copy, Wand2, FileCode2 } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { ScoreRing, SerpPreview } from "@/components/admin/SeoPanel";
import ImageField from "@/components/admin/ImageField";
import { Toggle, CharCount, Confirm } from "@/components/admin/Fields";
import { useUnsavedWarning } from "@/components/admin/hooks";

const TABS = [
  { k: "meta", label: "Meta & robots" },
  { k: "og", label: "Open Graph" },
  { k: "schema", label: "Schema" },
  { k: "images", label: "Image alt text" },
  { k: "sitemap", label: "Sitemap" },
];

// Ready-made schema.org templates for the custom schema box
const TEMPLATES = {
  FAQPage: { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "Your question?", acceptedAnswer: { "@type": "Answer", text: "Your answer." } }] },
  HowTo: { "@context": "https://schema.org", "@type": "HowTo", name: "How to …", step: [{ "@type": "HowToStep", name: "Step 1", text: "Do this first." }, { "@type": "HowToStep", name: "Step 2", text: "Then this." }] },
  LocalBusiness: { "@context": "https://schema.org", "@type": "ProfessionalService", name: "Camellia Nexus", url: "https://", telephone: "+91 …", priceRange: "₹₹", address: { "@type": "PostalAddress", streetAddress: "", addressLocality: "", addressRegion: "", postalCode: "", addressCountry: "IN" }, openingHours: "Mo-Sa 10:00-19:00" },
  Product: { "@context": "https://schema.org", "@type": "Product", name: "Package name", description: "", brand: { "@type": "Brand", name: "Camellia Nexus" }, offers: { "@type": "Offer", price: "0", priceCurrency: "INR", availability: "https://schema.org/InStock" } },
  Event: { "@context": "https://schema.org", "@type": "Event", name: "Webinar name", startDate: "2027-01-15T18:00:00+05:30", eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode", location: { "@type": "VirtualLocation", url: "https://" }, organizer: { "@type": "Organization", name: "Camellia Nexus" } },
  VideoObject: { "@context": "https://schema.org", "@type": "VideoObject", name: "Video title", description: "", thumbnailUrl: "https://", uploadDate: "2027-01-01", contentUrl: "https://" },
  Review: { "@context": "https://schema.org", "@type": "Review", itemReviewed: { "@type": "Organization", name: "Camellia Nexus" }, author: { "@type": "Person", name: "Customer name" }, reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" }, reviewBody: "Real review text from a real customer." },
};

const Field = ({ label, hint, right, children }) => (
  <div className="sf">
    <div className="sf-h"><label>{label}</label>{right}</div>
    {children}
    {hint ? <div className="sf-hint">{hint}</div> : null}
  </div>
);
const Sel = ({ value, onChange, options }) => (
  <select className="a-input" value={value || ""} onChange={(e) => onChange(e.target.value)}>
    {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
  </select>
);
const Icon4 = { error: XCircle, warn: AlertCircle, info: Info };

function Editor() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = sp.get("path") || "/";
  const [d, setD] = useState(null);
  const [ov, setOv] = useState({});
  const [tab, setTab] = useState("meta");
  const [dirty, setDirty] = useState(false);
  const [state, setState] = useState({ busy: false, msg: "", err: "" });
  const [reset, setReset] = useState(false);
  useUnsavedWarning(dirty);

  const load = useCallback(() => {
    setD(null);
    setState({ busy: false, msg: "", err: "" });
    adminFetch(`/api/admin/seo/page?path=${encodeURIComponent(path)}`)
      .then((r) => { setD(r); setOv(r.override || {}); setDirty(false); })
      .catch((e) => setState({ busy: false, msg: "", err: e.message }));
  }, [path]);
  useEffect(() => { load(); }, [load]);

  const set = (k, v) => { setOv((o) => ({ ...o, [k]: v })); setDirty(true); setState((s) => ({ ...s, msg: "" })); };
  const setAlt = (src, v) => { setOv((o) => ({ ...o, image_alts: { ...(o.image_alts || {}), [src]: v } })); setDirty(true); };

  const save = useCallback(async (andNext) => {
    setState({ busy: true, msg: "", err: "" });
    try {
      const r = await adminFetch("/api/admin/seo/page", { method: "PUT", body: { path, data: ov } });
      setOv(r.data);
      setDirty(false);
      if (andNext && d?.next) return router.push(`/admin/seo/edit?path=${encodeURIComponent(d.next)}`);
      setState({ busy: false, msg: "Saved — live on your website.", err: "" });
      load();
    } catch (e) {
      setState({ busy: false, msg: "", err: e.message });
    }
  }, [path, ov, d, router, load]);

  useEffect(() => {
    const h = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (dirty) save(false); } };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [dirty, save]);

  // live preview values (what Google will show after saving)
  const live = useMemo(() => {
    if (!d) return null;
    const t = (ov.meta_title || "").trim() || d.defaults.title;
    const desc = (ov.meta_description || "").trim() || d.defaults.description;
    return {
      title: t, desc,
      ogTitle: (ov.og_title || "").trim() || t,
      ogDesc: (ov.og_description || "").trim() || desc,
      ogImage: (ov.og_image || "").trim() || d.defaults.og_image,
      noindex: ov.robots_index ? ov.robots_index === "noindex" : !!d.defaults.noindex,
    };
  }, [d, ov]);

  const schemaErr = useMemo(() => {
    const s = (ov.schema_custom || "").trim();
    if (!s) return "";
    try { JSON.parse(s); return ""; } catch (e) { return e.message.replace(/^JSON\.parse: /, ""); }
  }, [ov.schema_custom]);

  if (!d) return <div className="a-card">{state.err ? <span className="a-err">{state.err}</span> : "Loading…"}</div>;
  const missingAlt = d.images.filter((im) => !String((ov.image_alts || {})[im.src] ?? im.alt ?? "").trim()).length;
  const url = `${d.base}${path}`;

  return (
    <>
      <PageHead back="/admin/seo" title={d.page.name} subtitle={path}>
        <a className="a-btn a-btn-lg" href={path} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> View</a>
        <button className="a-btn a-btn-lg" onClick={() => save(false)} disabled={state.busy}><Save size={16} /> Save</button>
        <button className="a-btn a-btn-red a-btn-lg" onClick={() => save(true)} disabled={state.busy || !d.next}>Save &amp; next <ChevronRight size={16} /></button>
      </PageHead>
      {state.msg ? <div className="a-flash ok"><CheckCircle2 size={16} /> {state.msg}</div> : null}
      {state.err ? <div className="a-flash err"><XCircle size={16} /> {state.err}</div> : null}
      {dirty ? <div className="a-flash warn"><AlertCircle size={16} /> Unsaved changes — press <kbd>Ctrl S</kbd> or Save.</div> : null}

      <div className="seg big" style={{ marginBottom: 18 }}>
        {TABS.map((t) => (
          <button key={t.k} className={`seg-b ${tab === t.k ? "on" : ""}`} onClick={() => setTab(t.k)}>
            {t.label}{t.k === "images" ? <span className={`seg-n ${missingAlt ? "red" : ""}`}>{missingAlt || d.images.length}</span> : null}
          </button>
        ))}
      </div>

      <div className="a-grid side seo-edit">
        <div className="a-card">
          {tab === "meta" ? (
            <div className="a-fields">
              <Field label="Meta title" right={<CharCount value={live.title} min={30} max={60} />} hint={<>Default from code: “{d.defaults.title}”. Leave empty to use it.</>}>
                <input className="a-input" placeholder={d.defaults.title} value={ov.meta_title || ""} onChange={(e) => set("meta_title", e.target.value)} />
              </Field>
              <Field label="Meta description" right={<CharCount value={live.desc} min={70} max={160} />} hint={d.defaults.description ? <>Default: “{d.defaults.description}”</> : "No default — write one to improve clicks from Google."}>
                <textarea className="a-input" rows={3} placeholder={d.defaults.description} value={ov.meta_description || ""} onChange={(e) => set("meta_description", e.target.value)} />
              </Field>
              <Field label="Focus keyword" hint="The main search phrase this page should rank for. Used by the audit and Keywords page.">
                <input className="a-input" placeholder={d.defaults.focus_keyword || "e.g. website design company in india"} value={ov.focus_keyword || ""} onChange={(e) => set("focus_keyword", e.target.value)} />
              </Field>
              <Field label="Canonical URL" hint="Only change this if the same content lives at another URL that should rank instead.">
                <input className="a-input" placeholder={d.defaults.canonical} value={ov.canonical || ""} onChange={(e) => set("canonical", e.target.value)} />
              </Field>
              <div className="sf-sep">Robots</div>
              <div className="a-fields a-fields-2">
                <Field label="Search engines may…">
                  <Sel value={ov.robots_index} onChange={(v) => set("robots_index", v)} options={[["", `Default (${d.defaults.noindex ? "noindex" : "index"})`], ["index", "Index this page"], ["noindex", "Not index (noindex)"]]} />
                </Field>
                <Field label="Links on this page">
                  <Sel value={ov.robots_follow} onChange={(v) => set("robots_follow", v)} options={[["", "Default (follow)"], ["follow", "Follow links"], ["nofollow", "Don't follow (nofollow)"]]} />
                </Field>
                <Field label="Image preview size in Google">
                  <Sel value={ov.max_image_preview} onChange={(v) => set("max_image_preview", v)} options={[["", "Default (large)"], ["large", "Large"], ["standard", "Standard"], ["none", "None"]]} />
                </Field>
                <Field label="Max snippet length" hint="-1 = no limit">
                  <input className="a-input" type="number" min={-1} placeholder="-1" value={ov.max_snippet ?? ""} onChange={(e) => set("max_snippet", e.target.value)} />
                </Field>
              </div>
              <div className="a-row" style={{ flexWrap: "wrap", gap: 18 }}>
                <Toggle checked={ov.noarchive === "true"} onChange={(v) => set("noarchive", v ? "true" : "")} label="noarchive" />
                <Toggle checked={ov.nosnippet === "true"} onChange={(v) => set("nosnippet", v ? "true" : "")} label="nosnippet" />
                <Toggle checked={ov.noimageindex === "true"} onChange={(v) => set("noimageindex", v ? "true" : "")} label="noimageindex" />
              </div>
            </div>
          ) : null}

          {tab === "og" ? (
            <div className="a-fields">
              <Field label="Share title" right={<CharCount value={live.ogTitle} min={20} max={70} />} hint="Shown on LinkedIn, WhatsApp, Facebook. Empty = meta title.">
                <input className="a-input" placeholder={live.title} value={ov.og_title || ""} onChange={(e) => set("og_title", e.target.value)} />
              </Field>
              <Field label="Share description" right={<CharCount value={live.ogDesc} min={50} max={200} />}>
                <textarea className="a-input" rows={3} placeholder={live.desc} value={ov.og_description || ""} onChange={(e) => set("og_description", e.target.value)} />
              </Field>
              <Field label="Share image" hint="1200 × 630 px works everywhere. Empty = cover image or site default.">
                <ImageField value={ov.og_image || ""} onChange={(v) => set("og_image", v)} />
              </Field>
              <div className="a-fields a-fields-2">
                <Field label="Content type (og:type)">
                  <Sel value={ov.og_type} onChange={(v) => set("og_type", v)} options={[["", `Default (${d.defaults.og_type})`], ["website", "website"], ["article", "article"], ["profile", "profile"]]} />
                </Field>
                <Field label="X / Twitter card">
                  <Sel value={ov.twitter_card} onChange={(v) => set("twitter_card", v)} options={[["", "Default (large image)"], ["summary_large_image", "Large image"], ["summary", "Small square"]]} />
                </Field>
              </div>
              <Field label="X / Twitter title (optional)"><input className="a-input" placeholder={live.ogTitle} value={ov.twitter_title || ""} onChange={(e) => set("twitter_title", e.target.value)} /></Field>
              <Field label="X / Twitter description (optional)"><textarea className="a-input" rows={2} placeholder={live.ogDesc} value={ov.twitter_description || ""} onChange={(e) => set("twitter_description", e.target.value)} /></Field>
            </div>
          ) : null}

          {tab === "schema" ? (
            <div className="a-fields">
              <Toggle checked={ov.schema_preset !== "none"} onChange={(v) => set("schema_preset", v ? "auto" : "none")} label="Output automatic schema for this page (recommended)" />
              <details className="schema-auto" open={ov.schema_preset !== "none"}>
                <summary><FileCode2 size={16} /> Automatic schema ({d.autoSchema.length} items): {d.autoSchema.map((s) => s["@type"]).join(", ")}</summary>
                <pre>{JSON.stringify(d.autoSchema, null, 2)}</pre>
              </details>
              <Field label="Custom schema (JSON-LD)" right={schemaErr ? <span className="a-count bad">Invalid JSON</span> : (ov.schema_custom || "").trim() ? <span className="a-count ok">Valid JSON</span> : null}
                hint={schemaErr ? `Error: ${schemaErr}` : "Added after the automatic schema. Use one object or an array of objects. Only describe things that are really on the page."}>
                <div className="tpl-row">
                  <span className="sf-hint" style={{ margin: 0 }}><Wand2 size={14} /> Insert template:</span>
                  {Object.keys(TEMPLATES).map((k) => (
                    <button key={k} type="button" className="a-btn a-btn-sm" onClick={() => {
                      const cur = (ov.schema_custom || "").trim();
                      let list = [];
                      try { list = cur ? [].concat(JSON.parse(cur)) : []; } catch { list = []; }
                      list.push(TEMPLATES[k]);
                      set("schema_custom", JSON.stringify(list.length === 1 ? list[0] : list, null, 2));
                    }}>{k}</button>
                  ))}
                </div>
                <textarea className="a-input mono" rows={14} spellCheck={false} value={ov.schema_custom || ""} onChange={(e) => set("schema_custom", e.target.value)} placeholder='{"@context":"https://schema.org","@type":"FAQPage", … }' />
              </Field>
              <div className="a-row" style={{ flexWrap: "wrap" }}>
                <button type="button" className="a-btn a-btn-sm" disabled={!(ov.schema_custom || "").trim() || !!schemaErr} onClick={() => set("schema_custom", JSON.stringify(JSON.parse(ov.schema_custom), null, 2))}>Format JSON</button>
                <a className="a-btn a-btn-sm" href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Test in Google Rich Results</a>
                <a className="a-btn a-btn-sm" href={`https://validator.schema.org/#url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Schema.org validator</a>
              </div>
            </div>
          ) : null}

          {tab === "images" ? (
            <div className="a-fields">
              <div className="sf-hint" style={{ margin: 0 }}>Alt text describes an image for Google Images and screen readers. Changes here apply on this page without editing the post.</div>
              {!d.images.length ? <div className="a-empty">No images found on this page&apos;s content.</div> : d.images.map((im) => {
                const v = (ov.image_alts || {})[im.src] ?? im.alt ?? "";
                return (
                  <div key={im.src} className="img-alt">
                    <img src={im.src} alt="" loading="lazy" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="img-alt-h"><b>{im.where}</b>{!String(v).trim() ? <span className="tag-b red">Missing alt</span> : (ov.image_alts || {})[im.src] != null ? <span className="tag-b blue">Edited</span> : null}</div>
                      <div className="img-alt-src" title={im.src}>{im.src.replace(/^https?:\/\//, "").slice(0, 80)}</div>
                      <div className="a-row">
                        <input className="a-input" placeholder="Describe the image, e.g. Team planning a website on a whiteboard" value={v} onChange={(e) => setAlt(im.src, e.target.value)} />
                        {(ov.image_alts || {})[im.src] != null ? <button type="button" className="a-btn a-btn-icon" title="Use original" onClick={() => { const n = { ...(ov.image_alts || {}) }; delete n[im.src]; set("image_alts", n); }}><RotateCcw size={15} /></button> : null}
                      </div>
                      <div className="sf-hint"><CharCount value={v} min={5} max={125} /> {im.original ? <>· Original: “{im.original}”</> : "· No original alt text"}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {tab === "sitemap" ? (
            <div className="a-fields">
              <Field label="Include in sitemap.xml" hint={live.noindex ? "This page is set to noindex, so it's left out of the sitemap automatically." : "Pages in the sitemap are discovered faster by Google."}>
                <Sel value={ov.sitemap_include} onChange={(v) => set("sitemap_include", v)} options={[["", "Default (include)"], ["true", "Include"], ["false", "Exclude"]]} />
              </Field>
              <div className="a-fields a-fields-2">
                <Field label="Priority" hint="Relative importance on your site (0.0 – 1.0)">
                  <Sel value={ov.sitemap_priority} onChange={(v) => set("sitemap_priority", v)} options={[["", "Default"], ...["1.0", "0.9", "0.8", "0.7", "0.6", "0.5", "0.4", "0.3", "0.2", "0.1"].map((x) => [x, x])]} />
                </Field>
                <Field label="Change frequency">
                  <Sel value={ov.sitemap_changefreq} onChange={(v) => set("sitemap_changefreq", v)} options={[["", "Default"], ...["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"].map((x) => [x, x])]} />
                </Field>
              </div>
              <a className="a-btn a-btn-sm" style={{ justifySelf: "start" }} href="/sitemap.xml" target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Open sitemap.xml</a>
            </div>
          ) : null}

          <div className="a-savebar" style={{ justifyContent: "space-between" }}>
            <button className="a-btn a-btn-danger" onClick={() => setReset(true)} disabled={!Object.keys(d.override || {}).length}><RotateCcw size={15} /> Reset to defaults</button>
            <div className="a-row">
              <button className="a-btn" onClick={() => save(false)} disabled={state.busy}><Save size={16} /> Save</button>
              <button className="a-btn a-btn-red" onClick={() => save(true)} disabled={state.busy || !d.next}>Save &amp; next <ChevronRight size={16} /></button>
            </div>
          </div>
        </div>

        <div className="a-sticky">
          <div className="a-card">
            <div className="a-card-h"><h2>Google preview</h2>{live.noindex ? <span className="tag-b grey">Noindex</span> : null}</div>
            <SerpPreview url={url} title={live.title} description={live.desc} />
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Share preview</h2></div>
            <div className="og-card">
              <div className="og-img">{live.ogImage ? <img src={live.ogImage.startsWith(d.base) ? live.ogImage.slice(d.base.length) || "/" : live.ogImage} alt="" onError={(e) => { e.currentTarget.style.display = "none"; }} /> : null}</div>
              <div className="og-b"><small>{d.base.replace(/^https?:\/\//, "")}</small><b>{live.ogTitle}</b><span className="og-d">{live.ogDesc}</span></div>
            </div>
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Page health</h2><ScoreRing score={d.checks.score} size={46} /></div>
            <div className="checks">
              {d.checks.checks.length ? d.checks.checks.map((c, i) => {
                const I = Icon4[c.level];
                return <div key={i} className={`check ${c.level === "error" ? "bad" : c.level === "warn" ? "warn" : "info"}`}><I size={16} /><span>{c.msg}</span></div>;
              }) : <div className="check ok"><CheckCircle2 size={16} /><span>Everything looks great.</span></div>}
            </div>
            <div className="sf-hint" style={{ marginTop: 10 }}>Health updates after you save.</div>
            <button className="a-btn a-btn-sm" style={{ marginTop: 10 }} onClick={() => navigator.clipboard?.writeText(url)}><Copy size={14} /> Copy page URL</button>
          </div>
        </div>
      </div>
      <Confirm open={reset} title="Reset this page's SEO?" body="All custom SEO settings for this page will be removed and the defaults used again." confirmText="Reset"
        onCancel={() => setReset(false)}
        onConfirm={async () => { await adminFetch(`/api/admin/seo/page?path=${encodeURIComponent(path)}`, { method: "DELETE" }); setReset(false); load(); }} />
    </>
  );
}

export default function EditPageSeo() {
  return (
    <Suspense fallback={<div className="a-card">Loading…</div>}>
      <Editor />
    </Suspense>
  );
}
