import Hero from "@/components/site/Hero";
import Ribbons from "@/components/site/Ribbons";
import Services from "@/components/site/Services";
import About from "@/components/site/About";
import Process from "@/components/site/Process";
import Work from "@/components/site/Work";
import Why from "@/components/site/Why";
import { Showcase, Statement } from "@/components/site/Scenes";
import { Tech, Faq } from "@/components/site/TechFaq";
import { CTA } from "@/components/site/Closing";
import BlogTeaser from "@/components/blog/BlogTeaser";
import JsonLd from "@/components/JsonLd";
import { getContent, getServices, getProjects, getPosts } from "@/lib/data";
import { buildMetadata, faqLd } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const content = await getContent();
  const sp = content.seo_pages || {};
  return buildMetadata(content, {
    absoluteTitle: sp.home_title || content.seo?.default_title,
    description: sp.home_description || undefined,
    image: sp.home_og_image || undefined,
    path: "/",
  });
}

export default async function Home() {
  const [content, services, projects, posts] = await Promise.all([getContent(), getServices(), getProjects(), getPosts()]);
  return (
    <>
      <JsonLd data={faqLd(content.faq?.items)} />
      <Hero hero={content.hero} />
      <Ribbons items={content.marquee.items} />
      <Showcase showcase={content.showcase} />
      <Services services={services} />
      <Statement statement={content.statement} />
      <Why why={content.why} />
      <About about={content.about} company={content.site.company_name} />
      <Process process={content.process} />
      <Work projects={projects} />
      <Tech tech={content.tech} />
      <BlogTeaser posts={posts} block={content.blog_home} />
      <Faq faq={content.faq} />
      <CTA cta={content.cta} />
    </>
  );
}
