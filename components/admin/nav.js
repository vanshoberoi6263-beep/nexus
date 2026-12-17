import {
  LayoutDashboard, BarChart3, Home, Layers, Newspaper, Briefcase, Inbox, Globe, Settings, Gauge, KeyRound, Repeat, Code2, SlidersHorizontal,
} from "lucide-react";

// Admin sidebar menu (also used by the Ctrl+K search)
export const NAV = [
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
  { group: "SEO", items: [
    { href: "/admin/seo", label: "Pages SEO", Icon: Globe, exact: true, also: ["/admin/seo/edit"] },
    { href: "/admin/seo/audit", label: "SEO Audit", Icon: Gauge },
    { href: "/admin/seo/keywords", label: "Keywords", Icon: KeyRound },
    { href: "/admin/seo/redirects", label: "Redirects", Icon: Repeat },
    { href: "/admin/seo/tracking", label: "Tracking & Sitemap", Icon: Code2 },
    { href: "/admin/seo/settings", label: "SEO settings", Icon: SlidersHorizontal },
  ] },
  { group: "Inbox", items: [{ href: "/admin/leads", label: "Leads", Icon: Inbox, badge: true }] },
  { group: "System", items: [{ href: "/admin/settings", label: "Settings", Icon: Settings }] },
];
