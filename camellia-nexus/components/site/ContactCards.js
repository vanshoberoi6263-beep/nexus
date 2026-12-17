"use client";
import { motion } from "motion/react";
import Icon, { SocialIcon } from "../Icon";

export default function ContactCards({ contact: c }) {
  const wa = String(c.whatsapp || "").replace(/\D/g, "");
  const cards = [
    c.email && { icon: "Mail", k: "Email us", v: c.email, href: `mailto:${c.email}` },
    c.phone && { icon: "Phone", k: "Call us", v: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    wa && { icon: "MessageCircle", k: "WhatsApp", v: "Chat with us", href: `https://wa.me/${wa}`, ext: true },
    c.address && { icon: "MapPin", k: "Visit us", v: c.address },
    c.hours && { icon: "Clock", k: "Working hours", v: c.hours },
  ].filter(Boolean);

  return (
    <div className="contact-cards">
      {cards.map((card, i) => {
        const inner = (
          <>
            <span className="cc-ic"><Icon name={card.icon} size={22} /></span>
            <span className="cc-txt"><small>{card.k}</small><b>{card.v}</b></span>
            {card.href ? <Icon name="ArrowUpRight" size={18} className="cc-arrow" /> : null}
          </>
        );
        return (
          <motion.div key={card.k} initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}>
            {card.href ? (
              <a className="cc" href={card.href} {...(card.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inner}</a>
            ) : (
              <div className="cc">{inner}</div>
            )}
          </motion.div>
        );
      })}
      {c.linkedin ? (
        <motion.a className="cc dark" href={c.linkedin} target="_blank" rel="noopener noreferrer"
          initial={{ opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: cards.length * 0.08 }}>
          <span className="cc-ic"><SocialIcon url={c.linkedin} size={20} /></span>
          <span className="cc-txt"><small>Follow our work</small><b>LinkedIn</b></span>
          <Icon name="ArrowUpRight" size={18} className="cc-arrow" />
        </motion.a>
      ) : null}
    </div>
  );
}
