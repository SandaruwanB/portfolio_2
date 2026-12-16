"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const routeOrder: Record<string, number> = {
  "/": 0,
  "/products": 1,
  "/blog": 2,
  "/contact": 3,
};

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [transitionClass, setTransitionClass] = useState<string>("animate-page-fade");

  useEffect(() => {
    try {
      const prevPath = sessionStorage.getItem("prev_route_path");
      if (prevPath && prevPath !== pathname) {
        const prevIndex = routeOrder[prevPath] ?? 0;
        const currIndex = routeOrder[pathname] ?? 0;
        if (currIndex > prevIndex) {
          setTransitionClass("animate-slide-from-right");
        } else if (currIndex < prevIndex) {
          setTransitionClass("animate-slide-from-left");
        }
      }
      sessionStorage.setItem("prev_route_path", pathname);
    } catch {
      // ignore storage errors
    }
  }, [pathname]);

  return (
    <div className={`${transitionClass} w-full overflow-x-hidden min-h-screen`}>
      {children}
    </div>
  );
}
