import "@fontsource/syne/600.css";
import "@fontsource/syne/700.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/manrope/400.css";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/600.css";
import "@fontsource/manrope/700.css";
import "./globals.css";
import { getContent } from "@/lib/data";
import { buildMetadata, siteUrl } from "@/lib/seo";

// Site-wide SEO defaults — every page can override these.
export async function generateMetadata() {
  const content = await getContent();
  const seo = content.seo || {};
  const base = buildMetadata(content, { path: "/" });
  return {
    ...base,
    metadataBase: new URL(siteUrl(seo)),
    title: { default: seo.default_title || content.site.company_name, template: seo.title_template || `%s | ${content.site.company_name}` },
    applicationName: content.site.company_name,
    icons: { icon: "/icon.svg" },
    verification: {
      google: seo.google_verification || undefined,
      other: seo.bing_verification ? { "msvalidate.01": seo.bing_verification } : undefined,
    },
    formatDetection: { telephone: true, email: true },
  };
}

export const viewport = {
  themeColor: "#e0112b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
