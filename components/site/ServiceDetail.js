"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import Icon from "../Icon";
import Magnetic from "../motion/Magnetic";
import { ParallaxCover } from "../blog/Article";

/** One feature row that lights up as it crosses the middle of the screen. */
function FeatureRow({ text, i }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 45%"] });
  const opacity = useTransform(scrollYProgress, [0, 1], [0.18, 1]);
  const x = useTransform(scrollYProgress, [0, 1], [40, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.6, 1]);
  return (
    <motion.li ref={ref} className="feat-row" style={{ opacity, x }}>
      <motion.span className="feat-ic" style={{ scale }}><Icon name="Check" size={20} strokeWidth={2.4} /></motion.span>
      <span className="feat-n">{String(i + 1).padStart(2, "0")}</span>
      <span className="feat-t">{text}</span>
    </motion.li>
  );
}

export default function ServiceDetail({ service, others = [], contact }) {
  const wa = String(contact.whatsapp || "").replace(/\D/g, "");
  return (
    <>
      <div className="container">
        <ParallaxCover src={service.cover_url || service.image_url} alt={service.cover_alt || service.title} />
      </div>

      <section className="section svc-detail">
        <div className="container svc-detail-grid">
          <article className="prose" dangerouslySetInnerHTML={{ __html: service.content_html || `<p>${service.description}</p>` }} />

          <aside className="svc-aside">
            <div className="quote-card">
              <span className="quote-ic"><Icon name={service.icon} size={28} /></span>
              <h3>Get a free quote for {service.title}</h3>
              <p>Tell us what you need — we&apos;ll reply with clear scope, timeline and pricing within one business day.</p>
              <Magnetic>
                <Link href={`/contact?service=${encodeURIComponent(service.title)}`} className="btn btn-red">
                  Get my quote <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span>
                </Link>
              </Magnetic>
              <div className="quote-links">
                {contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, "")}`}><Icon name="Phone" size={16} /> {contact.phone}</a> : null}
                {wa ? <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><Icon name="MessageCircle" size={16} /> WhatsApp us</a> : null}
                {contact.email ? <a href={`mailto:${contact.email}`}><Icon name="Mail" size={16} /> {contact.email}</a> : null}
              </div>
            </div>

            {others.length ? (
              <div className="other-svcs">
                <div className="toc-title">Other services</div>
                {others.map((o) => (
                  <Link key={o.slug} href={`/services/${o.slug}`}>
                    <span className="o-ic"><Icon name={o.icon} size={18} /></span>
                    {o.title}
                    <Icon name="ArrowUpRight" size={16} className="o-arrow" />
                  </Link>
                ))}
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      {service.features?.length ? (
        <section className="section features-scroll">
          <div className="container features-grid">
            <div className="features-sticky">
              <span className="label">What&apos;s included</span>
              <h2 className="sec-title">Everything you need, <span className="serif">nothing you don&apos;t.</span></h2>
              <p className="sec-note" style={{ marginTop: 20 }}>Every {service.title.toLowerCase()} project includes these essentials as standard.</p>
            </div>
            <ul className="feat-list">
              {service.features.map((f, i) => <FeatureRow key={f + i} text={f} i={i} />)}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
