"use client";
import { useMemo, useRef, useState } from "react";

const fmtDay = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export const fmtNum = (n) => (n >= 10000 ? `${(n / 1000).toFixed(1)}k` : String(n ?? 0));
export const fmtDur = (ms) => {
  if (!ms) return "0s";
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
};

/** Area chart for views & visitors per day, with hover tooltip. */
export function AreaChart({ data, height = 260 }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const W = 1000, H = height, P = { l: 40, r: 12, t: 16, b: 30 };
  const max = Math.max(4, ...data.map((d) => d.views));
  const nice = Math.ceil(max / 4) * 4;
  const x = (i) => P.l + (data.length <= 1 ? 0 : (i / (data.length - 1)) * (W - P.l - P.r));
  const y = (v) => P.t + (1 - v / nice) * (H - P.t - P.b);

  const path = (key) => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d[key]).toFixed(1)}`).join(" ");
  const area = (key) => `${path(key)} L${x(data.length - 1)},${H - P.b} L${x(0)},${H - P.b} Z`;
  const ticks = [0, 1, 2, 3, 4].map((k) => (nice / 4) * k);
  const every = Math.max(1, Math.ceil(data.length / 8));

  function onMove(e) {
    const r = ref.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (data.length - 1));
    if (i >= 0 && i < data.length) setHover(i);
  }

  if (!data.length) return null;
  return (
    <div className="chart-wrap">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" height={height} preserveAspectRatio="none" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Views and visitors per day">
        <defs>
          <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e0112b" stopOpacity=".28" /><stop offset="1" stopColor="#e0112b" stopOpacity="0" /></linearGradient>
          <linearGradient id="gu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140a0b" stopOpacity=".12" /><stop offset="1" stopColor="#140a0b" stopOpacity="0" /></linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} stroke="#efe8e7" vectorEffect="non-scaling-stroke" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" fontSize="12" fill="#8a7d7f">{fmtNum(t)}</text>
          </g>
        ))}
        {data.map((d, i) => ((i % every === 0 && data.length - 1 - i >= every * 0.6) || i === data.length - 1 ? (
          <text key={d.date} x={x(i)} y={H - 8} textAnchor="middle" fontSize="12" fill="#8a7d7f">{fmtDay(d.date)}</text>
        ) : null))}
        <path d={area("views")} fill="url(#gv)" />
        <path d={area("visitors")} fill="url(#gu)" />
        <path d={path("views")} fill="none" stroke="#e0112b" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <path d={path("visitors")} fill="none" stroke="#140a0b" strokeWidth="2" strokeDasharray="5 4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {hover != null ? (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} stroke="#140a0b" strokeOpacity=".2" vectorEffect="non-scaling-stroke" />
            <circle cx={x(hover)} cy={y(data[hover].views)} r="5" fill="#e0112b" stroke="#fff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </g>
        ) : null}
      </svg>
      {hover != null ? (
        <div className="chart-tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(data[hover].views) / H) * 100}%` }}>
          {fmtDay(data[hover].date)} · {data[hover].views} views · {data[hover].visitors} visitors
        </div>
      ) : null}
    </div>
  );
}

/** Horizontal bar list (top pages, sources, devices…) */
export function BarList({ items = [], valueKey = "value", labelKey = "name", format = fmtNum, empty = "No data yet", limit = 8, render }) {
  const max = Math.max(1, ...items.map((i) => i[valueKey]));
  if (!items.length) return <div className="a-empty" style={{ padding: 24 }}>{empty}</div>;
  return (
    <div className="barlist">
      {items.slice(0, limit).map((it, i) => (
        <div className="barlist-row" key={i} title={String(it[labelKey])}>
          <span className="fill" style={{ width: `${(it[valueKey] / max) * 100}%` }} />
          <span>{render ? render(it) : it[labelKey]}</span>
          <b>{format(it[valueKey])}</b>
        </div>
      ))}
    </div>
  );
}

/** Weekday × hour heatmap */
export function Heatmap({ data }) {
  const max = useMemo(() => Math.max(1, ...data.flat()), [data]);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return (
    <div style={{ overflowX: "auto" }}>
      <div className="heat" style={{ minWidth: 560 }}>
        <span />
        {Array.from({ length: 24 }, (_, h) => <span key={h} style={{ textAlign: "center" }}>{h % 3 === 0 ? h : ""}</span>)}
        {data.map((row, d) => (
          <FragmentRow key={d} label={days[d]} row={row} max={max} />
        ))}
      </div>
    </div>
  );
}
function FragmentRow({ label, row, max }) {
  return (
    <>
      <span style={{ alignSelf: "center" }}>{label}</span>
      {row.map((v, h) => (
        <span key={h} className="heat-c" title={`${label} ${h}:00 — ${v} views`} style={{ background: v ? `rgba(224,17,43,${0.08 + (v / max) * 0.9})` : "#f4efee" }} />
      ))}
    </>
  );
}

/** Small sparkline */
export function Spark({ data = [], height = 40 }) {
  if (!data.length) return null;
  const W = 200, max = Math.max(1, ...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * W},${height - (v / max) * (height - 4) - 2}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${height}`} width="100%" height={height} preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
