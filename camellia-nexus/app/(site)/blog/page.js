import PageHero from "@/components/site/PageHero";
import BlogList from "@/components/blog/BlogList";
import { CTA } from "@/components/site/Closing";
import JsonLd from "@/components/JsonLd";
import { getContent, getPosts } from "@/lib/data";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { seoFor } from "@/lib/seo-server";

export const revalidate = 60;

export async function generateMetadata() {
  return (await seoFor("/blog")).metadata;
}

export default async function BlogPage() {
  const [content, posts, seo] = await Promise.all([getContent(), getPosts(), seoFor("/blog")]);
  const base = siteUrl(content.seo);
  const blogLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${content.site.company_name} Blog`,
    url: `${base}/blog`,
    blogPost: posts.slice(0, 20).map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${base}/blog/${p.slug}`, datePublished: p.published_at })),
  };
  return (
    <>
      <JsonLd data={seo.schema([breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]), blogLd])} />
      <PageHero
        crumbs={[{ name: "Blog", path: "/blog" }]}
        eyebrow="Insights & ideas"
        title="Notes on growing"
        highlight="online."
        subtitle={content.blog_home?.subtitle || "Practical ideas on websites, SEO and growing your business online."}
        icons={["Newspaper", "Search", "LineChart", "Lightbulb"]}
        bgWord="JOURNAL"
        compact
      />
      <section className="section blog-index">
        <div className="container">
          <BlogList posts={posts} />
        </div>
      </section>
      <CTA cta={content.cta} />
    </>
  );
}
