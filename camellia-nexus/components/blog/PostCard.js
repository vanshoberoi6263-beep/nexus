"use client";
import Link from "next/link";
import { motion } from "motion/react";
import SafeImg from "../site/SafeImg";
import Icon from "../Icon";
import { fmtDate } from "@/lib/format";


export default function PostCard({ post, i = 0, big = false }) {
  return (
    <motion.article
      className={`post-card ${big ? "big" : ""}`}
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.08 }}
    >
      <Link href={`/blog/${post.slug}`} className="post-link" data-cursor="Read">
        <div className="post-img">
          <SafeImg src={post.cover_url} alt={post.title} />
          <span className="post-cat">{post.category}</span>
        </div>
        <div className="post-body">
          <div className="post-meta">
            <span><Icon name="Calendar" size={14} /> {fmtDate(post.published_at)}</span>
            <span><Icon name="Timer" size={14} /> {post.reading_time || 1} min read</span>
          </div>
          <h3>{post.title}</h3>
          <p>{post.excerpt}</p>
          <span className="post-more">Read article <Icon name="ArrowUpRight" size={16} /></span>
        </div>
      </Link>
    </motion.article>
  );
}
