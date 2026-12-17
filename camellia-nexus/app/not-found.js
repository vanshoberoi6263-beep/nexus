import "./globals.css";
import NotFoundView from "@/components/site/NotFoundView";

export const metadata = { title: "Page not found", robots: { index: false } };

// Shown for URLs outside the site's sections (no header/footer here).
export default function NotFound() {
  return <NotFoundView standalone />;
}
