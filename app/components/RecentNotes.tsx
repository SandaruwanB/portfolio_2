"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "./Icons";
import ScrollReveal from "./ScrollReveal";
import { BlogPost } from "../lib/types";
import { defaultBlogs } from "../lib/defaultData";
import { subscribeToBlogs } from "../lib/firestoreService";

export default function RecentNotes() {
  const [posts, setPosts] = useState<BlogPost[]>(defaultBlogs.slice(0, 3));

  useEffect(() => {
    const unsubscribe = subscribeToBlogs((liveBlogs) => {
      const published = liveBlogs.filter((b) => b.published !== false);
      if (published.length > 0) {
        setPosts(published.slice(0, 3));
      }
    });
    return () => unsubscribe();
  }, []);

  if (posts.length === 0) return null;

  return (
    <section className="py-12 sm:py-14 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                Recent Engineering Notes
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Write-ups on distributed architecture, ERP engineering, and lessons from production systems.
              </p>
            </div>
            <Link
              href="/blog"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0"
            >
              <span>All notes</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 border-y border-zinc-200/80 dark:border-zinc-800/80">
          {posts.map((post, idx) => (
            <ScrollReveal key={post.id} delay={idx * 60}>
              <Link
                href={`/blog/${post.id}`}
                className="group py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-100/60 dark:hover:bg-zinc-900/40 -mx-3 px-3 rounded-lg transition-colors"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                    <span>{post.category}</span>
                    {post.readTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </>
                    )}
                    {post.date && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{post.date}</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">
                      {post.excerpt}
                    </p>
                  )}
                </div>

                <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors shrink-0">
                  <span>Read</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
