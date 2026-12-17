"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { RefreshCw, XCircle, AlertCircle, Info, ChevronDown, Pencil, Gauge, ImageOff, EyeOff, CheckCircle2 } from "lucide-react";
import { adminFetch } from "@/components/admin/api";
import { PageHead } from "@/components/admin/AdminShell";
import { ScoreRing } from "@/components/admin/SeoPanel";

const LV = { error: { I: XCircle, cls: "bad", label: "Errors" }, warn: { I: AlertCircle, cls: "warn", label: "Warnings" }, info: { I: Info, cls: "info", label: "Notices" } };

export default function SeoAudit() {
  const [a, setA] = useState(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [lvl, setLvl] = useState("all");
  const [open, setOpen] = useState({});

  const run = useCallback(() => {
    setBusy(true);
    adminFetch("/api/admin/seo/audit").then((r) => { setA(r); setErr(""); }).catch((e) => setErr(e.message)).finally(() => setBusy(false));
  }, []);
  useEffect(() => { run(); }, [run]);

  const list = useMemo(() => (a?.results || []).filter((r) => lvl === "all" || r.checks.some((c) => c.level === lvl)), [a, lvl]);
  const s = a?.summary;

  return (
    <>
      <PageHead title="SEO Audit" subtitle="A health check of every live page — fix the red items first for the quickest wins.">
        <button className="a-btn a-btn-lg" onClick={run} disabled={busy}><RefreshCw size={16} className={busy ? "spin" : ""} /> {busy ? "Checking…" : "Run audit again"}</button>
      </PageHead>
      {err ? <div className="a-flash err"><XCircle size={16} /> {err}</div> : null}

      <div className="a-grid c4" style={{ marginBottom: 16 }}>
        <div className="kpi hot"><div className="kpi-top"><span>Site SEO score</span><span className="kpi-ic"><Gauge size={18} /></span></div><b>{s ? s.score : "…"}<small style={{ fontSize: 16, opacity: .8 }}>/100</small></b><small>{s ? `${s.pages} live pages checked` : ""}</small></div>
        <div className="kpi"><div className="kpi-top"><span>Errors</span><span className="kpi-ic"><XCircle size={18} /></span></div><b>{s ? s.errors : "…"}</b><small>{s ? `${s.warnings} warnings` : ""}</small></div>
        <div className="kpi"><div className="kpi-top"><span>Images without alt</span><span className="kpi-ic"><ImageOff size={18} /></span></div><b>{s ? s.missingAlt : "…"}</b><small>Fix in Pages SEO → Image alt text</small></div>
        <div className="kpi"><div className="kpi-top"><span>Hidden from Google</span><span className="kpi-ic"><EyeOff size={18} /></span></div><b>{s ? s.noindex : "…"}</b><small>pages set to noindex</small></div>
      </div>

      {a?.site?.length ? (
        <div className="a-card" style={{ marginBottom: 16 }}>
          <div className="a-card-h"><h2>Site-wide</h2></div>
          <div className="checks">
            {a.site.map((x, i) => {
              const { I, cls } = LV[x.level];
              return <div key={i} className={`check ${cls}`} style={{ alignItems: "center" }}><I size={16} /><span style={{ flex: 1 }}>{x.msg}</span><Link className="a-btn a-btn-sm" href={x.fix}>Fix</Link></div>;
            })}
          </div>
        </div>
      ) : null}

      <div className="a-card">
        <div className="a-card-h">
          <h2>Pages</h2>
          <div className="seg">
            {[["all", "All pages"], ["error", "With errors"], ["warn", "With warnings"]].map(([k, l]) => (
              <button key={k} className={`seg-b ${lvl === k ? "on" : ""}`} onClick={() => setLvl(k)}>{l}</button>
            ))}
          </div>
        </div>
        {!a ? <div className="a-empty">Checking every page…</div> : !list.length ? (
          <div className="a-empty"><CheckCircle2 size={30} />Nothing to fix here. 🎉</div>
        ) : list.map((r) => {
          const errs = r.checks.filter((c) => c.level === "error").length;
          const warns = r.checks.filter((c) => c.level === "warn").length;
          const isOpen = !!open[r.path];
          return (
            <div key={r.path} className={`audit-row ${isOpen ? "open" : ""}`}>
              <button className="audit-h" onClick={() => setOpen((o) => ({ ...o, [r.path]: !o[r.path] }))} aria-expanded={isOpen}>
                <ScoreRing score={r.score} size={44} />
                <span className="audit-t"><b>{r.name}</b><small>{r.section} · {r.path}</small></span>
                {errs ? <span className="tag-b red">{errs} error{errs > 1 ? "s" : ""}</span> : null}
                {warns ? <span className="tag-b amber">{warns} warning{warns > 1 ? "s" : ""}</span> : null}
                {!errs && !warns ? <span className="tag-b green">Good</span> : null}
                <ChevronDown size={18} className="audit-chev" />
              </button>
              {isOpen ? (
                <div className="audit-body">
                  <div className="checks" style={{ marginTop: 0 }}>
                    {r.checks.length ? r.checks.map((c, i) => {
                      const { I, cls } = LV[c.level];
                      return <div key={i} className={`check ${cls}`}><I size={16} /><span>{c.msg}</span></div>;
                    }) : <div className="check ok"><CheckCircle2 size={16} /><span>No issues found.</span></div>}
                  </div>
                  <Link className="a-btn a-btn-red a-btn-sm" href={`/admin/seo/edit?path=${encodeURIComponent(r.path)}`}><Pencil size={14} /> Fix this page</Link>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </>
  );
}
