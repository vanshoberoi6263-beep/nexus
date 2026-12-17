"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Magnetic from "../motion/Magnetic";
import SmartLink from "../SmartLink";

/* Big call-to-action: two lines of giant text slide in opposite directions
   as you scroll, with a spinning round button. */
export function CTA({ cta }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["16%", "-20%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["-20%", "12%"]);
  const words = String(cta.title || "").split(" ");
  const half = Math.ceil(words.length / 2);
  const text = (cta.button_text || "Start a project").toUpperCase();

  return (
    <section className="cta" ref={ref}>
      <motion.div className="cta-big" style={{ x: x1 }}>{words.slice(0, half).join(" ")}</motion.div>
      <motion.div className="cta-big" style={{ x: x2 }}><span className="serif">{words.slice(half).join(" ")}</span></motion.div>
      <div className="container">
        <motion.p className="cta-sub" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          {cta.subtitle}
        </motion.p>
        <Magnetic strength={0.25}>
          <SmartLink className="cta-badge" href={cta.button_link || "/contact"} aria-label={cta.button_text}>
            <svg className="ring" viewBox="0 0 200 200" aria-hidden="true">
              <defs><path id="circ" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" /></defs>
              <text fontFamily="Syne, sans-serif" fontWeight="700" fontSize="15" letterSpacing="5" fill="#120809">
                <textPath href="#circ">{`${text} • ${text} • `}</textPath>
              </text>
            </svg>
            <span className="core">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>
            </span>
          </SmartLink>
        </Magnetic>
      </div>
    </section>
  );
}
