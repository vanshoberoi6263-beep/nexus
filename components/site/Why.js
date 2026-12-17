"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import SplitWords from "../motion/SplitWords";
import SafeImg from "./SafeImg";
import { DEFAULT_CONTENT } from "@/lib/defaults";

const ease = [0.22, 1, 0.36, 1];
const enter = (d = 0) => ({
  initial: { opacity: 0, y: 60 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.25 },
  transition: { duration: 0.9, ease, delay: d },
});

function RankChart() {
  return (
    <div className="bento-visual chart">
      <svg viewBox="0 0 300 140" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2="300" y1={20 + i * 35} y2={20 + i * 35} stroke="rgba(18,8,9,.08)" />)}
        <motion.path d="M0 125 C 40 120, 60 100, 90 102 S 140 80, 170 70 S 230 30, 300 14" fill="none" stroke="#e0112b" strokeWidth="5" strokeLinecap="round"
          initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.8, ease }} />
        <motion.circle cx="300" cy="14" r="8" fill="#e0112b" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 1.6, type: "spring" }} />
      </svg>
    </div>
  );
}

function Phone() {
  return (
    <div className="bento-visual">
      <motion.div className="phone" initial={{ rotate: -12, y: 30 }} whileInView={{ rotate: -6, y: 0 }} viewport={{ once: true }} transition={{ duration: 1, ease }}>
        <div className="bar" style={{ marginTop: 20 }} />
        <div className="hero-b" />
        <div className="btnb" />
        <div className="bar" style={{ width: "70%" }} />
        <div className="bar" style={{ width: "50%" }} />
      </motion.div>
    </div>
  );
}

export default function Why({ why }) {
  const big = useRef(null);
  const { scrollYProgress } = useScroll({ target: big, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const items = why.items || [];
  const t = String(why.title || "").split(" ");
  const last = t.pop();
  const it = (i) => items[i] || { title: "", body: "" };

  return (
    <section className="section why" id="why">
      <div className="container">
        <div className="sec-head">
          <div>
            <span className="label">Why Camellia Nexus</span>
            <h2 className="sec-title"><SplitWords text={t.join(" ")} /> <span className="serif"><SplitWords text={last} delay={0.2} /></span></h2>
          </div>
          <p className="sec-note">{why.subtitle}</p>
        </div>

        <div className="bento">
          <motion.div className="bento-card big" ref={big} {...enter(0)}>
            <motion.div className="bg" style={{ y: imgY }}>
              <SafeImg src={why.image_url || DEFAULT_CONTENT.why.image_url} alt="" />
            </motion.div>
            <div className="chip">
              <svg width="40" height="40" viewBox="0 0 60 60" aria-hidden="true">
                <circle cx="30" cy="30" r="25" fill="none" stroke="#ffe1e6" strokeWidth="7" />
                <motion.circle cx="30" cy="30" r="25" fill="none" stroke="#e0112b" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 30 30)"
                  initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.95 }} viewport={{ once: true }} transition={{ duration: 1.4, ease, delay: 0.4 }} />
              </svg>
              <div><div className="mini-label">Core Web Vitals</div><b>Passed</b></div>
            </div>
            <div className="txt"><h3>{it(0).title}</h3><p>{it(0).body}</p></div>
          </motion.div>

          <motion.div className="bento-card" {...enter(0.1)}>
            <RankChart />
            <h3>{it(1).title}</h3><p>{it(1).body}</p>
          </motion.div>

          <motion.div className="bento-card redc" {...enter(0.2)}>
            <Phone />
            <h3>{it(2).title}</h3><p>{it(2).body}</p>
          </motion.div>

          <motion.div className="bento-card wide" {...enter(0.15)}>
            <div>
              <div className="big247">24<span className="serif">/</span>7</div>
            </div>
            <div style={{ maxWidth: 420 }}>
              <h3>{it(3).title}</h3><p>{it(3).body}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
