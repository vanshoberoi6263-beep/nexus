"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import Icon, { LinkedInIcon, XIcon, WhatsAppIcon, FacebookIcon } from "../Icon";

/** Reading progress bar tied to the article body. */
export function ReadingProgress({ target }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 120px", "end end"] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 });
  return <motion.div className="read-progress" style={{ scaleX }} />;
}

/** Table of contents with scroll-spy. */
export function Toc({ toc }) {
  const [active, setActive] = useState(toc[0]?.id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-20% 0px -70% 0px" }
    );
    toc.forEach((t) => { const el = document.getElementById(t.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [toc]);
  if (!toc.length) return null;
  const go = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    window.__lenis ? window.__lenis.scrollTo(el, { offset: -110 }) : el.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <nav className="toc" aria-label="On this page">
      <div className="toc-title">On this page</div>
      {toc.map((t) => (
        <a key={t.id} href={`#${t.id}`} onClick={(e) => go(e, t.id)} className={`${t.level === 3 ? "sub" : ""} ${active === t.id ? "on" : ""}`}>
          {t.text}
        </a>
      ))}
    </nav>
  );
}

/** Share buttons. */
export function Share({ url, title }) {
  const [copied, setCopied] = useState(false);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, I: LinkedInIcon },
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, I: XIcon },
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}`, I: WhatsAppIcon },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, I: FacebookIcon },
  ];
  return (
    <div className="share">
      <span className="toc-title">Share</span>
      <div className="share-row">
        {links.map(({ name, href, I }) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Share on ${name}`}><I size={17} /></a>
        ))}
        <button
          aria-label="Copy link"
          onClick={() => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1600); }}
        >
          <Icon name={copied ? "Check" : "Copy"} size={17} />
        </button>
      </div>
    </div>
  );
}

/** Cover image with a clip-path reveal and scroll parallax. */
export function ParallaxCover({ src, alt }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1.15, 1]);
  return (
    <motion.div
      ref={ref}
      className="cover"
      initial={{ clipPath: "inset(12% 8% 12% 8% round 36px)" }}
      animate={{ clipPath: "inset(0% 0% 0% 0% round 36px)" }}
      transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1], delay: 0.3 }}
    >
      <motion.div className="cover-in" style={{ y, scale }}>
        {src ? <img src={src} alt={alt} fetchPriority="high" /> : <div className="cover-fallback" />}
      </motion.div>
    </motion.div>
  );
}

/** Wrapper that gives the progress bar a ref to follow. */
export function ArticleBody({ html }) {
  const ref = useRef(null);
  return (
    <>
      <ReadingProgress target={ref} />
      <div ref={ref} className="prose" dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
