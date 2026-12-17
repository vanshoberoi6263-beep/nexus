import PageHero from "@/components/site/PageHero";
import ServiceGrid from "@/components/site/ServiceGrid";
import Process from "@/components/site/Process";
import { Statement } from "@/components/site/Scenes";
import { CTA } from "@/components/site/Closing";
import Ribbons from "@/components/site/Ribbons";
import JsonLd from "@/components/JsonLd";
import { getContent, getServices } from "@/lib/data";
import { buildMetadata, breadcrumbLd, siteUrl } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const content = await getContent();
  const sp = content.seo_pages || {};
  return buildMetadata(content, {
    title: sp.services_title || "Services",
    description: sp.services_description,
    image: sp.services_og_image || undefined,
    path: "/services",
  });
}

export default async function ServicesPage() {
  const [content, services] = await Promise.all([getContent(), getServices()]);
  const base = siteUrl(content.seo);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${base}/services/${s.slug}`, name: s.title })),
  };

  return (
    <>
      <JsonLd data={[breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }]), itemList]} />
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
