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
import { faqLd } from "@/lib/seo";
import { seoFor } from "@/lib/seo-server";

export const revalidate = 60;

export async function generateMetadata() {
  return (await seoFor("/")).metadata;
}

export default async function Home() {
  const [content, services, projects, posts, seo] = await Promise.all([getContent(), getServices(), getProjects(), getPosts(), seoFor("/")]);
  return (
    <>
      <JsonLd data={seo.schema([faqLd(content.faq?.items)])} />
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
