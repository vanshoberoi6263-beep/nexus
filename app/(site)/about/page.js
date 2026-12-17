import PageHero from "@/components/site/PageHero";
import About from "@/components/site/About";
import Why from "@/components/site/Why";
import Process from "@/components/site/Process";
import { Showcase } from "@/components/site/Scenes";
import { Tech } from "@/components/site/TechFaq";
import { CTA } from "@/components/site/Closing";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/data";
import { buildMetadata, breadcrumbLd } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const content = await getContent();
  const sp = content.seo_pages || {};
  return buildMetadata(content, {
    title: sp.about_title || "About Us",
    description: sp.about_description,
    image: sp.about_og_image || undefined,
    path: "/about",
  });
}

export default async function AboutPage() {
  const content = await getContent();
  return (
    <>
      <JsonLd data={breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "About", path: "/about" }])} />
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
