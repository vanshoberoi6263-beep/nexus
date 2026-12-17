"use client";
import { motion } from "motion/react";

// Each word slides up from behind a mask. Use inside headings.
export default function SplitWords({ text = "", delay = 0, stagger = 0.06, className = "", play }) {
  const words = String(text).split(" ").filter(Boolean);
  const trigger = play !== undefined
    ? { animate: play ? "show" : "hide" }
    : { whileInView: "show", viewport: { once: true, amount: 0.4 } };
  return (
    <motion.span className={`split ${className}`} initial="hide" {...trigger} transition={{ staggerChildren: stagger, delayChildren: delay }}>
      {words.map((w, i) => (
        <span className="w" key={i}>
          <motion.span
            variants={{ hide: { y: "110%", rotate: 4 }, show: { y: "0%", rotate: 0 } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </motion.span>
  );
}
