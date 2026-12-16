import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Sandaruwan Bandara for software engineering, system architecture, ERP modernization, or technical advisory.",
  alternates: {
    canonical: "https://sandaruwanbandara.dev/contact",
  },
  openGraph: {
    title: "Contact — Sandaruwan Bandara",
    description:
      "Get in touch with Sandaruwan Bandara for system architecture, custom software, or technical advisory.",
    url: "https://sandaruwanbandara.dev/contact",
    images: [{ url: "/images/og-cover.png", width: 1200, height: 630 }],
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
