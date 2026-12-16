"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "./Icons";
import ScrollReveal from "./ScrollReveal";

const areas = [
  {
    title: "Distributed Backends & APIs",
    description:
      "Designing event-driven services and fault-tolerant data pipelines in Java and Node.js that stay fast and predictable under burst traffic.",
    points: [
      "Microservices & transactional outbox patterns",
      "Kafka & RabbitMQ asynchronous stream processing",
      "Redis caching, rate limiting & PostgreSQL tuning",
    ],
    href: "/products",
    cta: "Explore systems",
  },
  {
    title: "Enterprise ERP & Odoo Systems",
    description:
      "Building modular Odoo architectures and decoupled operational backends that unify inventory, billing, and multi-branch workflows.",
    points: [
      "Custom Odoo modules with clean domain boundaries",
      "Zero-lock concurrent inventory & invoicing flows",
      "Legacy ERP modernization & phased migrations",
    ],
    href: "/stack",
    cta: "Tools & tech stack",
  },
  {
    title: "IoT, Automation & Advisory",
    description:
      "Bridging hardware telemetry with cloud software, analyzing real operational bottlenecks, and guiding teams from prototype to production.",
    points: [
      "MQTT edge brokers & sub-15ms ingestion workers",
      "End-to-end business workflow automation",
      "Hands-on technical direction & code reviews",
    ],
    href: "/focus",
    cta: "Engineering focus",
  },
];

export default function CorePillars() {
  return (
    <section className="py-12 sm:py-14 border-t border-zinc-200/80 dark:border-zinc-800/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-white tracking-tight">
                What I Work On
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                Hands-on architecture and full-stack engineering across three core areas.
              </p>
            </div>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white transition-colors shrink-0"
            >
              <span>Discuss a project</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-200/80 dark:divide-zinc-800/80 border-y border-zinc-200/80 dark:border-zinc-800/80">
          {areas.map((area, idx) => (
            <ScrollReveal
              key={area.title}
              delay={idx * 80}
              className={`py-6 md:py-7 flex flex-col justify-between ${
                idx === 0
                  ? "md:pr-8"
                  : idx === 1
                  ? "md:px-8"
                  : "md:pl-8"
              }`}
            >
              <div>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white mb-2.5 leading-snug">
                  {area.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                  {area.description}
                </p>
                <ul className="space-y-2 mb-6">
                  {area.points.map((point) => (
                    <li
                      key={point}
                      className="text-xs text-zinc-700 dark:text-zinc-300 flex items-start gap-2.5"
                    >
                      <span className="text-zinc-400 dark:text-zinc-600 select-none">—</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <Link
                  href={area.href}
                  className="group inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:text-zinc-500 dark:hover:text-zinc-400 transition-colors"
                >
                  <span>{area.cta}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
