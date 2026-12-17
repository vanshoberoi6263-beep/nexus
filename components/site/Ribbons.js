"use client";
import { useRef } from "react";
import { motion, useMotionValue, useScroll, useVelocity, useSpring, useTransform, useAnimationFrame } from "motion/react";

const wrap = (min, max, v) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function Spark() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 4 L61 39 L96 50 L61 61 L50 96 L39 61 L4 50 L39 39 Z" fill="currentColor" />
    </svg>
  );
}

// A ribbon that drifts constantly and speeds up / reverses with scroll velocity.
function Ribbon({ items, base = 2, className }) {
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(vel, [0, 1000], [0, 5], { clamp: false });
  const dir = useRef(1);
  const pos = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_t, delta) => {
    let move = dir.current * base * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    x.set(x.get() + move);
  });

  const row = [...items, ...items, ...items];
  return (
    <div className={`ribbon ${className}`} aria-hidden="true">
      <motion.div className="ribbon-track" style={{ x: pos }}>
        {[0, 1].map((k) => (
          <span key={k} style={{ display: "inline-flex" }}>
            {row.map((t, i) => (
              <span className="ribbon-item" key={i}>{t}<Spark /></span>
            ))}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function Ribbons({ items = [] }) {
  if (!items.length) return null;
  return (
    <div className="ribbons">
      <Ribbon items={items} base={-2.2} className="r2" />
      <Ribbon items={items} base={2.6} className="r1" />
    </div>
  );
}
