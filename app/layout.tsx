import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import AnalyticsGate from "@/components/AnalyticsGate";
import AdSenseGate from "@/components/AdSenseGate";
import SwRegister from "@/components/SwRegister";
import PushPrompt from "@/components/PushPrompt";
import { config } from "@/lib/config";
import { getRssFeed } from "@/lib/rss-feed";
import { generateOrganizationSchema, serializeJsonLd } from "@/lib/seo";
import { capTitle } from "@/lib/text";

const inter = localFont({
  src: [
    {
      path: "./fonts/inter-latin-wght-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/inter-latin-wght-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/inter-latin-wght-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: [
    {
      path: "./fonts/space-grotesk-latin-wght-normal.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/space-grotesk-latin-wght-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-space-grotesk",
  display: "swap",
});

const siteDescription =
  "Trend Pulse — Curated news from publisher RSS and Atom feeds across technology, business, finance, science, health, entertainment, and lifestyle.";

export const metadata: Metadata = {
  title: capTitle(`${config.site.name} | Real-Time News & Trend Analysis`),
  description: siteDescription,
  keywords: ["news", "trends", "trend analysis", "real-time news", "tech trends", "business news", "market trends"],
  authors: [{ name: config.site.name }],
  metadataBase: new URL("https://www.trendpulse.life"),
  openGraph: {
    type: "website",
    url: config.site.url,
    title: `${config.site.name} | Real-Time News & Trend Analysis`,
    description: siteDescription,
    images: [
      {
        url: "/brand/og-image.png",
        width: 1200,
        height: 630,
        alt: "Trend Pulse — Real-Time News & Trend Analysis",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: config.site.name,
    description: siteDescription,
    images: ["/brand/og-image.png"],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} scroll-smooth`}>
      <head>
        {/* PWA and mobile meta tags */}
        <meta name="application-name" content="Trend Pulse" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Trend Pulse" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="msapplication-TileColor" content="#0B0F14" />
        <meta name="msapplication-config" content="/browserconfig.xml" />
        <meta name="theme-color" content="#0B0F14" />

        {/* AdSense Verification - Add your Publisher ID after ca-pub- */}
        <meta name="google-adsense-account" content="ca-pub-9658578792001646" />

        <link rel="manifest" href="/site.webmanifest" />
        <link rel="alternate" type="application/rss+xml" title={`${config.site.name} RSS`} href={`${config.site.url}/feed.xml`} />
        {/* Structured Data for SEO */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(generateOrganizationSchema()),
          }}
        />
      </head>
      <body className="font-sans antialiased bg-[#0B0F14] text-[#F4F6F8]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar updatedAt={getRssFeed().updatedAt} />
        <main id="main-content" className="min-h-screen" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <CookieConsentBanner />
        <AnalyticsGate />
        <AdSenseGate />
        <SwRegister />
        <PushPrompt />
      </body>
    </html>
  );
}
