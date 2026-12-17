"use client";
import { useState } from "react";
import { PageHead } from "@/components/admin/AdminShell";
import SectionEditor from "@/components/admin/SectionEditor";

const TABS = [
  { k: "seo", label: "Global SEO", intro: "Defaults for every page. Individual pages can override these in Pages SEO." },
  { k: "seo_pages", label: "Main page defaults", intro: "Default titles and descriptions for Home, Services, About, Blog and Contact. Pages SEO overrides win over these." },
  { k: "seo_org", label: "Business schema", intro: "Used for Google's Organization schema and local search. Fill in what applies." },
];

export default function SeoSettings() {
  const [tab, setTab] = useState("seo");
  const t = TABS.find((x) => x.k === tab);
  return (
    <>
      <PageHead title="SEO settings" subtitle="Website URL, title template, verification codes and business details." />
      <div className="seg big" style={{ marginBottom: 16 }}>
        {TABS.map((x) => <button key={x.k} className={`seg-b ${tab === x.k ? "on" : ""}`} onClick={() => setTab(x.k)}>{x.label}</button>)}
      </div>
      <SectionEditor key={tab} sectionKey={tab} intro={t.intro} />
    </>
  );
}
