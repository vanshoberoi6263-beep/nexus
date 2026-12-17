import { notFound } from "next/navigation";
import PageHero from "@/components/site/PageHero";
import ServiceDetail from "@/components/site/ServiceDetail";
import Process from "@/components/site/Process";
import { Faq } from "@/components/site/TechFaq";
import { CTA } from "@/components/site/Closing";
import JsonLd from "@/components/JsonLd";
import Link from "next/link";
import Icon from "@/components/Icon";
import { getContent, getServices, getService } from "@/lib/data";
import { breadcrumbLd, serviceLd, faqLd, customLd } from "@/lib/seo";
import { seoFor } from "@/lib/seo-server";
import { servicePage } from "@/lib/seo-engine";
import { applyAlts } from "@/lib/sanitize";

export const revalidate = 60;

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = await getService(slug);
  if (!s) return { title: "Service not found", robots: { index: false } };
  return (await seoFor(`/services/${s.slug}`, servicePage(s))).metadata;
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const [content, services, s] = await Promise.all([getContent(), getServices(), getService(slug)]);
  if (!s) notFound();
  const seo = await seoFor(`/services/${s.slug}`, servicePage(s));
  const alts = seo.eff.image_alts;
  const shown = { ...s, content_html: applyAlts(s.content_html, alts), cover_alt: alts[s.cover_url] || s.title };
  const others = services.filter((o) => o.slug !== s.slug).slice(0, 5);
  const words = s.title.split(" ");
  const last = words.length > 1 ? words.pop() : "";

  return (
    <>
      <JsonLd
        data={seo.schema([
          breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }]),
          serviceLd(content, s),
          faqLd(s.faq),
          customLd(s.seo?.schema_json),
        ])}
      />
      <PageHero
        crumbs={[{ name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }]}
        eyebrow="Service"
        title={words.join(" ")}
        highlight={last}
        subtitle={s.description}
        icons={[s.icon, ...others.slice(0, 3).map((o) => o.icon)]}
        bgWord={s.title.toUpperCase()}
        compact
      >
        <div className="ph-ctas">
          <Link href={`/contact?service=${encodeURIComponent(s.title)}`} className="btn btn-red">Get a free quote <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span></Link>
          <Link href="/services" className="btn btn-ghost">All services</Link>
        </div>
      </PageHero>
      <ServiceDetail service={shown} others={others} contact={content.contact} />
      <Process process={content.process} />
      {s.faq?.length ? <Faq faq={{ title: `${s.title} FAQs`, items: s.faq }} /> : null}
      <CTA cta={content.cta} />
    </>
  );
}
