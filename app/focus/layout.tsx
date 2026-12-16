import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Focus Areas & Advisory",
  description:
    "Core engineering focus areas: distributed backend systems, modular enterprise ERPs, database performance, and IoT automation.",
  alternates: {
    canonical: "https://sandaruwanbandara.dev/focus",
  },
};

export default function FocusLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
