"use client";

import React, { useState, useEffect, useRef } from "react";
import { normalizeImageUrl, handleImageFallback } from "../lib/imageUtils";

interface ImageWithLoaderProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  containerClassName?: string;
  fallbackText?: string;
}

export default function ImageWithLoader({
  src,
  alt = "System Preview",
  className = "",
  containerClassName = "",
  fallbackText,
  onError,
  onLoad,
  ...rest
}: ImageWithLoaderProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const normalizedSrc = normalizeImageUrl(src);

  // Reset state when src changes, and handle already-cached images immediately
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoading(false);
      setHasError(false);
    } else {
      setIsLoading(true);
      setHasError(false);
    }
  }, [normalizedSrc]);

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {/* MINIMAL SKELETON PLACEHOLDER */}
      {isLoading && !hasError && (
        <div className="absolute inset-0 z-10 bg-zinc-200/50 dark:bg-zinc-800/50 animate-pulse" />
      )}

      {/* ERROR FALLBACK */}
      {hasError ? (
        <div className="w-full h-full min-h-[140px] flex items-center justify-center p-4 bg-zinc-100 dark:bg-zinc-900 text-center border border-zinc-200 dark:border-zinc-800">
          <span className="text-[11px] font-mono text-zinc-400 line-clamp-1">
            {fallbackText || alt}
          </span>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={imgRef}
          src={normalizedSrc}
          alt={alt}
          loading={rest.loading || "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            setIsLoading(false);
            onLoad?.(e);
          }}
          onError={(e) => {
            const appliedFallback = handleImageFallback(e);
            onError?.(e);
            if (!appliedFallback) {
              setIsLoading(false);
              setHasError(true);
            }
          }}
          className={`transition-opacity duration-300 ease-out ${
            isLoading ? "opacity-0" : "opacity-100"
          } ${className}`}
          {...rest}
        />
      )}
    </div>
  );
}
