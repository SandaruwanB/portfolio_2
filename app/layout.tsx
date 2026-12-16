import type { Metadata } from "next";
import "./globals.css";
import ProjectIdxBackground from "./components/ProjectIdxBackground";
import ScrollProgressBar from "./components/ScrollProgressBar";
import NavigationProgressBar from "./components/NavigationProgressBar";
import Navbar from "./components/Navbar";
import AnalyticsTracker from "./components/AnalyticsTracker";

export const metadata: Metadata = {
  metadataBase: new URL("https://sandaruwanbandara.dev"),
  title: {
    default: "Sandaruwan Bandara (Sandaru) – Principal Software Engineer & Software Architect",
    template: "%s | Sandaruwan Bandara",
  },
  description:
    "Portfolio of Sandaruwan Bandara (Sandaru), a Principal Software Engineer and Software Architect building offline-first mobile apps (fineX), modular enterprise ERP platforms, and Odoo developer tools.",
  keywords: [
    "Sandaruwan Bandara",
    "Sandaru",
    "Principal Software Engineer",
    "Software Architect",
    "Full-Stack Software Engineer",
    "Enterprise ERP Systems",
    "Flutter Mobile Development",
    "Odoo ERP",
    "fineX",
    "Next.js",
  ],
  authors: [{ name: "Sandaruwan Bandara", url: "https://sandaruwanbandara.dev" }],
  creator: "Sandaruwan Bandara",
  publisher: "Sandaruwan Bandara",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Sandaruwan Bandara (Sandaru) – Principal Software Engineer & Software Architect",
    description:
      "Portfolio of Sandaruwan Bandara (Sandaru), a Principal Software Engineer and Software Architect building offline-first mobile apps (fineX), modular enterprise ERP platforms, and Odoo developer tools.",
    url: "https://sandaruwanbandara.dev",
    siteName: "Sandaruwan Bandara",
    locale: "en_US",
    type: "profile",
    firstName: "Sandaruwan",
    lastName: "Bandara",
    username: "Sandaru",
    images: [
      {
        url: "/images/og-cover.png",
        width: 1200,
        height: 630,
        alt: "Sandaruwan Bandara (Sandaru) – Principal Software Engineer & Software Architect",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sandaruwan Bandara (Sandaru) – Principal Software Engineer & Software Architect",
    description:
      "Portfolio of Sandaruwan Bandara (Sandaru), a Principal Software Engineer and Software Architect building offline-first mobile apps (fineX), modular enterprise ERP platforms, and Odoo developer tools.",
    images: ["/images/og-cover.png"],
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon-48x48.png?v=2", sizes: "48x48", type: "image/png" },
      { url: "/favicon-192x192.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon.ico?v=2", sizes: "any" },
    ],
    shortcut: [{ url: "/favicon-48x48.png?v=2", type: "image/png" }],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180" }],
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
      className="dark scroll-smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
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
