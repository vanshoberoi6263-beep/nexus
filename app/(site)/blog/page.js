import PageHero from "@/components/site/PageHero";
import BlogList from "@/components/blog/BlogList";
import { CTA } from "@/components/site/Closing";
import JsonLd from "@/components/JsonLd";
import { getContent, getPosts } from "@/lib/data";
import { buildMetadata, breadcrumbLd, siteUrl } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const content = await getContent();
  const sp = content.seo_pages || {};
  return buildMetadata(content, {
    title: sp.blog_title || "Blog",
    description: sp.blog_description,
    image: sp.blog_og_image || undefined,
    path: "/blog",
  });
}

export default async function BlogPage() {
  const [content, posts] = await Promise.all([getContent(), getPosts()]);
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
      <JsonLd data={[breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }]), blogLd]} />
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
