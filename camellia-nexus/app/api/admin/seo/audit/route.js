import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { loadSeoData } from "@/lib/seo-admin";
import { auditAll } from "@/lib/seo-engine";

// GET /api/admin/seo/audit → checks for every live page + site-wide issues
export async function GET(request) {
  const auth = await requireAdmin(request);
  if (auth.error) return auth.error;
  try {
    const data = await loadSeoData(auth.supabase);
    const results = auditAll(data.pages, data.overrides, data.content)
      .filter((r) => r.page.status === "published")
      .map((r) => ({ path: r.page.path, name: r.page.name, section: r.page.section, score: r.score, checks: r.checks, noindex: r.eff.noindex, images: r.images, imagesMissingAlt: r.imagesMissingAlt }))
      .sort((a, b) => a.score - b.score);
    const seo = data.content.seo || {};
    const tr = data.content.tracking || {};
    const site = [
      !seo.site_url && { level: "error", msg: "Website URL isn't set — canonical links and the sitemap use a placeholder.", fix: "/admin/seo/settings" },
      String(seo.allow_indexing) === "false" && { level: "error", msg: "Search engines are blocked for the whole site.", fix: "/admin/seo/settings" },
      !seo.google_verification && { level: "warn", msg: "Google Search Console isn't verified.", fix: "/admin/seo/settings" },
      !seo.og_image && { level: "warn", msg: "No default social share image.", fix: "/admin/seo/settings" },
      !seo.address_city && { level: "info", msg: "Business address missing from schema (helps local search).", fix: "/admin/seo/settings" },
      !(tr.ga4_id || tr.gtm_id || seo.ga_measurement_id) && { level: "info", msg: "No Google Analytics / Tag Manager connected (built-in analytics still works).", fix: "/admin/seo/tracking" },
    ].filter(Boolean);
    const count = (lvl) => results.reduce((n, r) => n + r.checks.filter((c) => c.level === lvl).length, 0);
    return NextResponse.json({
      results,
      site,
      summary: {
        pages: results.length,
        score: results.length ? Math.round(results.reduce((a, r) => a + r.score, 0) / results.length) : 0,
        errors: count("error"),
        warnings: count("warn"),
        missingAlt: results.reduce((n, r) => n + r.imagesMissingAlt, 0),
        noindex: results.filter((r) => r.noindex).length,
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
