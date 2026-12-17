"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CornerDownLeft, Globe, Newspaper, Layers, LayoutDashboard, FileText } from "lucide-react";
import { adminFetch } from "./api";
import { NAV } from "./nav";

// Ctrl/⌘+K: jump to any admin screen, post, service or page's SEO.
export default function CommandPalette({ open, onClose }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const [extra, setExtra] = useState([]);
  const input = useRef(null);

  useEffect(() => {
    if (!open) return;
    setQ(""); setI(0);
    setTimeout(() => input.current?.focus(), 20);
    if (extra.length) return;
    Promise.all([
      adminFetch("/api/admin/posts").catch(() => ({ items: [] })),
      adminFetch("/api/admin/services").catch(() => ({ items: [] })),
      adminFetch("/api/admin/seo/pages").catch(() => ({ rows: [] })),
    ]).then(([p, s, seo]) => setExtra([
      ...p.items.map((x) => ({ label: x.title, hint: "Blog post", href: `/admin/blog/${x.id}`, Icon: Newspaper })),
      ...s.items.map((x) => ({ label: x.title, hint: "Service", href: `/admin/services/${x.id}`, Icon: Layers })),
      ...(seo.rows || []).map((r) => ({ label: `SEO: ${r.name}`, hint: r.path, href: `/admin/seo/edit?path=${encodeURIComponent(r.path)}`, Icon: Globe })),
    ]));
  }, [open, extra.length]);

  const items = useMemo(() => {
    const base = [
      ...NAV.flatMap((g) => g.items.map((it) => ({ label: it.label, hint: g.group, href: it.href, Icon: it.Icon || LayoutDashboard }))),
      { label: "New blog post", hint: "Create", href: "/admin/blog/new", Icon: FileText },
      { label: "New service", hint: "Create", href: "/admin/services/new", Icon: Layers },
    ];
    const all = [...base, ...extra];
    const t = q.trim().toLowerCase();
    if (!t) return all.slice(0, 12);
    return all
      .map((x) => ({ x, s: `${x.label} ${x.hint}`.toLowerCase() }))
      .filter(({ s }) => t.split(/\s+/).every((w) => s.includes(w)))
      .map(({ x }) => x)
      .slice(0, 30);
  }, [q, extra]);

  function go(it) {
    if (!it) return;
    onClose();
    router.push(it.href);
  }

  if (!open) return null;
  return (
    <div className="cp-bg" onMouseDown={onClose}>
      <div className="cp" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-label="Search">
        <div className="cp-in">
          <Search size={19} />
          <input
            ref={input}
            value={q}
            placeholder="Search pages, posts, services, settings…"
            onChange={(e) => { setQ(e.target.value); setI(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(items.length - 1, v + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
              if (e.key === "Enter") go(items[i]);
              if (e.key === "Escape") onClose();
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="cp-list">
          {items.length ? items.map((it, k) => (
            <button key={it.href + k} className={`cp-item ${k === i ? "on" : ""}`} onMouseEnter={() => setI(k)} onClick={() => go(it)}>
              <it.Icon size={17} />
              <span className="cp-l">{it.label}</span>
              <span className="cp-h">{it.hint}</span>
              {k === i ? <CornerDownLeft size={15} /> : null}
            </button>
          )) : <div className="cp-empty">Nothing found for “{q}”</div>}
        </div>
      </div>
    </div>
  );
}
