"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "motion/react";
import Logo from "../Logo";
import Icon, { SocialIcon } from "../Icon";
import { useIntroReady } from "../motion/MotionShell";

const LINKS = [
  { href: "/services", label: "Services", mega: true },
  { href: "/about", label: "About" },
  { href: "/#work", label: "Work" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Contact" },
];

export default function Header({ site, contact, services = [] }) {
  const ready = useIntroReady();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 420 && !open && !mega);
    setScrolled(y > 30);
    setShowTop(y > 900);
  });

  const isActive = (href) => !href.includes("#") && (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const close = () => { setOpen(false); setMega(false); };

  return (
    <>
      <motion.header
        className={`header ${scrolled ? "is-scrolled" : ""}`}
        initial={{ y: -170 }}
        animate={{ y: !ready || hidden ? -170 : 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: ready && !hidden ? 0.15 : 0 }}
        onMouseLeave={() => setMega(false)}
      >
        {site.announcement ? (
          <div className="announce">
            <Icon name="Sparkles" size={14} /> <span>{site.announcement}</span>
            <Link href="/contact" className="announce-link">Claim it <Icon name="ArrowRight" size={14} /></Link>
          </div>
        ) : null}
        <div className="container header-pill">
          <Link href="/" className="brand" onClick={close} aria-label={`${site.company_name} home`}>
            <Logo src={site.logo_url} />
            <span className="brand-name">{site.company_name}</span>
          </Link>
          <nav className="nav" aria-label="Main">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`nav-link ${isActive(l.href) ? "active" : ""}`}
                onMouseEnter={() => setMega(!!l.mega)}
                onFocus={() => setMega(!!l.mega)}
              >
                <span className="roll" data-text={l.label}>{l.label}</span>
                {l.mega ? <Icon name="ChevronDown" size={14} className={`chev ${mega ? "up" : ""}`} /> : null}
              </Link>
            ))}
            <Link href="/contact" className="btn btn-red" style={{ marginLeft: 8 }}>
              Let&apos;s talk <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span>
            </Link>
          </nav>
          <button className={`menu-btn ${open ? "open" : ""}`} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>

        {/* Services mega menu */}
        <AnimatePresence>
          {mega && services.length ? (
            <motion.div
              className="container mega"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mega-grid">
                {services.slice(0, 6).map((s, i) => (
                  <motion.div key={s.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                    <Link href={`/services/${s.slug}`} className="mega-item" onClick={close}>
                      <span className="mega-ic"><Icon name={s.icon} size={22} /></span>
                      <span>
                        <b>{s.title}</b>
                        <small>{s.description}</small>
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </div>
              <Link href="/services" className="mega-all" onClick={close}>
                <span>
                  <b>All services</b>
                  <small>See everything we do, from websites to cloud.</small>
                </span>
                <Icon name="ArrowUpRight" size={20} />
              </Link>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.header>

      {/* Back to top with scroll progress ring */}
      <AnimatePresence>
        {showTop && !open ? (
          <motion.button
            key="top"
            className="to-top-fab"
            aria-label="Back to top"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={() => (window.__lenis ? window.__lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
          >
            <svg viewBox="0 0 56 56" aria-hidden="true">
              <circle cx="28" cy="28" r="25" fill="none" stroke="rgba(224,17,43,.15)" strokeWidth="3" />
              <motion.circle cx="28" cy="28" r="25" fill="none" stroke="#e0112b" strokeWidth="3" strokeLinecap="round"
                transform="rotate(-90 28 28)" style={{ pathLength: scrollYProgress }} />
            </svg>
            <Icon name="ArrowUp" size={20} strokeWidth={2.2} />
          </motion.button>
        ) : null}
      </AnimatePresence>

      {/* Mobile menu */}
      <AnimatePresence>
        {open ? (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {[{ href: "/", label: "Home" }, ...LINKS].map((l, i) => (
              <Link key={l.href} href={l.href} className="big" onClick={close}>
                <motion.span
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.22 + i * 0.05, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  {l.label} <Icon name="ArrowUpRight" size={28} />
                </motion.span>
              </Link>
            ))}
            <motion.div className="foot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              {contact.email ? <a href={`mailto:${contact.email}`}><Icon name="Mail" size={16} /> {contact.email}</a> : null}
              {contact.phone ? <a href={`tel:${contact.phone.replace(/\s/g, "")}`}><Icon name="Phone" size={16} /> {contact.phone}</a> : null}
              {contact.linkedin ? <a href={contact.linkedin} target="_blank" rel="noopener noreferrer"><SocialIcon url={contact.linkedin} size={16} /> LinkedIn</a> : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
