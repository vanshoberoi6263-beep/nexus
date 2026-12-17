"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { MotionConfig, motion, useScroll, useSpring, AnimatePresence } from "motion/react";
import Preloader from "./Preloader";
import Cursor from "./Cursor";

const ReadyContext = createContext(true);
// true once the preloader has started lifting — intro animations wait for it.
export const useIntroReady = () => useContext(ReadyContext);

// Wraps the public site: smooth scrolling, scroll-progress bar, preloader, custom cursor.
export default function MotionShell({ children, name }) {
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -20 } });
    window.__lenis = lenis;
    let id;
    const raf = (t) => {
      lenis.raf(t);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  useEffect(() => {
    if (loading) window.__lenis?.stop();
    else window.__lenis?.start();
  }, [loading]);

  // New page → start at the top (unless the link points at a #section)
  useEffect(() => {
    if (window.location.hash) {
      const el = document.querySelector(window.location.hash);
      if (el) setTimeout(() => (window.__lenis ? window.__lenis.scrollTo(el, { offset: -20 }) : el.scrollIntoView()), 350);
      return;
    }
    window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>{loading ? <Preloader key="pre" name={name} onDone={() => setLoading(false)} /> : null}</AnimatePresence>
      <motion.div className="progress" style={{ scaleX }} />
      <Cursor />
      <ReadyContext.Provider value={!loading}>{children}</ReadyContext.Provider>
    </MotionConfig>
  );
}
