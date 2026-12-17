"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useInView, animate } from "motion/react";
import SplitWords from "../motion/SplitWords";
import SafeImg from "./SafeImg";
import { DEFAULT_CONTENT } from "@/lib/defaults";

// A word that brightens as the paragraph scrolls past.
function ScrubWord({ word, range, progress }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

function ScrubText({ text }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = String(text || "").split(" ");
  return (
    <p className="scrub-text" ref={ref}>
      {words.map((w, i) => (
        <ScrubWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

// "120+" → counts 0→120 and keeps the "+"
function Counter({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const m = String(value).match(/^([^\d]*)([\d.,]+)(.*)$/);
  const target = m ? parseFloat(m[2].replace(/,/g, "")) : null;
  const decimals = m && m[2].includes(".") ? m[2].split(".")[1].length : 0;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView || target === null) return;
    const c = animate(0, target, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: setN });
    return () => c.stop();
  }, [inView, target]);

  if (!m) return <b ref={ref}>{value}</b>;
  return (
    <b ref={ref}>
      {m[1]}{n.toFixed(decimals)}<span className="suf">{m[3]}</span>
    </b>
  );
}

export default function About({ about, company }) {
  const media = useRef(null);
  const { scrollYProgress } = useScroll({ target: media, offset: ["start end", "end start"] });
  const innerY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const clip = useTransform(scrollYProgress, [0, 0.35], ["inset(18% 12% 18% 12% round 36px)", "inset(0% 0% 0% 0% round 36px)"]);

  const words = String(about.title || "").split(" ");
  const last = words.pop();

  return (
    <section className="section about" id="about">
      <div className="container about-grid">
        <motion.div className="about-media" ref={media} style={{ clipPath: clip }}>
          <motion.div className="inner" style={{ y: innerY }}>
            <SafeImg src={about.image_url || DEFAULT_CONTENT.about.image_url} alt={`${company} team`} />
          </motion.div>
          <span className="about-tag"><span className="spark">✦</span> {company} team</span>
        </motion.div>

        <div>
          <span className="label">{about.eyebrow}</span>
          <h2>
            <SplitWords text={words.join(" ")} /> <span className="serif"><SplitWords text={last} delay={0.25} /></span>
          </h2>
          <ScrubText text={about.body} />
          {about.stats?.length ? (
            <div className="stats">
              {about.stats.map((s, i) => (
                <motion.div className="stat" key={i}
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}>
                  <Counter value={s.value} />
                  <span>{s.label}</span>
                </motion.div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
