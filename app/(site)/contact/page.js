import PageHero from "@/components/site/PageHero";
import ContactForm from "@/components/site/ContactForm";
import ContactCards from "@/components/site/ContactCards";
import { Faq } from "@/components/site/TechFaq";
import JsonLd from "@/components/JsonLd";
import { getContent, getServices } from "@/lib/data";
import { buildMetadata, breadcrumbLd, faqLd } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const content = await getContent();
  const sp = content.seo_pages || {};
  return buildMetadata(content, {
    title: sp.contact_title || "Contact Us",
    description: sp.contact_description,
    image: sp.contact_og_image || undefined,
    path: "/contact",
  });
}

export default async function ContactPage({ searchParams }) {
  const [content, services, sp] = await Promise.all([getContent(), getServices(), searchParams]);
  const c = content.contact;
  const words = String(c.title || "Let's talk").split(" ");
  const last = words.pop();
  const preset = typeof sp?.service === "string" ? sp.service.slice(0, 120) : "";
  const map = /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(c.map_embed_url || "") ? c.map_embed_url : "";

  return (
    <>
      <JsonLd data={[breadcrumbLd(content, [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]), faqLd(content.faq?.items)]} />
      <PageHero
        crumbs={[{ name: "Contact", path: "/contact" }]}
        eyebrow="Say hello"
        title={words.join(" ")}
        highlight={last}
        subtitle={c.subtitle}
        icons={["Mail", "MessageCircle", "Phone", "Send"]}
        bgWord="CONTACT"
        compact
      />
      <section className="section contact-page">
        <div className="container contact-grid">
          <ContactCards contact={c} />
          <ContactForm
            services={services.map(({ slug, title, icon }) => ({ slug, title, icon }))}
            budgets={c.budgets || []}
            defaultService={preset}
          />
        </div>
        {map ? (
          <div className="container">
            <div className="map-wrap">
              <iframe src={map} title="Our location on Google Maps" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            </div>
          </div>
        ) : null}
      </section>
      <Faq faq={content.faq} />
    </>
  );
}
