"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, BarChart3, Home, Layers, Newspaper, Briefcase, Inbox, Globe, Settings, LogOut, ExternalLink, Menu,
  Gauge, KeyRound, Repeat, Code2, Search, Plus, Bell, ChevronLeft, ChevronRight, SlidersHorizontal,
} from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import Logo from "@/components/Logo";
import { adminFetch } from "./api";
import CommandPalette from "./CommandPalette";
import { NAV } from "./nav";
export { NAV };

const Ctx = createContext({ user: null, unread: 0, refreshCounts: () => {}, openSearch: () => {} });
export const useAdmin = () => useContext(Ctx);


const CRUMBS = {
  "/admin": "Dashboard", "/admin/analytics": "Analytics", "/admin/content": "Home page", "/admin/services": "Services",
  "/admin/blog": "Blog", "/admin/projects": "Work / Projects", "/admin/leads": "Leads", "/admin/settings": "Settings",
  "/admin/seo": "Pages SEO", "/admin/seo/edit": "Edit page SEO", "/admin/seo/audit": "SEO Audit", "/admin/seo/keywords": "Keywords",
  "/admin/seo/redirects": "Redirects", "/admin/seo/tracking": "Tracking & Sitemap", "/admin/seo/settings": "SEO settings",
};
function crumbsFor(path) {
  if (CRUMBS[path]) return path === "/admin" ? [] : path.startsWith("/admin/seo/") ? [["/admin/seo", "SEO"], [path, CRUMBS[path]]] : [[path, CRUMBS[path]]];
  const m = path.match(/^\/admin\/(blog|services)\/(.+)$/);
  if (m) return [[`/admin/${m[1]}`, CRUMBS[`/admin/${m[1]}`]], [path, m[2] === "new" ? "New" : "Edit"]];
  return [];
}

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [unread, setUnread] = useState(0);
  const [latest, setLatest] = useState([]);
  const [open, setOpen] = useState(false);          // mobile drawer
  const [collapsed, setCollapsed] = useState(false); // desktop mini sidebar
  const [palette, setPalette] = useState(false);
  const [bell, setBell] = useState(false);
  const bellRef = useRef(null);

  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase) return router.replace("/admin/login");
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/admin/login");
      else setUser(data.session.user);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      if (!session) router.replace("/admin/login");
    });
    try { setCollapsed(localStorage.getItem("cn_admin_collapsed") === "1"); } catch {}
    return () => sub.subscription.unsubscribe();
  }, [router]);

  const refreshCounts = useCallback(() => {
    adminFetch("/api/admin/overview").then((r) => { setUnread(r.counts?.unread || 0); setLatest(r.latestMessages || []); }).catch(() => {});
  }, []);
  useEffect(() => { if (user) refreshCounts(); }, [user, refreshCounts]);
  useEffect(() => { if (!user) return; const t = setInterval(refreshCounts, 60000); return () => clearInterval(t); }, [user, refreshCounts]);
  useEffect(() => { setOpen(false); setBell(false); }, [pathname]);

  // Ctrl/⌘ + K opens search
  useEffect(() => {
    const h = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette((v) => !v); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);
  useEffect(() => {
    if (!bell) return;
    const h = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) setBell(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [bell]);

  function toggleCollapsed() {
    setCollapsed((v) => { try { localStorage.setItem("cn_admin_collapsed", v ? "0" : "1"); } catch {} return !v; });
  }
  async function signOut() {
    await getBrowserClient()?.auth.signOut();
    router.replace("/admin/login");
  }

  if (!user) {
    return <div className="a-login"><div className="a-card" style={{ textAlign: "center" }}>Checking your session…</div></div>;
  }

  const active = (it) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(it.href + "/")) || (it.also || []).some((a) => pathname.startsWith(a));
  const name = user.user_metadata?.full_name || (user.email || "").split("@")[0];
  const crumbs = crumbsFor(pathname);

  return (
    <Ctx.Provider value={{ user, unread, refreshCounts, openSearch: () => setPalette(true) }}>
      <div className={`adm ${collapsed ? "mini" : ""}`}>
        <aside className={`adm-side ${open ? "open" : ""}`}>
          <div className="adm-brand">
            <span className="adm-logo"><Logo /></span>
            <span className="adm-brand-t"><b>Camellia Nexus</b><small>Admin</small></span>
          </div>
          <button className="adm-side-search" onClick={() => setPalette(true)} title="Search (Ctrl K)">
            <Search size={17} /><span>Search…</span><kbd>Ctrl K</kbd>
          </button>
          <nav className="adm-nav">
            {NAV.map((g) => (
              <div key={g.group}>
                <div className="adm-group">{g.group}</div>
                {g.items.map((it) => (
                  <Link key={it.href} href={it.href} className={`adm-link ${active(it) ? "on" : ""}`} title={collapsed ? it.label : undefined}>
                    <it.Icon size={19} strokeWidth={1.8} /> <span className="adm-link-t">{it.label}</span>
                    {it.badge && unread ? <span className="adm-badge">{unread}</span> : null}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="adm-user-card">
            <span className="adm-avatar">{(name || "A")[0].toUpperCase()}</span>
            <span className="adm-user-t"><b>{name}</b><small>{user.email}</small></span>
            <button className="adm-icon-btn" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={18} /></button>
          </div>
        </aside>
        {open ? <div className="adm-scrim" onClick={() => setOpen(false)} /> : null}

        <div className="adm-body">
          <header className="adm-topbar">
            <button className="adm-collapse" onClick={toggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
            <button className="adm-burger-btn" onClick={() => setOpen(true)} aria-label="Menu"><Menu size={20} /></button>
            <nav className="adm-crumbs" aria-label="Breadcrumb">
              <Link href="/admin">Admin</Link>
              {crumbs.map(([href, label], i) => (
                <span key={href}><ChevronRight size={15} />{i === crumbs.length - 1 ? <b>{label}</b> : <Link href={href}>{label}</Link>}</span>
              ))}
            </nav>
            <button className="adm-top-search" onClick={() => setPalette(true)}>
              <Search size={17} /><span>Search pages…</span><kbd>Ctrl K</kbd>
            </button>
            <Link href="/admin/blog/new" className="a-btn a-btn-red adm-newpost"><Plus size={17} /> <span>New post</span></Link>
            <div className="adm-bell-wrap" ref={bellRef}>
              <button className="adm-icon-btn bell" onClick={() => setBell((v) => !v)} aria-label={`${unread} new leads`}>
                <Bell size={20} />{unread ? <span className="adm-dot">{unread > 99 ? "99+" : unread}</span> : null}
              </button>
              {bell ? (
                <div className="adm-pop">
                  <div className="adm-pop-h"><b>New leads</b><Link href="/admin/leads">View all</Link></div>
                  {latest.filter((m) => !m.is_read).length ? latest.filter((m) => !m.is_read).map((m) => (
                    <Link key={m.id} href="/admin/leads" className="adm-pop-item">
                      <span className="adm-avatar sm">{(m.name || "?")[0].toUpperCase()}</span>
                      <span><b>{m.name}</b><small>{m.service ? `${m.service} · ` : ""}{m.message}</small></span>
                    </Link>
                  )) : <div className="adm-pop-empty">You&apos;re all caught up 🎉</div>}
                </div>
              ) : null}
            </div>
            <a className="adm-me" href="/" target="_blank" rel="noopener noreferrer" title="View website">
              <span className="adm-avatar">{(name || "A")[0].toUpperCase()}</span>
              <span className="adm-me-t">{name}</span>
              <ExternalLink size={14} />
            </a>
          </header>
          <main className="adm-main">{children}</main>
        </div>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </Ctx.Provider>
  );
}

/** Page title row used by every admin page */
export function PageHead({ title, subtitle, children, back }) {
  return (
    <div className="adm-top">
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", minWidth: 0 }}>
        {back ? <Link href={back} className="adm-back" aria-label="Back"><ChevronLeft size={20} /></Link> : null}
        <div style={{ minWidth: 0 }}>
          <h1>{title}</h1>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
      </div>
      {children ? <div className="adm-actions">{children}</div> : null}
    </div>
  );
}
