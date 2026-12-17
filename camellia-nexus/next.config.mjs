/** @type {import('next').NextConfig} */
const nextConfig = {
  // Hide the floating "N" dev-tools badge (it covered footer text in development)
  devIndicators: false,
  images: { remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com" }, { protocol: "https", hostname: "*.supabase.co" }] },
};

export default nextConfig;
