"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, useMotionTemplate } from "motion/react";
import SafeImg from "./SafeImg";
import { DEFAULT_CONTENT } from "@/lib/defaults";

/* ------------------------------------------------------------------
   Showcase — Apple-style zoom: a framed photo grows to fill the screen
   while the title fades away, then a caption rises over the photo.
------------------------------------------------------------------- */
export function Showcase({ showcase }) {
  const ref = useRef(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const titleO = useTransform(p, [0, 0.22], [1, 0]);
  const titleY = useTransform(p, [0, 0.22], [0, -80]);
  const titleS = useTransform(p, [0, 0.22], [1, 0.9]);

  const insetT = useTransform(p, [0.05, 0.55], [40, 0]);
  const insetB = useTransform(p, [0.05, 0.55], [8, 0]);
  const insetX = useTransform(p, [0.05, 0.55], [22, 0]);
  const radius = useTransform(p, [0.05, 0.55], [36, 0]);
  const clip = useMotionTemplate`inset(${insetT}% ${insetX}% ${insetB}% ${insetX}% round ${radius}px)`;
  const imgS = useTransform(p, [0.05, 0.6], [1.35, 1]);

  const shade = useTransform(p, [0.5, 0.75], [0, 1]);
  const capO = useTransform(p, [0.6, 0.8], [0, 1]);
  const capY = useTransform(p, [0.6, 0.85], [60, 0]);

  return (
    <section className="showcase" ref={ref}>
      <div className="showcase-sticky">
        <motion.div className="showcase-title" style={{ opacity: titleO, y: titleY, scale: titleS }}>
          <span className="label">{showcase.eyebrow}</span>
          <h2>{showcase.title}</h2>
        </motion.div>

        <motion.div className="showcase-frame" style={{ clipPath: clip }}>
          <motion.div className="showcase-img" style={{ scale: imgS }}>
            <SafeImg src={showcase.image_url || DEFAULT_CONTENT.showcase.image_url} alt="" />
          </motion.div>
          <motion.div className="showcase-shade" style={{ opacity: shade }} />
          <motion.div className="showcase-cap" style={{ opacity: capO, y: capY }}>
            <h3>{showcase.overlay_title}</h3>
            <p>{showcase.overlay_text}</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------
   Statement — huge lines take turns on a pinned stage.
------------------------------------------------------------------- */
function Line({ text, i, n, p }) {
  const a = i / n;
  const b = (i + 1) / n;
  const mid = a + (b - a) * 0.5;
  const last = i === n - 1;
  const opacity = useTransform(p, last ? [a, a + 0.08] : [a, a + 0.08, b - 0.06, b], last ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, last ? [a, mid] : [a, mid, b], last ? [80, 0] : [80, 0, -80]);
  const scale = useTransform(p, last ? [a, mid] : [a, mid, b], last ? [0.85, 1] : [0.85, 1, 1.08]);
  const blur = useTransform(p, last ? [a, a + 0.1] : [a, a + 0.1, b - 0.08, b], last ? [10, 0] : [10, 0, 0, 10]);
  const filter = useMotionTemplate`blur(${blur}px)`;

  const words = String(text).split(" ");
  const tail = words.pop();
  return (
    <motion.h2 className="stmt-line" style={{ opacity, y, scale, filter }}>
      {words.join(" ")} <span className="serif">{tail}</span>
    </motion.h2>
  );
}

export function Statement({ statement }) {
  const ref = useRef(null);
  const lines = statement.lines?.length ? statement.lines : DEFAULT_CONTENT.statement.lines;
  const n = lines.length;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const capO = useTransform(p, [(n - 1) / n + 0.08, 1], [0, 1]);
  const bar = useTransform(p, [0, 1], [0, 1]);

  return (
    <section className="statement" ref={ref} style={{ height: `${n * 85 + 40}vh` }}>
      <div className="stmt-sticky">
        <div className="stmt-orb a" />
        <div className="stmt-orb b" />
        {lines.map((l, i) => <Line key={i} text={l} i={i} n={n} p={p} />)}
        <motion.p className="stmt-cap" style={{ opacity: capO }}>{statement.caption}</motion.p>
        <div className="stmt-dots">
          {lines.map((_, i) => <Dot key={i} i={i} n={n} p={p} />)}
        </div>
        <div className="stmt-bar"><motion.div style={{ scaleX: bar }} /></div>
      </div>
    </section>
  );
}

function Dot({ i, n, p }) {
  const w = useTransform(p, [i / n, i / n + 0.05, (i + 1) / n - 0.05, (i + 1) / n], [8, 28, 28, 8]);
  const bg = useTransform(p, [i / n, i / n + 0.05, (i + 1) / n - 0.05, (i + 1) / n], ["#e9d5d8", "#e0112b", "#e0112b", "#e9d5d8"]);
  return <motion.span style={{ width: w, background: bg }} />;
}
