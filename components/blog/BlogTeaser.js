"use client";
import Link from "next/link";
import SplitWords from "../motion/SplitWords";
import PostCard from "./PostCard";
import Icon from "../Icon";

export default function BlogTeaser({ posts, block }) {
  if (!posts?.length) return null;
  const t = String(block?.title || "Fresh from the blog").split(" ");
  const last = t.pop();
  return (
    <section className="section blog-teaser" id="blog">
      <div className="container">
        <div className="sec-head">
          <div>
            <span className="label">Insights</span>
            <h2 className="sec-title"><SplitWords text={t.join(" ")} /> <span className="serif"><SplitWords text={last} delay={0.2} /></span></h2>
          </div>
          <div className="sec-side">
            <p className="sec-note">{block?.subtitle}</p>
            <Link href="/blog" className="btn btn-ghost">All articles <span className="arrow"><Icon name="ArrowUpRight" size={15} /></span></Link>
          </div>
        </div>
        <div className="post-grid">
          {posts.slice(0, 3).map((p, i) => <PostCard key={p.slug} post={p} i={i} />)}
        </div>
      </div>
    </section>
  );
}
