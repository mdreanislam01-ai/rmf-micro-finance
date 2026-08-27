"use client";
import { t } from "@/lib/i18n";
import { useEffect } from "react";

/**
 * GLOBAL error boundary — rendered when an error happens in the root layout
 * or an uncaught server-side render error occurs. This is exactly what
 * replaces the default Next.js "Application error: a server-side exception
 * has occurred (Digest: …)" screen with a friendly, recoverable UI.
 *
 * Must define its own <html>/<body> (it replaces the root layout).
 * Uses inline styles because globals.css/Tailwind may not be loaded here.
 */
export default function GlobalError({
  error,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    try {
      localStorage.setItem(
        "rmf_last_err",
        JSON.stringify({
          path: window.location.pathname,
          digest: error?.digest || "",
          ua: navigator.userAgent,
          ts: Date.now(),
        })
      );
    } catch {
      /* ignore */
    }
    const TS = "rmf_err_ts";
    const last = Number(sessionStorage.getItem(TS) || "0");
    const now = Date.now();
    const path = typeof window !== "undefined" ? window.location.pathname : "/";
    if (now - last < 6000) {
      if (path !== "/") {
        window.location.replace("/");
        return;
      }
      return;
    }
    sessionStorage.setItem(TS, String(now));
    const t = setTimeout(() => {
      try {
        const u = new URL(window.location.href);
        u.searchParams.set("nc", String(now));
        window.location.replace(u.toString());
      } catch {
        window.location.reload();
      }
    }, 1300);
    return () => clearTimeout(t);
  }, []);

  const reload = () => {
    try {
      window.location.reload();
    } catch {
      window.location.href = "/";
    }
  };

  return (
    <html lang="bn">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>RMF Micro Finance</title>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "#f1f5f9",
          color: "#0f172a",
          fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', system-ui, sans-serif",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            maxWidth: 440,
            width: "100%",
            background: "#fff",
            borderRadius: 18,
            padding: 28,
            boxShadow: "0 12px 40px rgba(15,23,42,.12)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 46, lineHeight: 1 }}>⚠️</div>
          <h1 style={{ fontSize: 20, margin: "10px 0 6px", fontWeight: 800 }}>
            {t("ওহ! সাময়িক সমস্যা হয়েছে")}
          </h1>
          <p style={{ color: "#475569", fontSize: 14, lineHeight: 1.7, margin: "0 0 20px" }}>
            {t("সার্ভার থেকে পেজ আনতে গিয়ে একটু সমস্যা হয়েছে — এটা সাধারণত নেটওয়ার্ক বা সার্ভারের মুহূর্তের ঝামেলা, কিছুক্ষণের মধ্যে ঠিক হয়ে যায়। আমরা স্বয়ংক্রিয়ভাবে আবার চেষ্টা করছি।")}
          </p>
          <button
            onClick={reload}
            style={{
              background: "#065f46",
              color: "#fff",
              border: 0,
              borderRadius: 12,
              padding: "13px 24px",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "0 6px 16px rgba(6,95,70,.3)",
            }}
          >
            {t("🔄 আবার চেষ্টা করুন")}
          </button>
          <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", fontSize: 12 }}>
            <a href="/" style={{ background: "#f1f5f9", borderRadius: 8, padding: "6px 12px", fontWeight: 600, color: "#334155", textDecoration: "none" }}>{t("🏠 হোম")}</a>
            <a href="/admin/login" style={{ background: "#f1f5f9", borderRadius: 8, padding: "6px 12px", fontWeight: 600, color: "#334155", textDecoration: "none" }}>{t("🔐 এডমিন লগইন")}</a>
            <a href="/customer/login" style={{ background: "#f1f5f9", borderRadius: 8, padding: "6px 12px", fontWeight: 600, color: "#334155", textDecoration: "none" }}>{t("👤 কাস্টমার লগইন")}</a>
          </div>
          <details
            style={{
              marginTop: 18,
              textAlign: "left",
              color: "#94a3b8",
              fontSize: 11,
            }}
          >
            <summary style={{ cursor: "pointer" }}>{t("বিস্তারিত (ডিবাগ)")}</summary>
            <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", marginTop: 6 }}>
              {error?.digest ? `Digest: ${error.digest}` : error?.message || "unknown error"}
            </pre>
          </details>
        </div>
      </body>
    </html>
  );
}
