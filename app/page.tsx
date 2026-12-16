import type { Metadata } from "next";
import React from "react";
import Hero from "./components/Hero";
import FeaturedSystems from "./components/FeaturedSystems";
import CorePillars from "./components/CorePillars";
import RecentNotes from "./components/RecentNotes";
import ExecutiveCTA from "./components/ExecutiveCTA";
import Footer from "./components/Footer";
import JsonLd from "./components/JsonLd";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://sandaruwanbandara.dev/",
  },
};

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 flex flex-col selection:bg-zinc-200 dark:selection:bg-zinc-800 selection:text-zinc-900 dark:selection:text-white transition-colors duration-200 relative">
      <JsonLd />
      <main className="flex-1 relative z-10">
        <Hero />
        <FeaturedSystems />
        <CorePillars />
        <RecentNotes />
        <ExecutiveCTA />
      </main>
      <Footer />
    </div>
  );
}
