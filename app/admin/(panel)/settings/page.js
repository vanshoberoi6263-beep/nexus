"use client";
import { useState } from "react";
import { PageHead, useAdmin } from "@/components/admin/AdminShell";
import SectionEditor from "@/components/admin/SectionEditor";

const TABS = [
  { k: "site", label: "Brand & site" },
  { k: "contact", label: "Contact details" },
  { k: "admins", label: "Admins & access" },
];

export default function SettingsPage() {
  const [tab, setTab] = useState("site");
  const { user } = useAdmin();
  return (
    <>
      <PageHead title="Settings" subtitle="Brand, contact details and admin access." />
      <div className="a-tabs">
        {TABS.map((t) => <button key={t.k} className={`a-tab ${tab === t.k ? "on" : ""}`} onClick={() => setTab(t.k)}>{t.label}</button>)}
      </div>
      {tab === "site" ? <SectionEditor key="site" sectionKey="site" /> : null}
      {tab === "contact" ? <SectionEditor key="contact" sectionKey="contact" intro="Shown in the footer, contact page, service pages and Google's business schema." /> : null}
      {tab === "admins" ? (
        <div className="a-card">
          <div className="a-card-h"><h2>Admins & access</h2></div>
          <p>You&apos;re signed in as <b>{user?.email}</b>.</p>
          <div className="a-note" style={{ marginTop: 14 }}>
            <b>To add another admin:</b>
            <ol style={{ margin: "8px 0 0", paddingLeft: 20, lineHeight: 1.8 }}>
              <li>In Supabase, open <b>Authentication → Users → Add user</b> and create their login.</li>
              <li>Add their email to <code>ADMIN_EMAILS</code> in your hosting environment variables (comma separated).</li>
              <li>Redeploy. They can now sign in at <code>/admin</code>.</li>
            </ol>
          </div>
          <div className="a-note" style={{ marginTop: 14 }}>
            <b>Reset a password:</b> Supabase → Authentication → Users → ⋯ → Send password recovery.
          </div>
        </div>
      ) : null}
    </>
  );
}
