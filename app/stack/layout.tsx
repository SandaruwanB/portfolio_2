import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Technical Stack",
  description:
    "Core languages, runtimes, messaging brokers, databases, ERP frameworks, and infrastructure tools used in production by Sandaruwan Bandara.",
  alternates: {
    canonical: "https://sandaruwanbandara.dev/stack",
  },
};

export default function StackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
