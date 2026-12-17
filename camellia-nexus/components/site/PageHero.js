"use client";
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "motion/react";
import SplitWords from "../motion/SplitWords";
import Icon from "../Icon";
import { useIntroReady } from "../motion/MotionShell";

const SPOTS = [
  { left: "6%", top: "30%", d: 0.9 },
  { right: "8%", top: "24%", d: -1.2 },
  { right: "18%", bottom: "14%", d: 0.7 },
  { left: "16%", bottom: "8%", d: -0.8 },
];

/** Inner-page hero: breadcrumb, split-word title, floating icon tiles, scrolling outline word. */
export default function PageHero({ crumbs = [], eyebrow, title, highlight, subtitle, icons = [], bgWord, children, compact }) {
  const ready = useIntroReady();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const wordX = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const textO = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 16 });
  const sy = useSpring(my, { stiffness: 60, damping: 16 });

  function onMove(e) {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  return (
    <section className={`page-hero ${compact ? "compact" : ""}`} ref={ref} onPointerMove={onMove}>
      {bgWord ? (
        <motion.div className="ph-word" style={{ x: wordX }} aria-hidden="true">{bgWord} {bgWord}</motion.div>
      ) : null}

      {icons.slice(0, 4).map((name, i) => (
        <FloatTile key={name + i} name={name} spot={SPOTS[i]} sx={sx} sy={sy} progress={scrollYProgress} i={i} ready={ready} />
      ))}

      <motion.div className="container ph-inner" style={{ y: textY, opacity: textO }}>
        {crumbs.length ? (
          <motion.nav className="crumbs" aria-label="Breadcrumb" initial={{ opacity: 0, y: 10 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }}>
            <Link href="/">Home</Link>
            {crumbs.map((c, i) => (
              <span key={c.path}>
                <Icon name="ChevronRight" size={14} />
                {i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.path}>{c.name}</Link>}
              </span>
            ))}
          </motion.nav>
        ) : null}
        {eyebrow ? (
          <motion.span className="label" initial={{ opacity: 0, y: 10 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, delay: 0.05 }}>
            {eyebrow}
          </motion.span>
        ) : null}
        <h1 className="ph-title">
          <SplitWords text={title} play={ready} delay={0.15} />{" "}
          {highlight ? <span className="serif"><SplitWords text={highlight} play={ready} delay={0.35} /></span> : null}
        </h1>
        {subtitle ? (
          <motion.p className="ph-sub" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.5 }}>
            {subtitle}
          </motion.p>
        ) : null}
        {children ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, delay: 0.6 }}>
            {children}
          </motion.div>
        ) : null}
      </motion.div>
    </section>
  );
}

function FloatTile({ name, spot, sx, sy, progress, i, ready }) {
  const { d, ...pos } = spot;
  const x = useTransform(sx, (v) => v * 40 * d);
  const y = useTransform(sy, (v) => v * 40 * d);
  const sy2 = useTransform(progress, [0, 1], [0, -200 * Math.abs(d)]);
  return (
    <motion.div className="ph-tile-pos" style={{ ...pos, x, y }}>
      <motion.div style={{ y: sy2 }}>
        <motion.div
          className={`ph-tile t${i}`}
          initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
          animate={ready ? { opacity: 1, scale: 1, rotate: i % 2 ? 8 : -8 } : {}}
          transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.3 + i * 0.1 }}
        >
          <Icon name={name} size={30} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
