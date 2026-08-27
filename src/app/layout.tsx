import type { Metadata, Viewport } from "next";
import "./globals.css";
import ErrorCatcher from "@/components/ErrorCatcher";
import LastErrNote from "@/components/LastErrNote";
import { ThemeInit } from "@/components/theme";
import AppLock from "@/components/AppLock";
import SessionRestore from "@/components/SessionRestore";
import I18nProvider from "@/components/I18nProvider";

export const metadata: Metadata = {
  title: "RMF Micro Finance",
  description: "RMF Micro Finance — Loan & Savings Management System",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/logo.png", apple: "/logo.png" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "RMF Micro Finance" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#065f46",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>
        <I18nProvider>
          <ThemeInit />
          <SessionRestore />
          <AppLock />
          <ErrorCatcher />
          <LastErrNote />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
