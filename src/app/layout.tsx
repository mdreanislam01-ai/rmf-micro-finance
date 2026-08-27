import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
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

const LANG_BOOT = `(function(){try{var k="rmf_lang";var l=localStorage.getItem(k);if(l!=="en"&&l!=="bn")return;var c="",p=document.cookie.split(";");for(var i=0;i<p.length;i++){var s=p[i].trim();if(s.indexOf(k+"=")==0){c=decodeURIComponent(s.slice(k.length+1));break;}}if(c!==l){if(sessionStorage.getItem("rmf_lang_boot")===l)return;sessionStorage.setItem("rmf_lang_boot",l);document.cookie=k+"="+l+"; path=/; max-age=31536000; SameSite=Lax";location.replace(location.href);}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const raw = cookies().get("rmf_lang")?.value;
  const initialLang = raw === "en" || raw === "bn" ? raw : "bn";

  return (
    <html lang={initialLang === "en" ? "en" : "bn"} data-lang={initialLang}>
      <body>
        <Script id="rmf-lang-boot" strategy="beforeInteractive">
          {LANG_BOOT}
        </Script>
        <I18nProvider initialLang={initialLang}>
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
