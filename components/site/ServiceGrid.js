"use client";
import Link from "next/link";
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from "motion/react";
import Icon from "../Icon";
import SafeImg from "./SafeImg";

// 3D tilt card: rotates toward the pointer, with a moving shine.
function TiltCard({ s, i }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 160, damping: 18 });
  const gx = useTransform(mx, (v) => `${v * 100}%`);
  const gy = useTransform(my, (v) => `${v * 100}%`);
  const shine = useMotionTemplate`radial-gradient(500px circle at ${gx} ${gy}, rgba(255,255,255,.35), transparent 45%)`;

  function onMove(e) {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  }
  function reset() { mx.set(0.5); my.set(0.5); }

  return (
    <motion.div
      className="tilt-wrap"
      initial={{ opacity: 0, y: 80, rotateX: 12 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.1 }}
    >
      <motion.div className="tilt" style={{ rotateX: rx, rotateY: ry }} onPointerMove={onMove} onPointerLeave={reset}>
        <Link href={`/services/${s.slug}`} className="tilt-link" data-cursor="Explore">
          <div className="tilt-img">
            <SafeImg src={s.cover_url || s.image_url} alt={s.title} />
            <span className="tilt-num">{String(i + 1).padStart(2, "0")}</span>
          </div>
          <div className="tilt-body">
            <span className="tilt-ic"><Icon name={s.icon} size={26} /></span>
            <h3>{s.title}</h3>
            <p>{s.description}</p>
            {s.features?.length ? (
              <ul className="tilt-feats">
                {s.features.slice(0, 3).map((f) => <li key={f}><Icon name="Check" size={14} strokeWidth={2.4} /> {f}</li>)}
              </ul>
            ) : null}
            <span className="svc-more">Explore service <Icon name="ArrowUpRight" size={16} /></span>
          </div>
          <motion.span className="tilt-shine" style={{ background: shine }} />
        </Link>
      </motion.div>
    </motion.div>
  );
}

export default function ServiceGrid({ services }) {
  return (
    <div className="tilt-grid">
      {services.map((s, i) => <TiltCard key={s.slug} s={s} i={i} />)}
    </div>
  );
}
