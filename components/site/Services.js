"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import SplitWords from "../motion/SplitWords";
import Link from "next/link";
import Magnetic from "../motion/Magnetic";
import Icon from "../Icon";

const STYLES = ["", "blush", "redc"];

function spotlight(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export default function Services({ services }) {
  const outer = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);
  const [desktop, setDesktop] = useState(true);

  // Measure how far the track must travel sideways.
  useEffect(() => {
    const measure = () => {
      const isDesk = window.innerWidth > 900;
      setDesktop(isDesk);
      if (track.current) setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [services.length]);

  const { scrollYProgress } = useScroll({ target: outer, offset: ["start start", "end end"] });
  const xRaw = useTransform(scrollYProgress, [0, 1], [0, -dist]);
  const x = useSpring(xRaw, { stiffness: 120, damping: 30, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="services" id="services">
      <div className="container" style={{ paddingTop: 140 }}>
        <div className="sec-head" style={{ marginBottom: 0 }}>
          <div>
            <span className="label">What we do</span>
            <h2 className="sec-title">
              <SplitWords text="Services that" /> <span className="serif"><SplitWords text="pop" delay={0.2} /></span>{" "}
              <SplitWords text="& perform." delay={0.3} />
            </h2>
          </div>
          <motion.p className="sec-note" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
            From the first pixel to page one on Google — one team, everything connected.
          </motion.p>
        </div>
      </div>

      <div className="hscroll" ref={outer} style={{ height: desktop ? `calc(100vh + ${dist}px)` : "auto" }}>
        <div className="hscroll-sticky">
          <motion.div className="hscroll-track" ref={track} style={{ x: desktop ? x : 0 }}>
            {services.map((s, i) => (
              <motion.article
                key={s.id || s.slug}
                className={`svc ${STYLES[i % 3]}`}
                onPointerMove={spotlight}
                initial={{ opacity: 0, y: 80 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: desktop ? Math.min(i, 3) * 0.08 : 0 }}
              >
                <Link href={`/services/${s.slug}`} className="svc-link" aria-label={s.title} data-cursor="Explore" />
                <div className="svc-top">
                  <div className="svc-icon">{s.image_url ? <img src={s.image_url} alt="" /> : <Icon name={s.icon} size={32} />}</div>
                  <span className="svc-num">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.description}</p>
                  <span className="svc-more">Learn more <Icon name="ArrowUpRight" size={16} /></span>
                </div>
                <span className="svc-big">{String(i + 1).padStart(2, "0")}</span>
              </motion.article>
            ))}
            <div className="svc-end">
              <div>
                <h3>Need something custom?</h3>
                <Magnetic>
                  <Link href="/services" className="btn btn-dark">All services <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span></Link>
                </Magnetic>
              </div>
            </div>
          </motion.div>
          <div className="hscroll-bar"><motion.div style={{ scaleX: bar }} /></div>
        </div>
      </div>
    </section>
  );
}
