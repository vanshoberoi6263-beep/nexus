// Turns raw page_view rows into everything the analytics dashboard needs.
// Pure function (no database) so it can be tested on its own.

const COUNTRY = typeof Intl !== "undefined" && Intl.DisplayNames ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
export const countryName = (code) => {
  if (!code || code === "XX") return "Unknown";
  try { return COUNTRY?.of(code.toUpperCase()) || code; } catch { return code; }
};

function dayKey(d, tz) {
  // YYYY-MM-DD in the given time zone
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}
function hourAndWeekday(d, tz) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23", weekday: "short" }).formatToParts(d);
  const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);
  const wd = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.find((p) => p.type === "weekday")?.value);
  return { hour, wd: wd < 0 ? 0 : wd };
}


function top(map, limit = 10) {
  return [...map.entries()]
    .map(([name, v]) => (typeof v === "number" ? { name, value: v } : { name, ...v }))
    .sort((a, b) => (b.value ?? b.views) - (a.value ?? a.views))
    .slice(0, limit);
}
const inc = (m, k, by = 1) => m.set(k, (m.get(k) || 0) + by);

export function summarize(rows, { days = 30, now = new Date(), tz = "Asia/Kolkata", prevViews = null } = {}) {
  const visitors = new Set();
  const sessions = new Map(); // sid -> {views, first, last, entry, ...}
  const pages = new Map();    // path -> {views, visitors:Set, time, timed, title}
  const refs = new Map(), sources = new Map(), devices = new Map(), browsers = new Map(), oses = new Map(), countries = new Map(), cities = new Map();
  const daily = new Map();
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0));
  let durSum = 0, durN = 0;

  // build empty day buckets so the chart has no gaps
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400000);
    daily.set(dayKey(d, tz), { views: 0, visitors: new Set() });
  }

  // rows may arrive newest-first; process oldest-first for session order
  const sorted = [...rows].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
  for (const r of sorted) {
    const t = new Date(r.created_at);
    visitors.add(r.visitor_id);

    const dk = dayKey(t, tz);
    const day = daily.get(dk);
    if (day) { day.views++; day.visitors.add(r.visitor_id); }

    const { hour, wd } = hourAndWeekday(t, tz);
    heat[wd][hour]++;

    let s = sessions.get(r.session_id);
    if (!s) {
      s = { id: r.session_id, visitor: r.visitor_id, start: r.created_at, end: r.created_at, pages: [], referrer: r.referrer_host || "", utm: r.utm_source || "", device: r.device, browser: r.browser, os: r.os, country: r.country, city: r.city, duration: 0 };
      sessions.set(r.session_id, s);
      inc(refs, r.referrer_host || "Direct");
      if (r.utm_source) inc(sources, r.utm_source);
    }
    s.end = r.created_at;
    s.pages.push({ path: r.path, title: r.title, at: r.created_at, ms: r.duration_ms || null });
    if (r.duration_ms) s.duration += r.duration_ms;

    let p = pages.get(r.path);
    if (!p) { p = { views: 0, visitors: new Set(), time: 0, timed: 0, title: r.title || "" }; pages.set(r.path, p); }
    p.views++; p.visitors.add(r.visitor_id);
    if (r.title) p.title = r.title;
    if (r.duration_ms && r.duration_ms > 0 && r.duration_ms < 30 * 60000) { p.time += r.duration_ms; p.timed++; durSum += r.duration_ms; durN++; }

    inc(devices, r.device || "Unknown");
    inc(browsers, r.browser || "Unknown");
    inc(oses, r.os || "Unknown");
    inc(countries, countryName(r.country));
    if (r.city) inc(cities, r.city);
  }

  const sessionList = [...sessions.values()];
  const bounces = sessionList.filter((s) => s.pages.length === 1).length;
  const entryPages = new Map(), exitPages = new Map();
  for (const s of sessionList) {
    inc(entryPages, s.pages[0].path);
    inc(exitPages, s.pages[s.pages.length - 1].path);
  }

  const liveCut = now.getTime() - 5 * 60000;
  const live = new Set(rows.filter((r) => new Date(r.created_at).getTime() >= liveCut).map((r) => r.visitor_id));

  return {
    range: { days, from: new Date(now.getTime() - days * 86400000).toISOString(), to: now.toISOString() },
    totals: {
      views: rows.length,
      visitors: visitors.size,
      sessions: sessions.size,
      pagesPerSession: sessions.size ? +(rows.length / sessions.size).toFixed(2) : 0,
      bounceRate: sessions.size ? Math.round((bounces / sessions.size) * 100) : 0,
      avgTimeMs: durN ? Math.round(durSum / durN) : 0,
      live: live.size,
      prevViews,
      viewsChange: prevViews ? Math.round(((rows.length - prevViews) / prevViews) * 100) : null,
    },
    series: [...daily.entries()].map(([date, d]) => ({ date, views: d.views, visitors: d.visitors.size })),
    pages: [...pages.entries()]
      .map(([path, p]) => ({ path, title: p.title, views: p.views, visitors: p.visitors.size, avgTimeMs: p.timed ? Math.round(p.time / p.timed) : 0 }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 25),
    entryPages: top(entryPages, 8),
    exitPages: top(exitPages, 8),
    referrers: top(refs, 10),
    sources: top(sources, 10),
    devices: top(devices),
    browsers: top(browsers),
    os: top(oses),
    countries: top(countries, 12),
    cities: top(cities, 10),
    heatmap: heat,
    sessions: sessionList
      .sort((a, b) => new Date(b.start) - new Date(a.start))
      .slice(0, 40)
      .map((s) => ({ ...s, country: countryName(s.country), views: s.pages.length })),
  };
}
