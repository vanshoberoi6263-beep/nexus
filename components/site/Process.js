"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import SplitWords from "../motion/SplitWords";

function Card({ step, i, total, progress }) {
  // Each card shrinks a little as the next ones stack on top of it.
  const start = i / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - i - 1) * 0.05]);
  const rotate = useTransform(progress, [start, 1], [0, i % 2 ? 1.2 : -1.2]);
  return (
    <div className="stack-card-wrap" style={{ top: `calc(110px + ${i * 26}px)` }}>
      <motion.div className={`stack-card c${i % 4}`} style={{ scale, rotate }}>
        <span className="ringdeco" aria-hidden="true" />
        <span className="n">{String(i + 1).padStart(2, "0")}</span>
        <div>
          <h3>{step.title}</h3>
          <p>{step.body}</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function Process({ process }) {
  const ref = useRef(null);
  const steps = process.steps || [];
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const t = String(process.title || "").split(" ");
  const last = t.pop();

  return (
    <section className="section process" id="process">
      <div className="container">
        <div className="sec-head">
          <div>
            <span className="label">Our process</span>
            <h2 className="sec-title">
              <SplitWords text={t.join(" ")} /> <span className="serif"><SplitWords text={last} delay={0.2} /></span>
            </h2>
          </div>
          <p className="sec-note">Four clear steps. No jargon, no surprises — just steady progress you can see.</p>
        </div>
        <div className="stack" ref={ref}>
          {steps.map((s, i) => (
            <Card key={i} step={s} i={i} total={steps.length} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}
