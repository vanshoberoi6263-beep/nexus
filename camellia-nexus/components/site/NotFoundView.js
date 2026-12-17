"use client";
import { useEffect } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import Icon from "../Icon";

export default function NotFoundView({ standalone }) {
  // Report broken links to Admin → SEO → Redirects (404 monitor)
  useEffect(() => {
    fetch("/api/track/404", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ path: window.location.pathname, referrer: document.referrer }),
    }).catch(() => {});
  }, []);
  return (
    <section className={`nf ${standalone ? "standalone" : ""}`}>
      <div className="nf-orb a" />
      <div className="nf-orb b" />
      <div className="nf-inner">
        <motion.div className="nf-code" initial={{ opacity: 0, scale: 0.6, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.2 }}>
          4<motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 8, ease: "linear" }}><Icon name="Search" size={110} strokeWidth={1.4} /></motion.span>4
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          This page isn&apos;t <span className="serif">ranking</span> anywhere.
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          The link may be old or mistyped. Let&apos;s get you somewhere useful.
        </motion.p>
        <motion.div className="nf-ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <Link href="/" className="btn btn-red">Back to home <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span></Link>
          <Link href="/services" className="btn btn-ghost">Our services</Link>
          <Link href="/blog" className="btn btn-ghost">Read the blog</Link>
        </motion.div>
      </div>
    </section>
  );
}
