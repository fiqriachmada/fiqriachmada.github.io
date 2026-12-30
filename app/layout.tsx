import type React from "react";
import type { Metadata } from "next";
import { ThemeProvider } from "../components/providers/theme-provider";

import ChatWidget from "../components/chat/chatWidget";
import FloatingNav from "../components/navigation/floatingNav";
import AnalyticsTracker from "../components/analytics/analyticsTracker";
import QueryProvider from "../components/providers/query-provider";
import "./globals.css";
import { Plus_Jakarta_Sans } from "next/font/google";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

const SITE_URL = "https://fiqriachmada.github.io";
const TITLE = "Achmada Fiqri A Rasyad (fiqriachmada)";
const DESCRIPTION =
  "Personal website and portfolio of Achmada Fiqri A Rasyad (Achmada Fiqri, Achmada Fiqri A, Achmada, fiqriachmada) — software engineer, projects, work, and writing.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "Achmada Fiqri A Rasyad",
    "Achmada Fiqri",
    "Achmada Fiqri A",
    "Achmada",
    "fiqriachmada",
    "Software Engineer",
    "Portfolio",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: "Achmada Fiqri A Rasyad",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Achmada Fiqri A Rasyad",
  alternateName: ["Achmada Fiqri", "Achmada Fiqri A", "Achmada", "fiqriachmada"],
  url: SITE_URL,
  sameAs: ["https://github.com/fiqriachmada"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="E9my8MvFE40cVa4KkhP3LP9b6XHVcsAc7oFbi5S3EPs"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className={`${jakarta.className}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem={true}
          themes={[
            "light",
            "dark",
            "system",
            "neo-light",
            "neo-dark",
            "neo-system",
          ]}
        >
          <QueryProvider>
            <AnalyticsTracker />
            <FloatingNav />
            <main className="mx-6 lg:mx-28 my-10 lg:my-14 min-h-[calc(100vh-5rem)]">
              {children}
            </main>
            <ChatWidget />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
