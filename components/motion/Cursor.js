"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

// Red dot + trailing ring. Only re-renders when the hover state actually changes.
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState({ type: "", text: "" });
  const last = useRef("");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 300, damping: 28, mass: 0.5 });
  const ry = useSpring(y, { stiffness: 300, damping: 28, mass: 0.5 });

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setEnabled(true);
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e) => {
      const t = e.target instanceof Element ? e.target : null;
      const labelled = t?.closest("[data-cursor]");
      const next = labelled
        ? { type: "label", text: labelled.getAttribute("data-cursor") }
        : t?.closest("a, button, input, textarea, label")
          ? { type: "hover", text: "" }
          : { type: "", text: "" };
      const key = next.type + next.text;
      if (key !== last.current) {
        last.current = key;
        setMode(next);
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} />
      <motion.div className={`cursor-ring ${mode.type}`} style={{ x: rx, y: ry }}>
        {mode.type === "label" ? mode.text : null}
      </motion.div>
    </>
  );
}
