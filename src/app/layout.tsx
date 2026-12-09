import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Hind, Tiro_Devanagari_Hindi, Yatra_One } from "next/font/google";
import { AuthProvider } from "@/components/Auth";
import { Header } from "@/components/Header";
import { ToastProvider } from "@/components/Toast";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";
import Script from "next/script";

// Yatra One: lettering in the spirit of hand-painted Indian wedding cards (Latin + Devanagari)
const display = Yatra_One({ variable: "--sf-display", subsets: ["latin", "devanagari"], weight: "400", display: "swap" });
// Tiro Devanagari Hindi: for blessings, shlokas and the formal lines of the card
const serif = Tiro_Devanagari_Hindi({ variable: "--sf-serif", subsets: ["latin", "devanagari"], weight: "400", style: ["normal", "italic"], display: "swap" });
// Hind: a clear Indian sans for everything people read and tap
const body = Hind({ variable: "--sf-body", subsets: ["latin", "devanagari"], weight: ["400", "500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s · Shagun" },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_TITLE, description: SITE_DESCRIPTION, locale: "en_IN" },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
};

export const viewport: Viewport = { themeColor: "#fbf7f0", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${serif.variable} ${body.variable} antialiased`}>
      <body>
        <AuthProvider>
          <ToastProvider>
          <Suspense fallback={<div className="h-14" />}>
            <Header />
          </Suspense>
          {children}
          </ToastProvider>
        </AuthProvider>
        <Script src="https://ginti.anmolbisht.workers.dev/g.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
