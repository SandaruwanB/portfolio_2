"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Footer from "../../../components/Footer";
import MarkdownViewer from "../../../components/MarkdownViewer";
import { ArrowLeft, Copy, Check } from "../../../components/Icons";
import { Product } from "../../../lib/types";
import { defaultProducts } from "../../../lib/defaultData";
import { subscribeToProducts } from "../../../lib/firestoreService";

export type ProductDocType = "privacy" | "terms" | "guide";

export const DOC_META: Record<
  ProductDocType,
  {
    title: string;
    field: "privacyPolicy" | "termsAndConditions" | "userGuide";
    subtitle: string;
  }
> = {
  guide: {
    title: "User Guide",
    field: "userGuide",
    subtitle: "Setup instructions, usage guidelines, and documentation.",
  },
  privacy: {
    title: "Privacy Policy",
    field: "privacyPolicy",
    subtitle: "How data is collected, processed, and protected.",
  },
  terms: {
    title: "Terms & Conditions",
    field: "termsAndConditions",
    subtitle: "Terms of service, licensing, and usage conditions.",
  },
};

export default function ProductDocClient({
  slug,
  docType,
  initialProduct = null,
}: {
  slug: string;
  docType: ProductDocType;
  initialProduct?: Product | null;
}) {
  const [product, setProduct] = useState<Product | null>(() => {
    if (initialProduct) return initialProduct;
    return defaultProducts.find((p) => p.id === slug) || null;
  });
  const [isLoading, setIsLoading] = useState(!product);
  const [copiedUrl, setCopiedUrl] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToProducts(
      (liveProducts) => {
        const found = liveProducts.find((p) => p.id === slug);
        if (found) {
          setProduct(found);
        }
        setIsLoading(false);
      },
      () => {
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [slug]);

  const meta = DOC_META[docType];
  const markdownContent = product ? product[meta.field] : undefined;

  const availableDocs: ProductDocType[] = product
    ? (["guide", "privacy", "terms"] as ProductDocType[]).filter((t) =>
        Boolean(product[DOC_META[t].field]?.trim())
      )
    : [];

  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col">
        <main className="flex-1 pt-24 pb-16 sm:pt-32 max-w-4xl mx-auto px-4 sm:px-6 w-full">
          <div className="h-5 w-40 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-6" />
          <div className="h-9 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-4" />
          <div className="h-64 w-full bg-zinc-200 dark:bg-zinc-900 rounded-xl animate-pulse" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col">
        <main className="flex-1 pt-28 pb-20 max-w-4xl mx-auto px-4 sm:px-6 w-full flex flex-col items-center justify-center text-center">
          <div className="text-xs font-mono text-zinc-400 mb-2">404</div>
          <h1 className="text-2xl font-bold mb-3">System not found</h1>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-6">
            The requested system or document does not exist.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Systems</span>
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col">
      <main className="flex-1 pt-24 pb-16 sm:pt-32 sm:pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          {/* Back Breadcrumb */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <Link
              href={`/products/${slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back to {product.title}</span>
            </Link>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0d0e13] text-[11px] font-mono text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              {copiedUrl ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedUrl ? "URL Copied" : "Copy URL"}</span>
            </button>
          </div>

          {/* Document Header */}
          <header className="space-y-3 pb-6 mb-6 border-b border-zinc-200/80 dark:border-zinc-800/80">
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
              {product.title}
              {product.status ? ` · ${product.status}` : ""}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
              {meta.title}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              {meta.subtitle}
            </p>

            {/* Switcher between available docs for this product */}
            {availableDocs.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                {availableDocs.map((t) => {
                  const active = t === docType;
                  return (
                    <Link
                      key={t}
                      href={`/products/${slug}/${t}`}
                      className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                        active
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950 font-medium"
                          : "bg-white dark:bg-[#0d0e13] border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      {DOC_META[t].title}
                    </Link>
                  );
                })}
              </div>
            )}
          </header>

          {/* Document Body */}
          {markdownContent && markdownContent.trim() ? (
            <article className="p-6 sm:p-10 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90">
              <MarkdownViewer content={markdownContent} />
            </article>
          ) : (
            <div className="p-10 rounded-xl bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 text-center space-y-2">
              <div className="text-sm font-medium text-zinc-900 dark:text-white">
                {meta.title} not published yet
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                No {meta.title.toLowerCase()} document has been added for {product.title} yet.
              </p>
              <div className="pt-3">
                <Link
                  href={`/products/${slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Return to {product.title}</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
