"use client";
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { PageHead } from "@/components/admin/AdminShell";
import SectionEditor from "@/components/admin/SectionEditor";
import Icon from "@/components/Icon";
import { SECTION_SCHEMAS, keysInGroup } from "@/lib/sections";

const KEYS = keysInGroup("home");

export default function ContentPage() {
  const [key, setKey] = useState(KEYS[0]);
  return (
    <>
      <PageHead title="Home page" subtitle="Edit every section of your home page. Changes go live as soon as you save.">
        <a className="a-btn" href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> Preview home</a>
      </PageHead>
      <div className="a-grid side" style={{ gridTemplateColumns: "240px minmax(0,1fr)" }}>
        <div className="a-card a-sticky" style={{ padding: 10, gap: 2 }}>
          {KEYS.map((k) => (
            <button key={k} className={`adm-link ${key === k ? "on" : ""}`} style={{ border: 0, background: key === k ? undefined : "none", cursor: "pointer", font: "inherit", textAlign: "left", width: "100%" }} onClick={() => setKey(k)}>
              <Icon name={SECTION_SCHEMAS[k].icon} size={17} /> {SECTION_SCHEMAS[k].label}
            </button>
          ))}
        </div>
        <SectionEditor key={key} sectionKey={key} />
      </div>
    </>
  );
}
