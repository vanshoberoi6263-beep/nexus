import Link from "next/link";

// Internal links (/about, /#work) use Next.js client navigation; others open normally.
export default function SmartLink({ href = "#", children, ...rest }) {
  const internal = href.startsWith("/") && !href.startsWith("//");
  if (internal) return <Link href={href} {...rest}>{children}</Link>;
  const external = /^https?:\/\//.test(href);
  return (
    <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
      {children}
    </a>
  );
}
