import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { loadSeoData, pageRows, cleanOverride } from "@/lib/seo-admin";
import { effective, pageImages, checkPage } from "@/lib/seo-engine";
import { breadcrumbLd, serviceLd, articleLd, faqLd, organizationLd, websiteLd } from "@/lib/seo";

const pathParam = (request) => decodeURIComponent(new URL(request.url).searchParams.get("path") || "");

// GET /api/admin/seo/page?path=/blog/x → everything the editor needs
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const path = pathParam(request);
  try {
    const data = await loadSeoData(auth.supabase);
    const page = data.pages.find((p) => p.path === path);
    if (!page) return NextResponse.json({ error: "Page not found" }, { status: 404 });
    const ov = data.overrides[path] || {};
    const eff = effective(page, ov, data.content);
    const empty = effective(page, {}, data.content);

    // The schema the page outputs automatically (for preview)
    const c = data.content;
    const crumbs = [{ name: "Home", path: "/" }];
    if (page.section === "Services") crumbs.push({ name: "Services", path: "/services" });
    if (page.section === "Blog") crumbs.push({ name: "Blog", path: "/blog" });
    if (path !== "/") crumbs.push({ name: page.name, path });
    const auto = [organizationLd(c), websiteLd(c)];
    if (path !== "/") auto.push(breadcrumbLd(c, crumbs));
    if (page.section === "Services") {
      const { data: s } = await auth.supabase.from("services").select("*").eq("id", page.id).maybeSingle();
      if (s) auto.push(serviceLd(c, s), faqLd(s.faq));
    } else if (page.section === "Blog") {
      const { data: p } = await auth.supabase.from("posts").select("*").eq("id", page.id).maybeSingle();
      if (p) auto.push(articleLd(c, p));
    } else if (path === "/" || path === "/contact") auto.push(faqLd(c.faq?.items));

    // Prev / next in the same order as the list (for "Save & next")
    const order = pageRows(data).map((r) => r.path);
    const i = order.indexOf(path);

    return NextResponse.json({
      page: { path, section: page.section, name: page.name, status: page.status },
      override: ov,
      defaults: {
        title: empty.title, description: empty.description, og_image: empty.og.image, og_type: empty.og.type,
        canonical: `${data.base}${path}`, focus_keyword: empty.focus_keyword, noindex: empty.noindex,
      },
      effective: eff,
      images: pageImages(page, ov.image_alts || {}),
      checks: checkPage(page, eff),
      autoSchema: auto.filter(Boolean),
      template: c.seo?.title_template || "",
      base: data.base,
      siteName: c.site?.company_name,
      prev: i > 0 ? order[i - 1] : null,
      next: i >= 0 && i < order.length - 1 ? order[i + 1] : null,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

// PUT /api/admin/seo/page { path, data } → save overrides
export async function PUT(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const b = await request.json().catch(() => ({}));
  const path = String(b.path || "");
  if (!path.startsWith("/")) return NextResponse.json({ error: "Bad path" }, { status: 400 });
  let data;
  try { data = cleanOverride(b.data || {}); } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
  const { error } = await auth.supabase.from("seo_pages").upsert({ path, data, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  revalidatePath(path);
  return NextResponse.json({ ok: true, data });
}

// DELETE /api/admin/seo/page?path=… → reset to defaults (also removes custom pages)
export async function DELETE(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  const path = pathParam(request);
  const { error } = await auth.supabase.from("seo_pages").delete().eq("path", path);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
