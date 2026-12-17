"use client";
import { useEffect, useState } from "react";
import { motion, animate, useMotionValue, useTransform, AnimatePresence } from "motion/react";
import { PenTool, Code2, Search, TrendingUp } from "lucide-react";

const STEPS = [
  { word: "Design", Icon: PenTool },
  { word: "Develop", Icon: Code2 },
  { word: "Rank", Icon: Search },
  { word: "Grow", Icon: TrendingUp },
];
const EASE = [0.76, 0, 0.24, 1];

function Name({ name, className }) {
  return (
    <motion.div className={`pre-name ${className}`} initial="h" animate="s" transition={{ staggerChildren: 0.035, delayChildren: 0.15 }}>
      {name.split("").map((c, i) => (
        <span className="ch" key={i}>
          <motion.span variants={{ h: { y: "115%", rotate: 8 }, s: { y: "0%", rotate: 0 } }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
            {c === " " ? "\u00a0" : c}
          </motion.span>
        </span>
      ))}
    </motion.div>
  );
}

// Premium intro:
//  • red "liquid" rises with a wave while the counter climbs
//  • a 3D-flipping icon tile shows Design → Develop → Rank → Grow
//  • the name turns white as the red passes behind it
//  • exit: a white panel and a red panel sweep up one after the other
export default function Preloader({ onDone, name = "Camellia Nexus" }) {
  const p = useMotionValue(0);
  const [n, setN] = useState(0);
  const fillH = useTransform(p, (v) => `${v}%`);
  const clip = useTransform(p, (v) => `inset(${100 - v}% 0 0 0)`);
  const ringOffset = useTransform(p, (v) => 1 - v / 100);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("cn-intro") === "1"; sessionStorage.setItem("cn-intro", "1"); } catch {}
    const c = animate(p, 100, {
      duration: seen ? 0.6 : 2.2,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => setTimeout(onDone, seen ? 0 : 280),
    });
    return () => c.stop();
  }, [onDone, p]);

  const step = Math.min(STEPS.length - 1, Math.floor(n / (100 / STEPS.length)));
  const { word, Icon } = STEPS[step];

  return (
    <motion.div className="preloader-root" initial="show" animate="show" exit="exit" variants={{ show: {}, exit: { transition: { duration: 1.25 } } }}>
      {/* trailing red curtain */}
      <motion.div className="pre-trail" variants={{ show: { y: 0 }, exit: { y: "-100%", transition: { duration: 1.05, ease: EASE, delay: 0.14 } } }} />

      <motion.div
        className="preloader"
        variants={{
          show: { y: 0, borderBottomLeftRadius: "0% 0%", borderBottomRightRadius: "0% 0%" },
          exit: { y: "-100%", borderBottomLeftRadius: "50% 14%", borderBottomRightRadius: "50% 14%", transition: { duration: 1, ease: EASE } },
        }}
      >
        <div className="pre-grid" />
        <motion.div className="pre-fill" style={{ height: fillH }} />

        <div className="pre-center">
          <div className="pre-stack">
            <div className="pre-tile-wrap">
              <svg className="pre-ring" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="46" pathLength="1" fill="none" stroke="rgba(18,8,9,.08)" strokeWidth="2" />
                <motion.circle cx="50" cy="50" r="46" pathLength="1" fill="none" stroke="#e0112b" strokeWidth="2.5" strokeLinecap="round"
                  strokeDasharray="1" style={{ strokeDashoffset: ringOffset }} transform="rotate(-90 50 50)" />
              </svg>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={word}
                  className="pre-tile"
                  initial={{ rotateX: -90, opacity: 0, y: 10 }}
                  animate={{ rotateX: 0, opacity: 1, y: 0 }}
                  exit={{ rotateX: 90, opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Icon size={34} strokeWidth={1.6} />
                </motion.div>
              </AnimatePresence>
            </div>
            <Name name={name} className="dark" />
          </div>
        </div>

        <motion.div className="pre-center light" style={{ clipPath: clip }} aria-hidden="true">
          <div className="pre-stack">
            <div className="pre-tile-wrap ghost" />
            <Name name={name} className="lightname" />
          </div>
        </motion.div>

        <div className="pre-word" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={word} initial={{ y: "110%" }} animate={{ y: 0 }} exit={{ y: "-110%" }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
              {word}.
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="pre-count">{String(n).padStart(3, "0")}<sup>%</sup></div>
      </motion.div>
    </motion.div>
  );
}
