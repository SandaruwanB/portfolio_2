import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Systems & Products",
  description:
    "Explore production backend systems, enterprise ERPs, mobile and desktop apps, games, and IoT platforms built by Sandaruwan Bandara.",
  alternates: {
    canonical: "https://sandaruwanbandara.dev/products",
  },
  openGraph: {
    title: "Systems & Products — Sandaruwan Bandara",
    description:
      "Production backend systems, enterprise ERPs, mobile apps, and full-stack platforms designed and built by Sandaruwan Bandara.",
    url: "https://sandaruwanbandara.dev/products",
    images: [{ url: "/images/og-cover.png", width: 1200, height: 630 }],
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
