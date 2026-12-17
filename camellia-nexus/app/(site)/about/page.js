import PageHero from "@/components/site/PageHero";
import About from "@/components/site/About";
import Why from "@/components/site/Why";
import Process from "@/components/site/Process";
import { Showcase } from "@/components/site/Scenes";
import { Tech } from "@/components/site/TechFaq";
import { CTA } from "@/components/site/Closing";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/data";
import { breadcrumbLd } from "@/lib/seo";
import { seoFor } from "@/lib/seo-server";

export const revalidate = 60;

export async function generateMetadata() {
  return (await seoFor("/about")).metadata;
}

export default async function AboutPage() {
  const [content, seo] = await Promise.all([getContent(), seoFor("/about")]);
  return (
    <>
      <JsonLd data={seo.schema([breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "About", path: "/about" }])])} />
      <PageHero
        crumbs={[{ name: "About", path: "/about" }]}
        eyebrow={content.site.tagline}
        title="We connect ideas and"
        highlight="power innovation."
        subtitle={content.about.body}
        icons={["Users", "Lightbulb", "Rocket", "HeartHandshake"]}
        bgWord="ABOUT US"
      />
      <Showcase showcase={content.showcase} />
      <About about={content.about} company={content.site.company_name} />
      <Why why={content.why} />
      <Process process={content.process} />
      <Tech tech={content.tech} />
      <CTA cta={content.cta} />
    </>
  );
}
