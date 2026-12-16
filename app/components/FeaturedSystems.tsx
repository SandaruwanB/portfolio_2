"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "./Icons";
import ScrollReveal from "./ScrollReveal";
import { Product } from "../lib/types";
import { defaultProducts } from "../lib/defaultData";
import { subscribeToProducts } from "../lib/firestoreService";
import { normalizeImageUrl } from "../lib/imageUtils";
import ImageWithLoader from "./ImageWithLoader";

export default function FeaturedSystems() {
  const [featured, setFeatured] = useState<Product[]>(defaultProducts.slice(0, 3));

  useEffect(() => {
    const unsubscribe = subscribeToProducts((liveProducts) => {
      if (liveProducts.length > 0) {
        setFeatured(liveProducts.slice(0, 3));
      }
    });
    return () => unsubscribe();
  }, []);

  const getBannerImg = (item: Product) =>
    normalizeImageUrl(
      item.imageUrl || defaultProducts.find((d) => d.id === item.id)?.imageUrl,
      640
    );

  return (
    <section className="py-12 sm:py-14 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                Selected Systems
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Production systems and platforms I&apos;ve architected and shipped.
              </p>
            </div>
            <Link
              href="/products"
              className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0"
            >
              <span>View all systems</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 border-y border-zinc-200/80 dark:border-zinc-800/80">
          {featured.map((item, idx) => {
            const bannerImg = getBannerImg(item);
            const keyMetric = item.metrics?.[0];

            return (
              <ScrollReveal key={item.id} delay={idx * 60}>
                <Link
                  href={`/products/${item.id}`}
                  className="group py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 hover:bg-zinc-100/60 dark:hover:bg-zinc-900/40 -mx-3 px-3 rounded-xl transition-colors"
                >
                  {/* Compact Thumbnail */}
                  <div className="relative w-full sm:w-36 h-36 sm:h-24 shrink-0 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800">
                    {bannerImg ? (
                      <ImageWithLoader
                        src={bannerImg}
                        alt={item.title}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-zinc-500 px-2 text-center">
                        {item.platform || "System"}
                      </div>
                    )}
                  </div>

                  {/* Title, Summary & Stack */}
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      <span>{item.platform || item.category}</span>
                      {item.status && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.status}</span>
                        </>
                      )}
                      {item.pricingType && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.pricingType}</span>
                        </>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-white tracking-tight group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2 max-w-2xl">
                      {item.summary}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {item.stack?.slice(0, 5).map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border border-zinc-200/70 dark:border-zinc-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right: Key Impact Metric + Arrow */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 sm:gap-1 shrink-0 sm:min-w-[130px] pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800/60">
                    {keyMetric && (
                      <div className="sm:text-right">
                        <div className="text-xs sm:text-sm font-semibold font-mono text-zinc-900 dark:text-white">
                          {keyMetric.value}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                          {keyMetric.label}
                        </div>
                      </div>
                    )}
                    <ArrowUpRight className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
