"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import SplitWords from "../motion/SplitWords";

/* ---------------- Tech ticker ---------------- */
export function Tech({ tech }) {
  const items = tech.items || [];
  if (!items.length) return null;
  const half = Math.ceil(items.length / 2);
  const rows = [items.slice(0, half), items.slice(half).length ? items.slice(half) : items];
  return (
    <section className="tech" aria-label={tech.title}>
      <h2>{tech.title}</h2>
      {rows.map((row, r) => {
        const loop = [...row, ...row, ...row, ...row];
        return (
          <div key={r} className={`tech-row ${r ? "rev" : ""}`}>
            {[...loop, ...loop].map((t, i) => (
              <span className="tech-pill" key={i}><b>{t.slice(0, 2)}</b>{t}</span>
            ))}
          </div>
        );
      })}
    </section>
  );
}

/* ---------------- FAQ ---------------- */
export function Faq({ faq }) {
  const [open, setOpen] = useState(0);
  const items = faq.items || [];
  if (!items.length) return null;
  const t = String(faq.title || "").split(" ");
  const last = t.pop();

  return (
    <section className="section faq" id="faq">
      <div className="container faq-grid">
        <div>
          <span className="label">FAQ</span>
          <h2 className="sec-title"><SplitWords text={t.join(" ")} /> <span className="serif"><SplitWords text={last} delay={0.2} /></span></h2>
          <p className="sec-note" style={{ marginTop: 22 }}>Can&apos;t find your answer? <a href="#contact" style={{ color: "var(--red)", fontWeight: 700 }}>Ask us directly →</a></p>
        </div>
        <div className="faq-list">
          {items.map((f, i) => {
            const isOpen = open === i;
            return (
              <motion.div key={i} className={`faq-item ${isOpen ? "open" : ""}`}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.7, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] }}>
                <button className="faq-q" onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                  {f.q}<span className="pm">+</span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} style={{ overflow: "hidden" }}>
                      <p className="faq-a">{f.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
