import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ProjectIdxBackground from "./components/ProjectIdxBackground";
import ScrollProgressBar from "./components/ScrollProgressBar";
import NavigationProgressBar from "./components/NavigationProgressBar";
import Navbar from "./components/Navbar";
import AnalyticsTracker from "./components/AnalyticsTracker";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://sandaruwanbandara.dev"),
  alternates: {
    canonical: "/",
  },
  title: "Sandaruwan Bandara — Software Architect & Principal Systems Engineer",
  description: "Architecting high-throughput, fault-tolerant distributed systems, enterprise platforms, and cloud performance.",
  keywords: [
    "Software Architect",
    "Principal Software Engineer",
    "Distributed Systems",
    "Java",
    "Node.js",
    "Microservices",
    "Enterprise Architecture",
    "Odoo ERP",
    "IoT Solutions",
    "Business Process Automation",
    "High Throughput Backend"
  ],
  authors: [{ name: "Sandaruwan Bandara" }],
  openGraph: {
    title: "Sandaruwan Bandara — Software Architect & Principal Systems Engineer",
    description: "Architecting high-throughput, fault-tolerant distributed systems, enterprise platforms, and cloud performance.",
    type: "website",
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark scroll-smooth ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'light' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: light)').matches)) {
                  document.documentElement.classList.remove('dark');
                  document.documentElement.style.colorScheme = 'light';
                } else {
                  document.documentElement.classList.add('dark');
                  document.documentElement.style.colorScheme = 'dark';
                }
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="bg-zinc-50 text-zinc-900 dark:bg-[#08090d] dark:text-zinc-100 min-h-screen antialiased transition-colors duration-200 relative"
      >
        <AnalyticsTracker />
        <NavigationProgressBar />
        <ScrollProgressBar />
        <ProjectIdxBackground />
        <Navbar />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  );
}
