"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GitHub, LinkedIn, Mail } from "./Icons";

const specialties = [
  "Distributed Systems",
  "Backend Systems",
  "Enterprise ERPs",
  "IoT & Telemetry",
  "Business Automation",
  "Full-Stack Platforms",
];

export default function Hero() {
  return (
    <section className="relative pt-20 pb-8 sm:pt-24 sm:pb-10 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Personal Identity First */}
          <div className="lg:col-span-7 z-20 space-y-4 text-left">
            <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
              Principal Software Engineer &amp; Software Architect
            </div>

            <div className="space-y-3.5">
              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-zinc-900 dark:text-white tracking-tight leading-[1.06]">
                Sandaruwan Bandara
              </h1>
              <p className="text-base sm:text-lg text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-xl font-normal">
                Hi, I&apos;m Sandaru. I build backend systems, ERPs, and full-stack applications. Most of my day-to-day work focuses on scalable system design, business automation, and IoT integrations.
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-lg">
                I like solving real performance problems, cleaning up messy legacy codebases, and shipping practical software that businesses can rely on.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/products"
                className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white transition-colors"
              >
                <span>Explore systems I&apos;ve built</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="px-5 py-2.5 rounded-lg text-xs font-medium text-zinc-800 dark:text-zinc-200 bg-transparent hover:bg-zinc-100 dark:hover:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 transition-colors"
              >
                Work with me
              </Link>
            </div>

            {/* Direct Personal Channels */}
            <div className="flex flex-wrap items-center gap-5 pt-3 text-xs text-zinc-500 dark:text-zinc-400">
              <a
                href="https://github.com/SandaruwanB"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <GitHub className="w-3.5 h-3.5" />
                <span>GitHub</span>
              </a>
              <a
                href="https://linkedin.com/in/sandaruwan-bandara"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <LinkedIn className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
              <a
                href="mailto:sandarusbandara110@gmail.com"
                className="inline-flex items-center gap-1.5 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>sandarusbandara110@gmail.com</span>
              </a>
            </div>
          </div>

          {/* Right: Clean, Uncluttered Personal Portrait */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end -mt-2 sm:-mt-4 lg:-mt-6">
            <div className="relative w-full max-w-[320px] sm:max-w-[380px] lg:max-w-[420px]">
              <div
                aria-hidden="true"
                className="absolute inset-8 rounded-full bg-zinc-300/35 dark:bg-zinc-700/15 blur-3xl pointer-events-none"
              />
              <div
                className="relative w-full aspect-square pointer-events-none"
                style={{
                  WebkitMaskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, black 82%, transparent 100%)",
                }}
              >
                <Image
                  src="/images/profile-transparent.png"
                  alt="Sandaruwan Bandara — Software Architect & Full-Stack Systems Engineer"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 500px"
                  className="object-contain object-bottom drop-shadow-[0_18px_40px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_24px_50px_rgba(0,0,0,0.65)]"
                  priority
                />
              </div>
            </div>
          </div>
        </div>

        {/* Clean, Single-Line Horizontally Scrollable Specialties Strip */}
        <div className="mt-6 pt-4 border-t border-zinc-200/80 dark:border-zinc-800/80">
          <div className="relative min-w-0">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 pr-6">
              {specialties.map((item) => (
                <span
                  key={item}
                  className="shrink-0 whitespace-nowrap px-3 py-1 rounded-md bg-white dark:bg-[#0d0e13] border border-zinc-200/90 dark:border-zinc-800/90 text-xs text-zinc-700 dark:text-zinc-300 font-medium"
                >
                  {item}
                </span>
              ))}
            </div>
            {/* Subtle right fade hint for horizontal scroll on smaller screens */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-zinc-50 dark:from-[#08090d] to-transparent lg:hidden"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
