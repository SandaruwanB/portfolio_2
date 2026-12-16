"use client";

import React from "react";
import Link from "next/link";
import { Coffee, GitHub, LinkedIn, Mail } from "./Icons";

const footerLinks = [
  { name: "Overview", href: "/" },
  { name: "Systems", href: "/products" },
  { name: "Tech Stack", href: "/stack" },
  { name: "Focus", href: "/focus" },
  { name: "Writing", href: "/blog" },
  { name: "Contact", href: "/contact" },
];

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50 dark:bg-[#08090d]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-zinc-200/80 dark:border-zinc-800/80">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-3">
            <Link
              href="/"
              className="text-sm font-semibold text-zinc-900 dark:text-white tracking-tight"
            >
              Sandaruwan Bandara
            </Link>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm">
              Software Architect &amp; Full-Stack Systems Engineer building distributed backends, modular Odoo ERPs, and real-time IoT platforms.
            </p>
            <div className="flex items-center gap-3 pt-1 text-zinc-500 dark:text-zinc-400">
              <a
                href="https://github.com/SandaruwanB"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <GitHub className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com/in/sandaruwan-bandara"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <LinkedIn className="w-4 h-4" />
              </a>
              <a
                href="mailto:sandarusbandara110@gmail.com"
                aria-label="Send email"
                className="hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-medium text-zinc-900 dark:text-zinc-200">
              Pages
            </div>
            <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-y-2 gap-x-4">
              {footerLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Support Column */}
          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-4">
            <p className="text-xs text-zinc-500 dark:text-zinc-400 md:text-right">
              Find my architecture notes or open-source work useful?
            </p>
            <a
              href="https://buymeacoffee.com/sandarusba5"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFDD00] hover:bg-[#f5d300] text-zinc-950 font-sans text-xs font-bold transition-colors border border-amber-300/80"
              title="Support my engineering work on Buy Me a Coffee"
            >
              <Coffee className="w-4 h-4 text-zinc-950" />
              <span className="tracking-tight">Buy me a coffee</span>
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500 dark:text-zinc-500">
          <div suppressHydrationWarning>
            © {new Date().getFullYear()} Sandaruwan Bandara.
          </div>
          <a
            href="mailto:sandarusbandara110@gmail.com"
            className="hover:text-zinc-900 dark:hover:text-zinc-300 transition-colors"
          >
            sandarusbandara110@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
