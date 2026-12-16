"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import ProductDetailClient from "./products/[slug]/ProductDetailClient";
import ProductDocClient, { ProductDocType } from "./products/[slug]/[doc]/ProductDocClient";
import BlogDetailClient from "./blog/[slug]/BlogDetailClient";

type DynamicRoute =
  | { type: "product"; slug: string }
  | { type: "product-doc"; slug: string; docType: ProductDocType }
  | { type: "blog"; slug: string };

function matchDynamicRoute(path: string): DynamicRoute | null {
  const productDocMatch = path.match(/^\/products\/([^/]+)\/(privacy|terms|guide)\/?$/);
  if (productDocMatch?.[1] && productDocMatch?.[2]) {
    return {
      type: "product-doc",
      slug: productDocMatch[1],
      docType: productDocMatch[2] as ProductDocType,
    };
  }
  const productMatch = path.match(/^\/products\/([^/]+)\/?$/);
  if (productMatch?.[1]) return { type: "product", slug: productMatch[1] };
  const blogMatch = path.match(/^\/blog\/([^/]+)\/?$/);
  if (blogMatch?.[1]) return { type: "blog", slug: blogMatch[1] };
  return null;
}

export default function NotFound() {
  const [mounted, setMounted] = useState(false);
  const [dynamicRoute, setDynamicRoute] = useState<DynamicRoute | null>(() => {
    if (typeof window !== "undefined") {
      return matchDynamicRoute(window.location.pathname);
    }
    return null;
  });

  useEffect(() => {
    setMounted(true);
    setDynamicRoute(matchDynamicRoute(window.location.pathname));
  }, []);

  if (dynamicRoute?.type === "product-doc") {
    return <ProductDocClient slug={dynamicRoute.slug} docType={dynamicRoute.docType} />;
  }

  if (dynamicRoute?.type === "product") {
    return <ProductDetailClient slug={dynamicRoute.slug} />;
  }

  if (dynamicRoute?.type === "blog") {
    return <BlogDetailClient slug={dynamicRoute.slug} />;
  }

  // Before client mounts, display clean minimal loader to prevent 404 flash during route resolution
  if (!mounted) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-5 h-5 rounded-full border-2 border-zinc-300 dark:border-zinc-700 border-t-zinc-900 dark:border-t-zinc-100 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-md text-center space-y-4">
        <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          404
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Page not found
        </h1>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          Sorry, the page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-white dark:text-zinc-950 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
