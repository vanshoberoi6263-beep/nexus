"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import SplitWords from "../motion/SplitWords";

// Built-in cover art in brand colours, varied per project.
function WorkArt({ i }) {
  const bgs = [
    ["#e0112b", "#8b0010"],
    ["#ffe8eb", "#ffd0d7"],
    ["#ff2d48", "#b8001c"],
    ["#fbf6f4", "#ffe8eb"],
  ];
  const [a, b] = bgs[i % 4];
  const light = i % 4 === 1 || i % 4 === 3;
  const fg = light ? "#0e0607" : "#ffffff";
  const accent = light ? "#e0112b" : i % 4 === 0 ? "#0e0607" : "#e0112b";
  return (
    <svg viewBox="0 0 400 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`wg${i}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="400" height="330" fill={`url(#wg${i})`} />
      <circle cx={i % 2 ? 60 : 340} cy="60" r="110" fill={accent} opacity=".35" />
      <g transform="translate(70 70)">
        <rect width="260" height="190" rx="18" fill={light ? "#fff" : "rgba(255,255,255,0.08)"} stroke={fg} strokeOpacity=".25" />
        <circle cx="20" cy="18" r="5" fill={accent} />
        <circle cx="36" cy="18" r="5" fill={fg} opacity=".4" />
        <circle cx="52" cy="18" r="5" fill={fg} opacity=".4" />
        <rect x="20" y="44" width="130" height="14" rx="7" fill={fg} />
        <rect x="20" y="66" width="90" height="10" rx="5" fill={fg} opacity=".35" />
        <rect x="20" y="92" width="70" height="26" rx="13" fill={accent} />
        <rect x="170" y="44" width="70" height="120" rx="12" fill={accent} opacity=".85" />
        <rect x="20" y="134" width="40" height="30" rx="6" fill={fg} opacity=".2" />
        <rect x="68" y="124" width="40" height="40" rx="6" fill={fg} opacity=".35" />
        <rect x="116" y="110" width="40" height="54" rx="6" fill={fg} opacity=".55" />
      </g>
    </svg>
  );
}

function Item({ p, i }) {
  const Tag = p.link ? "a" : "div";
  const linkProps = p.link ? { href: p.link, target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <motion.div
      initial="hide"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hide: { opacity: 0, y: 100 }, show: { opacity: 1, y: 0 } }}
      transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    >
      <Tag className="work-card" data-cursor={p.link ? "Visit ↗" : "View"} {...linkProps}>
        <motion.div
          className="work-thumb"
          variants={{ hide: { clipPath: "inset(100% 0% 0% 0%)" }, show: { clipPath: "inset(0% 0% 0% 0%)" } }}
          transition={{ duration: 1.2, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="img">{p.image_url ? <img src={p.image_url} alt={p.title} /> : <WorkArt i={i} />}</div>
        </motion.div>
        <div className="work-meta">
          <h3><span className="work-idx">{String(i + 1).padStart(2, "0")}</span>{p.title}</h3>
          {p.category ? <span className="work-tag">{p.category}</span> : null}
        </div>
      </Tag>
    </motion.div>
  );
}

export default function Work({ projects }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [-40, 120]);
  if (!projects.length) return null;

  const left = projects.filter((_, i) => i % 2 === 0);
  const right = projects.filter((_, i) => i % 2 === 1);

  return (
    <section className="section work" id="work">
      <div className="container">
        <div className="sec-head">
          <div>
            <span className="label">Selected work</span>
            <h2 className="sec-title">
              <SplitWords text="Work we're" /> <span className="serif"><SplitWords text="proud" delay={0.2} /></span> <SplitWords text="of." delay={0.3} />
            </h2>
          </div>
          <p className="sec-note">Real businesses, more visibility, more reach. Here are a few favourites.</p>
        </div>
        <div className="work-cols" ref={ref}>
          <motion.div className="work-col" style={{ y: y1 }}>
            {left.map((p) => <Item key={p.id} p={p} i={projects.indexOf(p)} />)}
          </motion.div>
          <motion.div className="work-col offset" style={{ y: y2 }}>
            {right.map((p) => <Item key={p.id} p={p} i={projects.indexOf(p)} />)}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
