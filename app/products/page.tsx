"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Footer from "../components/Footer";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  GitHub,
} from "../components/Icons";
import ScrollReveal from "../components/ScrollReveal";
import { Product, SYSTEM_PLATFORMS } from "../lib/types";
import { defaultProducts } from "../lib/defaultData";
import { subscribeToProducts } from "../lib/firestoreService";
import { normalizeImageUrl } from "../lib/imageUtils";
import ImageWithLoader from "../components/ImageWithLoader";

const ITEMS_PER_PAGE = 8;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<"order" | "newest" | "az">("order");
  const [currentPage, setCurrentPage] = useState(1);

  const catalogTopRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut Cmd+K / Ctrl+K to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToProducts(
      (liveProducts) => {
        setProducts(liveProducts);
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Merge fallback fields for seeded items that might lack newer metadata
  const enrichedProducts = useMemo(() => {
    return products.map((p) => {
      const def = defaultProducts.find((d) => d.id === p.id);
      return {
        ...p,
        imageUrl: normalizeImageUrl(p.imageUrl || def?.imageUrl, 640),
        platform: p.platform || def?.platform || "Backend & Systems",
        pricingType: p.pricingType || def?.pricingType,
        priceLabel: p.priceLabel || def?.priceLabel,
        status: p.status || def?.status,
      };
    });
  }, [products]);

  // Show only categories that currently have products, preserving standard ordering
  const availablePlatforms = useMemo(() => {
    const counts = new Map<string, number>();
    enrichedProducts.forEach((p) => {
      const plat = p.platform || "Backend & Systems";
      counts.set(plat, (counts.get(plat) || 0) + 1);
    });

    const ordered = Array.from(new Set<string>([...SYSTEM_PLATFORMS, ...counts.keys()])).filter(
      (id) => (counts.get(id) || 0) > 0
    );

    return [
      { id: "All", label: "All", count: enrichedProducts.length },
      ...ordered.map((id) => ({
        id,
        label: id === "Web App" ? "Web Apps"
          : id === "Android App" ? "Android Apps"
          : id === "iOS App" ? "iOS Apps"
          : id === "Desktop App" ? "Desktop Apps"
          : id === "Mobile App" ? "Mobile Apps"
          : id,
        count: counts.get(id) || 0,
      })),
    ];
  }, [enrichedProducts]);

  // Filtered and Sorted Products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = enrichedProducts.filter((p) => {
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.stack?.some((s) => s.toLowerCase().includes(q));

      const matchesPlatform =
        selectedPlatform === "All" ||
        p.platform?.toLowerCase() === selectedPlatform.toLowerCase();

      const matchesTag =
        !selectedTag ||
        p.stack?.some((s) => s.toLowerCase() === selectedTag.toLowerCase());

      return matchesSearch && matchesPlatform && matchesTag;
    });

    if (sortBy === "newest") {
      return [...filtered].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }
    if (sortBy === "az") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return filtered;
  }, [enrichedProducts, searchQuery, selectedPlatform, selectedTag, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedPlatform, selectedTag, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const hasActiveFilters =
    selectedPlatform !== "All" || selectedTag !== null || searchQuery.trim() !== "";

  const resetAllFilters = () => {
    setSearchQuery("");
    setSelectedPlatform("All");
    setSelectedTag(null);
    setSortBy("order");
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    catalogTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col">
      <main className="flex-1 pt-24 pb-16 sm:pt-32 sm:pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6" ref={catalogTopRef}>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
                Systems
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">
                Backend platforms, ERPs, and full-stack applications I&apos;ve designed and shipped.
              </p>
            </div>
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
              {filteredProducts.length} of {enrichedProducts.length} systems
            </div>
          </div>

          {/* Single Clean Toolbar: Platform Tabs + Search + Sort */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-5 mb-2 border-b border-zinc-200/80 dark:border-zinc-800/80">
            {/* Platform Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
              {availablePlatforms.map((plat) => {
                const active = selectedPlatform === plat.id;
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => setSelectedPlatform(plat.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      active
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200/60 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <span>{plat.label}</span>
                    {plat.count > 0 && (
                      <span
                        className={`text-[10px] font-mono ${
                          active ? "opacity-75" : "text-zinc-400 dark:text-zinc-500"
                        }`}
                      >
                        {plat.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search systems or stack..."
                  className="w-full pl-8 pr-8 py-1.5 rounded-lg bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600 transition-colors"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-400 dark:text-zinc-600 select-none">
                    ⌘K
                  </kbd>
                )}
              </div>

              <select
                aria-label="Sort systems"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "order" | "newest" | "az")}
                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
              >
                <option value="order">Featured</option>
                <option value="newest">Newest</option>
                <option value="az">A–Z</option>
              </select>
            </div>
          </div>

          {/* Active Tag / Filter Indicator */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2 py-3 text-xs">
              {selectedTag && (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-950 font-mono text-[11px]"
                >
                  <span>{selectedTag}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white underline underline-offset-2"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Systems List */}
          {isLoading ? (
            <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="py-5 flex flex-col sm:flex-row gap-5 animate-pulse">
                  <div className="w-full sm:w-44 h-36 sm:h-28 rounded-lg bg-zinc-200/70 dark:bg-zinc-900 shrink-0" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-3 w-32 rounded bg-zinc-200/70 dark:bg-zinc-900" />
                    <div className="h-5 w-2/3 rounded bg-zinc-200/70 dark:bg-zinc-900" />
                    <div className="h-3.5 w-full rounded bg-zinc-200/70 dark:bg-zinc-900" />
                  </div>
                </div>
              ))}
            </div>
          ) : paginatedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-3 border-b border-zinc-200/80 dark:border-zinc-800/80">
              <p className="text-sm font-medium text-zinc-900 dark:text-white">
                No matching systems found
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Try clearing your search or selecting a different platform.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 hover:opacity-90 transition-opacity"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200/80 dark:divide-zinc-800/80 border-b border-zinc-200/80 dark:border-zinc-800/80">
              {paginatedProducts.map((product, idx) => (
                <ScrollReveal key={product.id} delay={idx * 40}>
                  <article
                    id={product.id}
                    className="group py-5 sm:py-6 flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-6 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/35 -mx-3 px-3 rounded-xl transition-colors scroll-mt-24"
                  >
                    {/* Compact Preview Thumbnail */}
                    <Link
                      href={`/products/${product.id}`}
                      className="relative w-full sm:w-44 h-40 sm:h-28 shrink-0 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 block"
                    >
                      {product.imageUrl ? (
                        <ImageWithLoader
                          src={product.imageUrl}
                          alt={product.title}
                          containerClassName="w-full h-full"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[11px] font-mono text-zinc-500 px-3 text-center">
                          {product.platform}
                        </div>
                      )}
                    </Link>

                    {/* Main Details */}
                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                        <span>{product.platform}</span>
                        {product.status && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{product.status}</span>
                          </>
                        )}
                        {product.pricingType && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{product.pricingType}</span>
                          </>
                        )}
                      </div>

                      <h2 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-white tracking-tight leading-snug">
                        <Link
                          href={`/products/${product.id}`}
                          className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                        >
                          {product.title}
                        </Link>
                      </h2>

                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2 max-w-2xl">
                        {product.summary}
                      </p>

                      {product.stack && product.stack.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {product.stack.slice(0, 6).map((tech) => {
                            const active = selectedTag === tech;
                            return (
                              <button
                                key={tech}
                                type="button"
                                onClick={() => setSelectedTag(active ? null : tech)}
                                title={`Filter by ${tech}`}
                                className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors ${
                                  active
                                    ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100 font-medium"
                                    : "bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 border-zinc-200/70 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600"
                                }`}
                              >
                                {tech}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Right Column: Key Metrics + Clean Links */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-between gap-3 shrink-0 sm:min-w-[155px] sm:self-stretch pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 dark:border-zinc-800/60">
                      {product.metrics && product.metrics.length > 0 ? (
                        <div className="flex sm:flex-col items-center sm:items-end gap-4 sm:gap-1.5">
                          {product.metrics.slice(0, 2).map((m) => (
                            <div key={m.label} className="sm:text-right">
                              <div className="text-xs sm:text-sm font-semibold font-mono text-zinc-900 dark:text-white leading-tight">
                                {m.value}
                              </div>
                              <div className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                                {m.label}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div />
                      )}

                      <div className="flex items-center gap-3 text-xs">
                        {product.repoUrl && (
                          <a
                            href={product.repoUrl}
                            target={product.repoUrl.startsWith("/") ? undefined : "_blank"}
                            rel={product.repoUrl.startsWith("/") ? undefined : "noopener noreferrer"}
                            aria-label={`Source code for ${product.title}`}
                            title="Source code"
                            className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                          >
                            <GitHub className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {product.demoUrl && (
                          <a
                            href={product.demoUrl}
                            target={product.demoUrl.startsWith("/") ? undefined : "_blank"}
                            rel={product.demoUrl.startsWith("/") ? undefined : "noopener noreferrer"}
                            aria-label={`Live demo for ${product.title}`}
                            title="Live demo"
                            className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        <Link
                          href={`/products/${product.id}`}
                          className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2 font-mono text-xs">
              <button
                type="button"
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e13] text-zinc-700 dark:text-zinc-300 disabled:opacity-40 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => handlePageChange(pageNum)}
                  className={`w-8 h-8 rounded-lg border font-medium transition-colors ${
                    currentPage === pageNum
                      ? "bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-950 dark:border-zinc-100"
                      : "bg-white dark:bg-[#0d0e13] text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600"
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e13] text-zinc-700 dark:text-zinc-300 disabled:opacity-40 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Subtle Bottom Link */}
          <div className="mt-12 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Looking for a specific system or technical walkthrough?</span>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1 font-medium text-zinc-900 dark:text-white hover:opacity-75 transition-opacity"
            >
              <span>Get in touch</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
