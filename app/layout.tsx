import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Roboto, Babylonica, Birthstone_Bounce } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-roboto",
  display: "swap",
});

const babylonica = Babylonica({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
  display: "swap",
});

const birthstoneBounce = Birthstone_Bounce({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-kin",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Travel Kin — Solo Travel, Better Together",
  description:
    "The modern platform for solo travellers. Explore Southeast Asia with free destination guides and solo planning tools, or verify your ID to unlock crew trips, ID-verified hosts, and 1:1 chat.",
  keywords: [
    "solo travel",
    "travel companion",
    "Southeast Asia",
    "solo traveller",
    "El Nido",
    "Boracay",
    "Siargao",
    "safe travel",
    "travel community",
  ],
};

import { AuthProvider } from "@/components/providers/AuthProvider";
import { CookieConsentProvider } from "@/components/providers/CookieConsentProvider";
import AnalyticsProvider from "@/components/providers/AnalyticsProvider";
import { CookieBanner } from "@/components/CookieBanner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#0B6E75" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Travel Kin" />
      </head>
      <body
        className={`${plusJakartaSans.variable} ${roboto.variable} ${babylonica.variable} ${birthstoneBounce.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <CookieConsentProvider>
            <AnalyticsProvider>
              {children}
            </AnalyticsProvider>
            <CookieBanner />
          </CookieConsentProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
