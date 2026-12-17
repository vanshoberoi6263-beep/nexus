"use client";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import PostCard from "./PostCard";
import Icon from "../Icon";

const PAGE = 9;

// Blog index: featured post, category filter, instant search, "load more".
export default function BlogList({ posts }) {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(PAGE);

  const cats = useMemo(() => ["All", ...new Set(posts.map((p) => p.category).filter(Boolean))], [posts]);
  const featured = posts.find((p) => p.featured) || posts[0];

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    return posts.filter((p) =>
      (cat === "All" || p.category === cat) &&
      (!term || `${p.title} ${p.excerpt} ${(p.tags || []).join(" ")}`.toLowerCase().includes(term)) &&
      (term || cat !== "All" || p !== featured)
    );
  }, [posts, cat, q, featured]);

  if (!posts.length) {
    return <div className="empty"><Icon name="Newspaper" size={40} /><h3>No articles yet</h3><p>New posts will appear here soon.</p></div>;
  }

  return (
    <>
      {featured && cat === "All" && !q ? <PostCard post={featured} big /> : null}

      <div className="blog-tools">
        <div className="chips" role="tablist">
          {cats.map((c) => (
            <button key={c} role="tab" aria-selected={cat === c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => { setCat(c); setShown(PAGE); }}>
              {c}
            </button>
          ))}
        </div>
        <label className="search">
          <Icon name="FileSearch" size={18} />
          <input type="search" placeholder="Search articles…" value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE); }} />
        </label>
      </div>

      <motion.div layout className="post-grid">
        <AnimatePresence mode="popLayout">
          {list.slice(0, shown).map((p, i) => (
            <motion.div key={p.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35 }}>
              <PostCard post={p} i={i} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      {!list.length ? <div className="empty small"><p>No articles match — try another search.</p></div> : null}
      {shown < list.length ? (
        <div style={{ textAlign: "center", marginTop: 50 }}>
          <button className="btn btn-ghost" onClick={() => setShown(shown + PAGE)}>Load more articles</button>
        </div>
      ) : null}
    </>
  );
}
