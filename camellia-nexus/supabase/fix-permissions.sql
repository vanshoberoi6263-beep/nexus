-- =====================================================================
-- Fix: "permission denied for table …" (Postgres error 42501)
--
-- Newer Supabase projects no longer grant table access to the API roles
-- automatically. Run this once in Supabase → SQL Editor. It is safe to re-run.
--
-- Least-privilege setup:
--   anon / authenticated → can only READ public content
--                          (Row Level Security still limits them to active
--                           services/projects and published posts)
--   service_role         → full access (used only by the Next.js API routes on
--                          the server, after the admin check)
--   messages, page_views → never readable by the public
-- =====================================================================

-- Schema access for the API roles
grant usage on schema public to anon, authenticated, service_role;

-- Public content: read-only for visitors
grant select on table public.site_content, public.services, public.projects, public.posts
  to anon, authenticated;

-- Server (API routes): full access to every app table
grant select, insert, update, delete on table
  public.site_content, public.services, public.projects, public.posts,
  public.messages, public.page_views
  to service_role;

-- Private tables: make sure the public roles have NO access
revoke all on table public.messages, public.page_views from anon, authenticated;

-- Advanced SEO tables (v4) — only if you've run the v4 schema.sql
do $$ begin
  if to_regclass('public.seo_pages') is not null then
    grant select on table public.seo_pages, public.redirects to anon, authenticated;
    grant select, insert, update, delete on table public.seo_pages, public.redirects, public.seo_keywords, public.seo_404 to service_role;
    revoke all on table public.seo_keywords, public.seo_404 from anon, authenticated;
  end if;
end $$;
