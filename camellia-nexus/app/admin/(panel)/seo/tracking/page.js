"use client";
import { ExternalLink, Map, Bot, ShieldCheck } from "lucide-react";
import { PageHead } from "@/components/admin/AdminShell";
import SectionEditor from "@/components/admin/SectionEditor";

export default function TrackingSitemap() {
  return (
    <>
      <PageHead title="Tracking & Sitemap" subtitle="Connect analytics tools and control what search engines crawl.">
        <a className="a-btn a-btn-lg" href="/sitemap.xml" target="_blank" rel="noopener noreferrer"><Map size={16} /> sitemap.xml</a>
        <a className="a-btn a-btn-lg" href="/robots.txt" target="_blank" rel="noopener noreferrer"><Bot size={16} /> robots.txt</a>
      </PageHead>
      <div className="a-grid side">
        <div className="a-grid">
          <SectionEditor sectionKey="tracking" intro="Paste only the ID (not the whole code snippet) — the website adds the official code for you. Leave a box empty to switch that tool off." />
          <SectionEditor sectionKey="sitemap" intro="Your sitemap updates automatically when you publish posts or services. Pages set to noindex are always left out." />
        </div>
        <div className="a-sticky">
          <div className="a-card">
            <div className="a-card-h"><h2>Built-in analytics</h2><ShieldCheck size={18} color="#15803d" /></div>
            <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.6 }}>Your own privacy-friendly analytics always runs (Admin → Analytics). The tools on the left are optional extras.</p>
          </div>
          <div className="a-card">
            <div className="a-card-h"><h2>Submit your sitemap</h2></div>
            <ol style={{ paddingLeft: 18, margin: 0, lineHeight: 1.8, fontSize: 14 }}>
              <li>Open Google Search Console</li>
              <li>Sitemaps → enter <code>sitemap.xml</code> → Submit</li>
              <li>Do the same in Bing Webmaster Tools</li>
            </ol>
            <div className="a-row" style={{ marginTop: 12, flexWrap: "wrap" }}>
              <a className="a-btn a-btn-sm" href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Search Console</a>
              <a className="a-btn a-btn-sm" href="https://www.bing.com/webmasters" target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Bing Webmaster</a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
