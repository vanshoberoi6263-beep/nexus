"use client";
import { useMemo } from "react";
import { CheckCircle2, XCircle, AlertCircle, Globe } from "lucide-react";
import ImageField from "./ImageField";
import { Toggle, CharCount, Label } from "./Fields";

const strip = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** Run the SEO checklist for a post or service. */
export function seoChecks({ title, slug, description, content, cover, seo = {} }) {
  const metaTitle = seo.meta_title || title || "";
  const metaDesc = seo.meta_description || description || "";
  const text = strip(content);
  const words = text ? text.split(" ").length : 0;
  const kw = String(seo.focus_keyword || "").trim().toLowerCase();
  const has = (s) => kw && String(s || "").toLowerCase().includes(kw);
  const h2 = (String(content || "").match(/<h2/gi) || []).length;
  const imgs = String(content || "").match(/<img[^>]*>/gi) || [];
  const imgsNoAlt = imgs.filter((i) => !/alt="[^"]+"/i.test(i)).length;
  const links = (String(content || "").match(/<a /gi) || []).length;

  const c = [];
  const add = (ok, label, warn) => c.push({ status: ok ? "ok" : warn ? "warn" : "bad", label });
  add(metaTitle.length >= 30 && metaTitle.length <= 60, `Meta title is ${metaTitle.length} characters (aim for 30–60)`, metaTitle.length > 0);
  add(metaDesc.length >= 70 && metaDesc.length <= 160, `Meta description is ${metaDesc.length} characters (aim for 70–160)`, metaDesc.length > 0);
  add(!!(seo.og_image || cover), "Has a social share image");
  add(words >= 300, `Content has ${words} words (300+ recommended)`, words >= 120);
  add(h2 >= 2, `Uses ${h2} H2 subheadings (2+ helps readers and Google)`, h2 === 1);
  add(imgsNoAlt === 0, imgs.length ? `${imgs.length - imgsNoAlt}/${imgs.length} images have alt text` : "No images without alt text");
  add(links >= 1, `${links} link(s) in the content (link to related pages)`, true);
  add(!!slug && slug.length <= 60 && !/[^a-z0-9-]/.test(slug), "URL slug is short and clean");
  if (kw) {
    add(has(metaTitle), "Focus keyword in the meta title");
    add(has(metaDesc), "Focus keyword in the meta description");
    add(has(slug?.replace(/-/g, " ")), "Focus keyword in the URL", true);
    add(has(text.slice(0, 600)), "Focus keyword in the first paragraph", true);
  } else {
    c.push({ status: "warn", label: "Set a focus keyword to get keyword tips" });
  }
  const score = Math.round((c.reduce((s, x) => s + (x.status === "ok" ? 1 : x.status === "warn" ? 0.5 : 0), 0) / c.length) * 100);
  return { checks: c, score };
}

/** Quick score from metadata only (for list views without full content). */
export function seoLite({ title, description, cover, seo = {} }) {
  const t = (seo.meta_title || title || "").length;
  const d = (seo.meta_description || description || "").length;
  let pts = 0;
  pts += t >= 30 && t <= 60 ? 1 : t ? 0.5 : 0;
  pts += d >= 70 && d <= 160 ? 1 : d ? 0.5 : 0;
  pts += seo.og_image || cover ? 1 : 0;
  pts += seo.focus_keyword ? 1 : 0;
  return Math.round((pts / 4) * 100);
}

export function ScoreRing({ score, size = 64 }) {
  const color = score >= 80 ? "#15803d" : score >= 50 ? "#b45309" : "#e0112b";
  return (
    <svg className="score-ring" viewBox="0 0 64 64" style={{ width: size, height: size }} aria-label={`SEO score ${score}`}>
      <circle cx="32" cy="32" r="27" fill="none" stroke="#f1ecec" strokeWidth="7" />
      <circle cx="32" cy="32" r="27" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" pathLength="100" strokeDasharray={`${score} 100`} transform="rotate(-90 32 32)" />
      <text x="32" y="37" textAnchor="middle" fontSize="16" fontWeight="800" fill={color} fontFamily="system-ui">{score}</text>
    </svg>
  );
}

export function SerpPreview({ url, title, description }) {
  const host = (() => { try { return new URL(url).hostname; } catch { return "yourwebsite.com"; } })();
  const path = (() => { try { return new URL(url).pathname.split("/").filter(Boolean).join(" › "); } catch { return ""; } })();
  return (
    <div className="serp">
      <div className="serp-url">
        <span className="serp-fav"><Globe size={14} /></span>
        <span><b style={{ fontWeight: 400 }}>{host}</b><small>{host}{path ? ` › ${path}` : ""}</small></span>
      </div>
      <div className="serp-title">{title || "Page title"}</div>
      <div className="serp-desc">{description || "Add a meta description so Google shows a helpful summary here."}</div>
    </div>
  );
}

export default function SeoPanel({ seo = {}, onChange, base, path, title, description, content, cover, slug, siteUrl }) {
  const set = (k, v) => onChange({ ...seo, [k]: v });
  const { checks, score } = useMemo(() => seoChecks({ title, slug, description, content, cover, seo }), [title, slug, description, content, cover, seo]);
  const metaTitle = seo.meta_title || title;
  const metaDesc = seo.meta_description || description;
  const schemaErr = (() => {
    if (!seo.schema_json?.trim()) return "";
    try { JSON.parse(seo.schema_json); return ""; } catch (e) { return "Invalid JSON — it won't be added until fixed."; }
  })();

  return (
    <div className="a-grid">
      <div className="a-card">
        <div className="a-card-h">
          <h2>SEO score</h2>
        </div>
        <div className="score">
          <ScoreRing score={score} />
          <div style={{ fontSize: 13, color: "var(--muted)" }}>
            {score >= 80 ? "Great — this page is well optimised." : score >= 50 ? "Good start. Fix the items below to rank better." : "Needs work. Follow the checklist below."}
          </div>
        </div>
        <div className="checks">
          {checks.map((c, i) => (
            <div key={i} className={`check ${c.status}`}>
              {c.status === "ok" ? <CheckCircle2 size={16} /> : c.status === "warn" ? <AlertCircle size={16} /> : <XCircle size={16} />}
              <span>{c.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="a-card">
        <div className="a-card-h"><h2>Search & social</h2></div>
        <div className="a-fields">
          <SerpPreview url={`${siteUrl || base || "https://yourwebsite.com"}${path}`} title={metaTitle} description={metaDesc} />
          <div>
            <Label>Focus keyword</Label>
            <input className="a-input" placeholder="e.g. local seo checklist" value={seo.focus_keyword || ""} onChange={(e) => set("focus_keyword", e.target.value)} />
          </div>
          <div>
            <Label right={<CharCount value={metaTitle} min={30} max={60} />}>Meta title</Label>
            <input className="a-input" placeholder={title} value={seo.meta_title || ""} onChange={(e) => set("meta_title", e.target.value)} />
          </div>
          <div>
            <Label right={<CharCount value={metaDesc} min={70} max={160} />}>Meta description</Label>
            <textarea className="a-input" rows={3} placeholder={description} value={seo.meta_description || ""} onChange={(e) => set("meta_description", e.target.value)} />
          </div>
          <div>
            <Label>Extra keywords <span className="a-hint">comma separated</span></Label>
            <input className="a-input" value={seo.keywords || ""} onChange={(e) => set("keywords", e.target.value)} />
          </div>
          <div>
            <Label>Social share image <span className="a-hint">1200 × 630 (uses cover if empty)</span></Label>
            <ImageField value={seo.og_image || ""} onChange={(v) => set("og_image", v)} />
          </div>
          <div className="og-card">
            <div className="og-img">{seo.og_image || cover ? <img src={seo.og_image || cover} alt="" /> : null}</div>
            <div className="og-b"><small>{(() => { try { return new URL(siteUrl || "https://yourwebsite.com").hostname; } catch { return ""; } })()}</small><b>{metaTitle}</b></div>
          </div>
          <div>
            <Label>Canonical URL <span className="a-hint">only if this content lives elsewhere first</span></Label>
            <input className="a-input" placeholder="https://…" value={seo.canonical || ""} onChange={(e) => set("canonical", e.target.value)} />
          </div>
          <Toggle checked={seo.noindex === "true" || seo.noindex === true} onChange={(v) => set("noindex", v ? "true" : "false")} label="Hide this page from search engines (noindex)" />
          <div>
            <Label right={schemaErr ? <span className="a-count bad">{schemaErr}</span> : null}>Custom schema (JSON-LD) <span className="a-hint">optional, advanced</span></Label>
            <textarea className="a-input mono" rows={5} placeholder='{"@context":"https://schema.org","@type":"HowTo", ...}' value={seo.schema_json || ""} onChange={(e) => set("schema_json", e.target.value)} />
          </div>
        </div>
      </div>
    </div>
  );
}
