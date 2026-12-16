"use client";

import React from "react";

export default function ProjectIdxBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      {/* Subtle, calm top surface light — clean editorial depth without neon glows */}
      <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-zinc-200/40 via-transparent to-transparent dark:from-white/[0.025] dark:via-transparent dark:to-transparent" />
    </div>
  );
}
