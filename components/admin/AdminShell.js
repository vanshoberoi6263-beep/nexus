"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, BarChart3, Home, Layers, Newspaper, Briefcase, Mail, Globe, Settings, LogOut, ExternalLink, Menu, X,
} from "lucide-react";
import { getBrowserClient } from "@/lib/supabase";
import Logo from "@/components/Logo";
import { adminFetch } from "./api";

const Ctx = createContext({ user: null, unread: 0, refreshCounts: () => {} });
export const useAdmin = () => useContext(Ctx);

const NAV = [
  { group: "Overview", items: [
    { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, exact: true },
    { href: "/admin/analytics", label: "Analytics", Icon: BarChart3 },
  ] },
  { group: "Content", items: [
    { href: "/admin/content", label: "Home page", Icon: Home },
    { href: "/admin/services", label: "Services", Icon: Layers },
    { href: "/admin/blog", label: "Blog", Icon: Newspaper },
    { href: "/admin/projects", label: "Work / Projects", Icon: Briefcase },
  ] },
  { group: "Leads", items: [{ href: "/admin/messages", label: "Messages", Icon: Mail, badge: true }] },
  { group: "Optimise", items: [
    { href: "/admin/seo", label: "SEO", Icon: Globe },
    { href: "/admin/settings", label: "Settings", Icon: Settings },
  ] },
];

export default function AdminShell({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);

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
    return () => sub.subscription.unsubscribe();
  }, [router]);

  const refreshCounts = useCallback(() => {
    adminFetch("/api/admin/overview").then((r) => setUnread(r.counts?.unread || 0)).catch(() => {});
  }, []);
  useEffect(() => { if (user) refreshCounts(); }, [user, refreshCounts]);
  useEffect(() => setOpen(false), [pathname]);

  async function signOut() {
    await getBrowserClient()?.auth.signOut();
    router.replace("/admin/login");
  }

  if (!user) {
    return <div className="a-login"><div className="a-card" style={{ textAlign: "center" }}>Checking your session…</div></div>;
  }

  const active = (it) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(it.href + "/"));

  return (
    <Ctx.Provider value={{ user, unread, refreshCounts }}>
      <div className="adm">
        <aside className={`adm-side ${open ? "open" : ""}`}>
          <div className="adm-brand">
            <Logo />
            <span><b>Camellia Nexus</b><small>Admin panel</small></span>
            <button className="a-btn a-btn-icon adm-burger" style={{ marginLeft: "auto" }} onClick={() => setOpen(false)} aria-label="Close menu"><X size={18} /></button>
          </div>
          {NAV.map((g) => (
            <div key={g.group}>
              <div className="adm-group">{g.group}</div>
              {g.items.map((it) => (
                <Link key={it.href} href={it.href} className={`adm-link ${active(it) ? "on" : ""}`}>
                  <it.Icon size={18} strokeWidth={1.9} /> {it.label}
                  {it.badge && unread ? <span className="adm-badge">{unread}</span> : null}
                </Link>
              ))}
            </div>
          ))}
          <div className="adm-side-foot">
            <a className="a-btn" href="/" target="_blank" rel="noopener noreferrer"><ExternalLink size={16} /> View website</a>
            <button className="a-btn" onClick={signOut}><LogOut size={16} /> Sign out</button>
            <div className="adm-user"><span className="adm-avatar">{(user.email || "A")[0].toUpperCase()}</span><span>{user.email}</span></div>
          </div>
        </aside>
        <div className="adm-main">
          <button className="a-btn adm-burger" style={{ marginBottom: 14 }} onClick={() => setOpen(true)}><Menu size={18} /> Menu</button>
          {children}
        </div>
      </div>
    </Ctx.Provider>
  );
}

/** Page title row used by every admin page */
export function PageHead({ title, subtitle, children }) {
  return (
    <div className="adm-top">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {children ? <div className="adm-actions">{children}</div> : null}
    </div>
  );
}
