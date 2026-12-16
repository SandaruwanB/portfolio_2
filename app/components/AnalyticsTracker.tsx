"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { recordPageView } from "../lib/firestoreService";

export default function AnalyticsTracker() {
  const pathname = usePathname();
  const lastRecordedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    // Never count admin panel visits or automated webdriver bots
    if (pathname === "/admin" || pathname.startsWith("/admin/")) return;
    if (typeof navigator !== "undefined" && navigator.webdriver) return;

    // Avoid double-counting React StrictMode mount for the same path
    if (lastRecordedRef.current === pathname) return;
    lastRecordedRef.current = pathname;

    const now = new Date();
    const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
    const storageKey = `sb_visited_${dateKey}`;

    let isUniqueToday = false;
    try {
      if (!localStorage.getItem(storageKey)) {
        localStorage.setItem(storageKey, "1");
        isUniqueToday = true;
      }
    } catch {
      // Ignore storage errors (private browsing)
    }

    recordPageView(pathname, isUniqueToday);
  }, [pathname]);

  return null;
}
