import MotionShell from "@/components/motion/MotionShell";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import Tracker from "@/components/site/Tracker";
import JsonLd from "@/components/JsonLd";
import TrackingScripts from "@/components/site/TrackingScripts";
import { getContent, getServices } from "@/lib/data";
import { organizationLd, websiteLd } from "@/lib/seo";

export const revalidate = 60;

export default async function SiteLayout({ children }) {
  const [content, services] = await Promise.all([getContent(), getServices()]);
  const navServices = services.map(({ slug, title, description, icon }) => ({ slug, title, description, icon }));

  return (
    <MotionShell name={content.site.company_name}>
      <JsonLd data={[organizationLd(content), websiteLd(content)]} />
      <Header site={content.site} contact={content.contact} services={navServices} />
      <main id="main">{children}</main>
      <Footer site={content.site} contact={content.contact} seo={content.seo} services={navServices} />
      <Tracker />
      <TrackingScripts tracking={content.tracking} seo={content.seo} />
    </MotionShell>
  );
}
