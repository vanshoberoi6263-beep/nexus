export default function Logo({ src, className = "brand-logo", alt = "Camellia Nexus logo" }) {
  if (src) return <img src={src} alt={alt} className={className} style={{ objectFit: "contain" }} />;
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={alt}>
      <rect x="3" y="3" width="94" height="94" rx="24" fill="#8b0010" stroke="#2a1418" strokeWidth="5" />
      <path d="M25 25 Q50 62 75 25" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
      <path d="M25 75 Q50 38 75 75" fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" />
    </svg>
  );
}
