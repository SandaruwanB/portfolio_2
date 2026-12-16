"use client";

import React, { useState, useEffect } from "react";
import Footer from "../components/Footer";
import Link from "next/link";
import { ArrowRight } from "../components/Icons";
import ScrollReveal from "../components/ScrollReveal";
import { BlogPost } from "../lib/types";
import { defaultBlogs } from "../lib/defaultData";
import { subscribeToBlogs } from "../lib/firestoreService";
import ImageWithLoader from "../components/ImageWithLoader";

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>(defaultBlogs);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToBlogs(
      (liveBlogs) => {
        setPosts(liveBlogs.filter((b) => b.published !== false));
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col">
      <main className="flex-1 pt-20 pb-12 sm:pt-24 sm:pb-14">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
              Writing
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Practical notes on distributed backends, ERPs, and production systems.
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-36 rounded-xl bg-white/60 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-800 animate-pulse p-6"
                />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post, idx) => (
                <ScrollReveal key={post.id} delay={idx * 60}>
                  <article className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
                        <span className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium">
                          {post.category}
                        </span>
                        <span>· {post.readTime}</span>
                      </div>
                      <span className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500">
                        {post.date}
                      </span>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white mb-1.5 leading-snug">
                      <Link
                        href={`/blog/${post.id}`}
                        className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h2>
                    <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-4xl mb-4">
                      {post.excerpt}
                    </p>

                    {post.imageUrl && (
                      <Link
                        href={`/blog/${post.id}`}
                        className="block relative w-full overflow-hidden rounded-lg mb-4 border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-950 group"
                      >
                        <ImageWithLoader
                          src={post.imageUrl}
                          alt={post.title}
                          containerClassName="w-full"
                          className="w-full max-h-[260px] object-cover group-hover:scale-[1.02] transition-transform duration-500 ease-out"
                        />
                      </Link>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags?.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 rounded"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      <Link
                        href={`/blog/${post.id}`}
                        className="text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors inline-flex items-center gap-1"
                      >
                        <span>Read article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
