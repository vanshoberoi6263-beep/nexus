import PageHero from "@/components/site/PageHero";
import ServiceGrid from "@/components/site/ServiceGrid";
import Process from "@/components/site/Process";
import { Statement } from "@/components/site/Scenes";
import { CTA } from "@/components/site/Closing";
import Ribbons from "@/components/site/Ribbons";
import JsonLd from "@/components/JsonLd";
import { getContent, getServices } from "@/lib/data";
import { breadcrumbLd, siteUrl } from "@/lib/seo";
import { seoFor } from "@/lib/seo-server";

export const revalidate = 60;

export async function generateMetadata() {
  return (await seoFor("/services")).metadata;
}

export default async function ServicesPage() {
  const [content, services, seo] = await Promise.all([getContent(), getServices(), seoFor("/services")]);
  const base = siteUrl(content.seo);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${base}/services/${s.slug}`, name: s.title })),
  };

  return (
    <>
      <JsonLd data={seo.schema([breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]), itemList])} />
      <PageHero
        crumbs={[{ name: "Services", path: "/services" }]}
        eyebrow="What we do"
        title="Services built to make you"
        highlight="the first choice."
        subtitle="Websites, SEO, software and cloud — designed, built and grown by one connected team."
        icons={services.slice(0, 4).map((s) => s.icon)}
        bgWord="SERVICES"
      />
      <section className="section services-list">
        <div className="container">
          <ServiceGrid services={services} />
        </div>
      </section>
      <Ribbons items={content.marquee.items} />
      <Statement statement={content.statement} />
      <Process process={content.process} />
      <CTA cta={content.cta} />
    </>
  );
}
