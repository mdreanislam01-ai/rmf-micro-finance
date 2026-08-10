import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { LanguageProvider } from "@/lib/i18n";

const SITE_URL = "https://gardenia.com.bd";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Gardenia — Premium Ladies Collection at Wholesale Prices",
    template: "%s · Gardenia",
  },
  description:
    "Gardenia is a B2B wholesale platform for women's fashion, cosmetics, jewelry, bags and shoes in Bangladesh. Register as a wholesale partner for exclusive bulk discounts, tiered pricing and reliable nationwide delivery.",
  keywords: [
    "wholesale ladies fashion Bangladesh",
    "B2B cosmetics wholesale",
    "wholesale jewelry",
    "bulk bags and shoes",
    "Gardenia",
    "gardenia.com.bd",
    "পাইকারি মহিলা পোশাক",
  ],
  authors: [{ name: "Gardenia" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Gardenia",
    title: "Gardenia — Premium Ladies Collection at Wholesale Prices",
    description:
      "Register as a B2B partner for exclusive bulk discounts on apparel, cosmetics, jewelry, bags & shoes.",
    images: [{ url: "/gardenia/hero.jpg", width: 1200, height: 630, alt: "Gardenia Wholesale" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gardenia — Premium Ladies Wholesale",
    description: "B2B wholesale for women's fashion, cosmetics, jewelry, bags & shoes.",
    images: ["/gardenia/hero.jpg"],
  },
  icons: { icon: "/gardenia/logo.svg", apple: "/gardenia/logo.svg" },
  alternates: { canonical: SITE_URL },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fdf2f6",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className="scroll-smooth">
      <body className="min-h-screen bg-[#fffafb] font-sans text-ink-900 antialiased">
        <LanguageProvider>
          <CartProvider>{children}</CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
