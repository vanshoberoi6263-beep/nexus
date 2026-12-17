import Script from "next/script";
import MotionShell from "@/components/motion/MotionShell";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Tracker from "@/components/site/Tracker";
import JsonLd from "@/components/JsonLd";
import { getContent, getServices } from "@/lib/data";
import { organizationLd, websiteLd } from "@/lib/seo";

export const revalidate = 60;

export default async function SiteLayout({ children }) {
  const [content, services] = await Promise.all([getContent(), getServices()]);
  const ga = (content.seo?.ga_measurement_id || "").trim();
  const navServices = services.map(({ slug, title, description, icon }) => ({ slug, title, description, icon }));

  return (
    <MotionShell name={content.site.company_name}>
      <JsonLd data={[organizationLd(content), websiteLd(content)]} />
      <Header site={content.site} contact={content.contact} services={navServices} />
      <main id="main">{children}</main>
      <Footer site={content.site} contact={content.contact} seo={content.seo} services={navServices} />
      <Tracker />
      {/^G-[A-Z0-9]+$/.test(ga) ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      ) : null}
    </MotionShell>
  );
}
