"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "motion/react";
import SplitWords from "../motion/SplitWords";
import Magnetic from "../motion/Magnetic";
import { useIntroReady } from "../motion/MotionShell";
import SafeImg from "./SafeImg";
import SmartLink from "../SmartLink";
import Icon from "../Icon";
import { DEFAULT_CONTENT } from "@/lib/defaults";

const ease = [0.22, 1, 0.36, 1];

function Check() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="currentColor" opacity=".15" />
      <path d="M4.5 8.2l2.2 2.2 4.8-4.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Hero({ hero }) {
  const ready = useIntroReady();
  const ref = useRef(null);
  const mainImg = hero.image_url || DEFAULT_CONTENT.hero.image_url;
  const subImg = hero.image_2_url || DEFAULT_CONTENT.hero.image_2_url;

  // Scroll parallax (transform-only = smooth)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const textO = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const mainY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const subY = useTransform(scrollYProgress, [0, 1], [0, -200]);

  // Gentle mouse parallax for the floating cards
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 18 });
  const sy = useSpring(my, { stiffness: 70, damping: 18 });
  const cx1 = useTransform(sx, (v) => v * 18);
  const cy1 = useTransform(sy, (v) => v * 18);
  const cx2 = useTransform(sx, (v) => v * -26);
  const cy2 = useTransform(sy, (v) => v * -22);

  function onMove(e) {
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  const pop = (d) => ({
    initial: { opacity: 0, scale: 0.7, y: 30 },
    animate: ready ? { opacity: 1, scale: 1, y: 0 } : {},
    transition: { type: "spring", stiffness: 140, damping: 16, delay: d },
  });

  return (
    <section className="hero" id="top" ref={ref} onPointerMove={onMove}>
      <div className="container hero-inner">
        <motion.div style={{ y: textY, opacity: textO }}>
          {hero.badge ? (
            <motion.span className="label" initial={{ opacity: 0, y: 16 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease }}>
              {hero.badge}
            </motion.span>
          ) : null}

          <h1>
            <span className="line"><SplitWords text={hero.title_line1} play={ready} delay={0.1} /></span>
            {hero.title_highlight ? (
              <span className="line">
                <span className="serif">
                  <SplitWords text={hero.title_highlight} play={ready} delay={0.28} />
                  <svg className="swoosh" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                    <motion.path d="M3 14 C 80 2, 180 2, 297 10" fill="none" stroke="#e0112b" strokeWidth="5" strokeLinecap="round"
                      initial={{ pathLength: 0 }} animate={ready ? { pathLength: 1 } : {}} transition={{ delay: 0.9, duration: 0.8, ease: "easeInOut" }} />
                  </svg>
                </span>
              </span>
            ) : null}
            <span className="line"><SplitWords text={hero.title_line2} play={ready} delay={0.45} /></span>
          </h1>

          <motion.p className="hero-sub" initial={{ opacity: 0, y: 24 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, ease, delay: 0.6 }}>
            {hero.subtitle}
          </motion.p>

          <motion.div className="hero-ctas" initial={{ opacity: 0, y: 24 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.8, ease, delay: 0.72 }}>
            {hero.cta_primary_text ? (
              <Magnetic>
                <SmartLink className="btn btn-red" href={hero.cta_primary_link || "/contact"}>{hero.cta_primary_text} <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span></SmartLink>
              </Magnetic>
            ) : null}
            {hero.cta_secondary_text ? (
              <Magnetic>
                <SmartLink className="btn btn-ghost" href={hero.cta_secondary_link || "/services"}>{hero.cta_secondary_text}</SmartLink>
              </Magnetic>
            ) : null}
          </motion.div>

          {hero.pills?.length ? (
            <div className="hero-pills">
              {hero.pills.map((p, i) => (
                <motion.span key={i} className="hero-pill" initial={{ opacity: 0, y: 14 }} animate={ready ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6, ease, delay: 0.85 + i * 0.07 }}>
                  <Check /> {p}
                </motion.span>
              ))}
            </div>
          ) : null}
        </motion.div>

        <div className="hv">
          <motion.div className="hv-blob" initial={{ scale: 0 }} animate={ready ? { scale: 1 } : {}} transition={{ duration: 1, ease, delay: 0.1 }} />
          <div className="hv-dots" />
          <div className="hv-ring" />

          <motion.div className="hv-main" style={{ y: mainY }}
            initial={{ clipPath: "inset(100% 0% 0% 0% round 34px)" }} animate={ready ? { clipPath: "inset(0% 0% 0% 0% round 34px)" } : {}}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}>
            <SafeImg src={mainImg} alt="Camellia Nexus team at work" priority />
            <span className="live"><span className="spark">✦</span> Available for new projects</span>
          </motion.div>

          <motion.div className="hv-sub" style={{ y: subY }}>
            <motion.div style={{ width: "100%", height: "100%" }} {...pop(0.6)}>
              <SafeImg src={subImg} alt="Website analytics dashboard" priority />
            </motion.div>
          </motion.div>

          {/* Floating UI cards */}
          <motion.div className="hv-card rank" style={{ x: cx1, y: cy1 }}>
            <motion.div {...pop(0.8)}>
              <div className="inner float1">
                <div className="mini-label">Search ranking</div>
                <div className="mini-big">Page 1 <small>▲ climbing</small></div>
                <div className="rank-bars">
                  {[14, 20, 26, 22, 32, 38, 44].map((h, i) => (
                    <motion.i key={i} className={i === 6 ? "hot" : ""} initial={{ height: 4 }} animate={ready ? { height: h } : {}} transition={{ delay: 1 + i * 0.07, duration: 0.6, ease }} />
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div className="hv-card speed" style={{ x: cx2, y: cy2 }}>
            <motion.div {...pop(0.95)}>
              <div className="inner float2">
                <svg className="gauge" viewBox="0 0 60 60" aria-hidden="true">
                  <circle cx="30" cy="30" r="25" fill="none" stroke="#ffe1e6" strokeWidth="7" />
                  <motion.circle cx="30" cy="30" r="25" fill="none" stroke="#e0112b" strokeWidth="7" strokeLinecap="round"
                    transform="rotate(-90 30 30)" initial={{ pathLength: 0 }} animate={ready ? { pathLength: 0.98 } : {}} transition={{ delay: 1.1, duration: 1.2, ease }} />
                  <text x="30" y="35" textAnchor="middle" fontFamily="Syne, sans-serif" fontWeight="700" fontSize="15" fill="#120809">98</text>
                </svg>
                <div>
                  <div className="mini-label">Speed score</div>
                  <div className="mini-big" style={{ fontSize: 20 }}>Lightning fast</div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          <motion.div className="hv-card team" style={{ x: cx2, y: cy1 }}>
            <motion.div {...pop(1.1)}>
              <div className="inner float3">
                <div className="avatars">
                  {[["#e0112b", "SEO"], ["#8b0010", "UX"], ["#ff2d48", "DEV"], ["#120809", "+"]].map(([c, t], i) => (
                    <span key={i} style={{ background: c, fontSize: t.length > 2 ? 9 : 12 }}>{t}</span>
                  ))}
                </div>
                <div className="mini-label">One connected team</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
      <div className="scroll-cue"><span>Scroll</span><div className="track" /></div>
    </section>
  );
}
