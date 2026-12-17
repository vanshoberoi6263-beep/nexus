import { notFound } from "next/navigation";
import Link from "next/link";
import PageHero from "@/components/site/PageHero";
import { ArticleBody, ParallaxCover, Share, Toc } from "@/components/blog/Article";
import PostCard from "@/components/blog/PostCard";
import { fmtDate } from "@/lib/format";
import { CTA } from "@/components/site/Closing";
import JsonLd from "@/components/JsonLd";
import Icon from "@/components/Icon";
import { getContent, getPosts, getPost } from "@/lib/data";
import { breadcrumbLd, articleLd, customLd, siteUrl } from "@/lib/seo";
import { seoFor } from "@/lib/seo-server";
import { postPage } from "@/lib/seo-engine";
import { withHeadingIds, applyAlts } from "@/lib/sanitize";

export const revalidate = 60;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: "Article not found", robots: { index: false } };
  const { metadata } = await seoFor(`/blog/${p.slug}`, postPage(p));
  if (metadata.openGraph.type === "article") {
    Object.assign(metadata.openGraph, { publishedTime: p.published_at, modifiedTime: p.updated_at, authors: [p.author], tags: p.tags || [] });
  }
  return { ...metadata, keywords: p.tags?.length ? p.tags : undefined };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const [content, posts, p] = await Promise.all([getContent(), getPosts(), getPost(slug)]);
  if (!p) notFound();
  const seo = await seoFor(`/blog/${p.slug}`, postPage(p));
  const { html, toc } = withHeadingIds(applyAlts(p.content_html, seo.eff.image_alts));
  const url = `${siteUrl(content.seo)}/blog/${p.slug}`;
  const related = [
    ...posts.filter((x) => x.slug !== p.slug && x.category === p.category),
    ...posts.filter((x) => x.slug !== p.slug && x.category !== p.category),
  ].slice(0, 3);
  const idx = posts.findIndex((x) => x.slug === p.slug);
  const newer = idx > 0 ? posts[idx - 1] : null;
  const older = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null;

  return (
    <>
      <JsonLd
        data={seo.schema([
          breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: p.title, path: `/blog/${p.slug}` }]),
          articleLd(content, p),
          customLd(p.seo?.schema_json),
        ])}
      />
      <PageHero
        crumbs={[{ name: "Blog", path: "/blog" }, { name: p.category, path: "/blog" }]}
        eyebrow={p.category}
        title={p.title}
        compact
      >
        <div className="post-hero-meta">
          <span className="avatar">{(p.author || "C").slice(0, 1)}</span>
          <span><b>{p.author}</b><small>{fmtDate(p.published_at)} · {p.reading_time || 1} min read</small></span>
        </div>
      </PageHero>

      <div className="container">
        <ParallaxCover src={p.cover_url} alt={seo.eff.image_alts[p.cover_url] || p.title} />
      </div>

      <section className="section article">
        <div className="container article-grid">
          <aside className="article-side">
            <div className="sticky-side">
              <Toc toc={toc} />
              <Share url={url} title={p.title} />
            </div>
          </aside>
          <div className="article-main">
            {p.excerpt ? <p className="lead">{p.excerpt}</p> : null}
            <ArticleBody html={html} />
            {p.tags?.length ? (
              <div className="tags">{p.tags.map((t) => <span key={t} className="tag"><Icon name="Tag" size={13} /> {t}</span>)}</div>
            ) : null}
            <div className="author-box">
              <span className="avatar lg">{(p.author || "C").slice(0, 1)}</span>
              <div>
                <b>Written by {p.author}</b>
                <p>We write about websites, SEO and growing your business online. Need help putting this into practice? <Link href="/contact">Talk to us</Link>.</p>
              </div>
            </div>
            <nav className="post-nav">
              {older ? <Link href={`/blog/${older.slug}`} className="pn prev"><small>← Previous</small><b>{older.title}</b></Link> : <span />}
              {newer ? <Link href={`/blog/${newer.slug}`} className="pn next"><small>Next →</small><b>{newer.title}</b></Link> : <span />}
            </nav>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="section related">
          <div className="container">
            <div className="sec-head"><div><span className="label">Keep reading</span><h2 className="sec-title">Related <span className="serif">articles</span></h2></div></div>
            <div className="post-grid">{related.map((r, i) => <PostCard key={r.slug} post={r} i={i} />)}</div>
          </div>
        </section>
      ) : null}
      <CTA cta={content.cta} />
    </>
  );
}
