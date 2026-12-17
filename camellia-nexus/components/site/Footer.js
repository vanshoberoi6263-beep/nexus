"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import Logo from "../Logo";
import Icon, { SocialIcon } from "../Icon";
import Magnetic from "../motion/Magnetic";

export default function Footer({ site, contact, seo, services = [] }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const letters = String(site.company_name || "").split("");
  const socials = [...new Set([...(seo?.social_links || []), contact.linkedin].filter(Boolean))];
  const wa = String(contact.whatsapp || "").replace(/\D/g, "");

  return (
    <footer className="footer" ref={ref}>
      <div className="container">
        <div className="footer-cta">
          <div>
            <span className="label">Have a project in mind?</span>
            <h2>Let&apos;s make your business <span className="serif">the first choice.</span></h2>
          </div>
          <Magnetic>
            <Link href="/contact" className="btn btn-red btn-lg">Start a project <span className="arrow"><Icon name="ArrowUpRight" size={16} /></span></Link>
          </Magnetic>
        </div>

        <div className="footer-grid">
          <div>
            <Link href="/" className="brand"><Logo src={site.logo_url} /><span className="brand-name">{site.company_name}</span></Link>
            <p className="footer-about">{site.footer_text}</p>
            {socials.length ? (
              <div className="socials">
                {socials.map((u) => (
                  <a key={u} href={u} target="_blank" rel="noopener noreferrer" aria-label={u}><SocialIcon url={u} /></a>
                ))}
                {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><SocialIcon url="wa.me" /></a> : null}
              </div>
            ) : null}
          </div>
          <div className="footer-links">
            <h4>Services</h4>
            {services.slice(0, 6).map((s) => <Link key={s.slug} href={`/services/${s.slug}`}>{s.title}</Link>)}
          </div>
          <div className="footer-links">
            <h4>Company</h4>
            <Link href="/about">About us</Link>
            <Link href="/#work">Our work</Link>
            <Link href="/blog">Blog</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div className="footer-contact">
            <h4>Get in touch</h4>
            {contact.email ? <a href={`mailto:${contact.email}`}><Icon name="Mail" size={18} />{contact.email}</a> : null}
            {contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, "")}`}><Icon name="Phone" size={18} />{contact.phone}</a> : null}
            {contact.address ? <span><Icon name="MapPin" size={18} />{contact.address}</span> : null}
            {contact.hours ? <span><Icon name="Clock" size={18} />{contact.hours}</span> : null}
          </div>
        </div>

        <motion.div style={{ y }}>
        <motion.div className="wordmark" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.04 }} aria-hidden="true">
          {letters.map((l, i) => (
            <motion.span key={i} variants={{ hide: { y: "100%" }, show: { y: "0%" } }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
              {l === " " ? "\u00a0" : l}
            </motion.span>
          ))}
        </motion.div>
        </motion.div>

        <div className="footer-bottom">
          <span className="footer-copy">© {new Date().getFullYear()} {site.company_name}. All rights reserved.</span>
          <span className="footer-bottom-links">
            <a href="/sitemap.xml">Sitemap</a>
            <span>{site.tagline}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
