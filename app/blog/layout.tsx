import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering Notes & Writing",
  description:
    "Practical engineering articles on distributed systems, ERP modernization, high-concurrency backends, and IoT telemetry by Sandaruwan Bandara.",
  alternates: {
    canonical: "https://sandaruwanbandara.dev/blog",
  },
  openGraph: {
    title: "Engineering Notes & Writing — Sandaruwan Bandara",
    description:
      "Practical engineering notes on distributed architecture, ERP backends, and production systems.",
    url: "https://sandaruwanbandara.dev/blog",
    images: [{ url: "/images/og-cover.png", width: 1200, height: 630 }],
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
