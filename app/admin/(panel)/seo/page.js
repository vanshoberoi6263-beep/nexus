"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, FileCode2, Bot, Gauge, SearchCheck, Pencil, Map } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import SectionEditor from "@/components/admin/SectionEditor";
import { seoChecks, ScoreRing, SerpPreview } from "@/components/admin/SeoPanel";
import { useSiteUrl } from "@/components/admin/hooks";

const TABS = [
  { k: "audit", label: "SEO audit" },
  { k: "seo", label: "Global SEO" },
  { k: "seo_pages", label: "Page SEO" },
  { k: "seo_org", label: "Business schema" },
  { k: "tools", label: "Tools" },
];

function Audit({ siteUrl }) {
  const [rows, setRows] = useState(null);
  const [home, setHome] = useState(null);
  useEffect(() => {
    Promise.all([adminFetch("/api/admin/services"), adminFetch("/api/admin/posts"), adminFetch("/api/admin/content/seo")])
      .then(async ([s, p, seo]) => {
        setHome(seo.data);
        // posts list has no content → fetch each post fully (small sites only)
        const full = await Promise.all(p.items.slice(0, 40).map((x) => adminFetch(`/api/admin/posts/${x.id}`).then((r) => r.item).catch(() => x)));
        const list = [
          ...s.items.map((x) => ({ type: "Service", href: `/admin/services/${x.id}`, url: `/services/${x.slug}`, title: x.title, ...seoChecks({ title: x.title, slug: x.slug, description: x.description, content: x.content_html, cover: x.cover_url, seo: x.seo || {} }) })),
          ...full.map((x) => ({ type: "Post", href: `/admin/blog/${x.id}`, url: `/blog/${x.slug}`, title: x.title, draft: x.status !== "published", ...seoChecks({ title: x.title, slug: x.slug, description: x.excerpt, content: x.content_html, cover: x.cover_url, seo: x.seo || {} }) })),
        ].sort((a, b) => a.score - b.score);
        setRows(list);
      })
      .catch(() => setRows([]));
  }, []);

  const avg = rows?.length ? Math.round(rows.reduce((a, b) => a + b.score, 0) / rows.length) : 0;
  const siteIssues = home ? [
    !home.site_url && "Set your website URL (Global SEO) so canonical links and the sitemap use your real domain.",
    !home.google_verification && "Verify your site in Google Search Console and paste the code in Global SEO.",
    !home.og_image && "Add a default social share image (1200×630) in Global SEO.",
    String(home.allow_indexing) === "false" && "Search engines are blocked! Switch on “Allow search engines” in Global SEO.",
    !(home.address_city) && "Add your business address in Business schema — it helps local search.",
  ].filter(Boolean) : [];

  return (
    <div className="a-grid">
      <div className="a-grid c3">
        <div className="kpi hot"><div className="kpi-top"><span>Average SEO score</span></div><b>{rows ? avg : "…"}</b><small>{rows?.length || 0} pages checked</small></div>
        <div className="kpi"><div className="kpi-top"><span>Pages needing work</span></div><b>{rows ? rows.filter((r) => r.score < 60).length : "…"}</b><small>score below 60</small></div>
        <div className="kpi"><div className="kpi-top"><span>Site-wide issues</span></div><b>{home ? siteIssues.length : "…"}</b><small>settings to fix</small></div>
      </div>
      {siteIssues.length ? (
        <div className="a-card">
          <div className="a-card-h"><h2>Site-wide checklist</h2></div>
          <div className="checks">{siteIssues.map((t, i) => <div key={i} className="check warn"><SearchCheck size={16} /> <span>{t}</span></div>)}</div>
        </div>
      ) : null}
      <div className="a-card">
        <div className="a-card-h"><h2>Home page in Google</h2></div>
        {home ? <SerpPreview url={siteUrl || "https://yourwebsite.com"} title={home.default_title} description={home.default_description} /> : null}
      </div>
      <div className="a-card">
        <div className="a-card-h"><h2>Pages & posts</h2><small>Lowest scores first — fix these for quick wins</small></div>
        {!rows ? "Checking…" : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Score</th><th>Page</th><th>Top issue</th><th /></tr></thead>
              <tbody>
                {rows.map((r) => {
                  const issue = r.checks.find((c) => c.status === "bad") || r.checks.find((c) => c.status === "warn");
                  return (
                    <tr key={r.href}>
                      <td><ScoreRing score={r.score} size={42} /></td>
                      <td className="a-title-cell"><b>{r.title}</b><small>{r.type} · {r.url}{r.draft ? " · draft" : ""}</small></td>
                      <td style={{ color: "var(--muted)", fontSize: 13 }}>{issue ? issue.label : "All good ✓"}</td>
                      <td style={{ textAlign: "right" }}><Link className="a-btn a-btn-sm" href={r.href}><Pencil size={14} /> Fix</Link></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Tools({ siteUrl }) {
  const u = siteUrl || "";
  const enc = encodeURIComponent(u);
  const tools = [
    { Icon: Map, t: "Sitemap", d: "Auto-generated list of every page, service and post. Submit it in Google Search Console.", href: "/sitemap.xml" },
    { Icon: Bot, t: "robots.txt", d: "Tells search engines what to crawl. Follows your “Allow indexing” switch.", href: "/robots.txt" },
    { Icon: FileCode2, t: "Rich Results Test", d: "Check the structured data (schema) Google sees on your pages.", href: `https://search.google.com/test/rich-results?url=${enc}` },
    { Icon: Gauge, t: "PageSpeed Insights", d: "Measure Core Web Vitals and loading speed on mobile & desktop.", href: `https://pagespeed.web.dev/analysis?url=${enc}` },
    { Icon: SearchCheck, t: "Google Search Console", d: "See your rankings, clicks and indexing status.", href: "https://search.google.com/search-console" },
  ];
  return (
    <div className="a-grid c2">
      {tools.map(({ Icon: I, t, d, href }) => (
        <a key={t} className="qa" href={href} target="_blank" rel="noopener noreferrer" style={{ alignItems: "flex-start" }}>
          <span className="kpi-ic"><I size={18} /></span>
          <span style={{ display: "grid", gap: 4 }}>
            <span style={{ display: "flex", gap: 6, alignItems: "center" }}>{t} <ExternalLink size={13} /></span>
            <small style={{ color: "var(--muted)", fontWeight: 500 }}>{d}</small>
          </span>
        </a>
      ))}
      <div className="a-note" style={{ gridColumn: "1 / -1" }}>
        Every page automatically gets: meta title & description, canonical URL, Open Graph & Twitter cards, and JSON-LD schema (Organization, WebSite, Service, BlogPosting, FAQPage, BreadcrumbList). Edit each service or post to fine-tune its own SEO.
      </div>
    </div>
  );
}

export default function SeoPage() {
  const [tab, setTab] = useState("audit");
  const siteUrl = useSiteUrl();
  return (
    <>
      <PageHead title="SEO" subtitle="Meta tags, schema, sitemap and an audit of every page." />
      <div className="a-tabs">
        {TABS.map((t) => <button key={t.k} className={`a-tab ${tab === t.k ? "on" : ""}`} onClick={() => setTab(t.k)}>{t.label}</button>)}
      </div>
      {tab === "audit" ? <Audit siteUrl={siteUrl} /> : null}
      {tab === "tools" ? <Tools siteUrl={siteUrl} /> : null}
      {tab === "seo" ? <SectionEditor key="seo" sectionKey="seo" intro="These defaults apply to every page unless a page, service or post sets its own." /> : null}
      {tab === "seo_pages" ? <SectionEditor key="seo_pages" sectionKey="seo_pages" intro="Titles and descriptions for your main pages. Leave empty to use the defaults." /> : null}
      {tab === "seo_org" ? <SectionEditor key="seo_org" sectionKey="seo_org" intro="Used for Google's Organization schema and local search. Fill in what applies." /> : null}
    </>
  );
}
