"use client";
import { t } from "@/lib/i18n";
import { useEffect } from "react";

/**
 * Friendly error boundary for a route segment. Auto-retries once for
 * transient blips, offers manual retry + escape links so the user is never
 * stuck on a dead screen.
 */
export default function Error({
  error,
  reset,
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
      // A reload just happened and it still errored → escape to a known-good
      // page so the user is never trapped. "/" is data-free and won't error,
      // so this is loop-free (on "/" we stop auto-actions to be safe).
      if (path !== "/") {
        window.location.replace("/");
        return;
      }
      return; // repeated error on "/" itself: show the card, do nothing
    }
    sessionStorage.setItem(TS, String(now));
    const t = setTimeout(() => {
      try {
        // cache-busting reload so a device-cached error page clears itself
        const u = new URL(window.location.href);
        u.searchParams.set("nc", String(now));
        window.location.replace(u.toString());
      } catch {
        window.location.reload();
      }
    }, 1300);
    return () => clearTimeout(t);
  }, []);

  const msg = error?.message || "";
  const digest = error?.digest || "";

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-7 text-center">
        <div className="text-5xl mb-2">⚠️</div>
        <h1 className="text-xl font-extrabold text-slate-800">{t("সাময়িক সমস্যা হয়েছে")}</h1>
        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
          {t("পেজ লোড করতে গিয়ে একটু সমস্যা হয়েছে (সাধারণত নেটওয়ার্ক বা সার্ভারের মুহূর্তের ঝামেলা)। স্বয়ংক্রিয়ভাবে আবার চেষ্টা করা হচ্ছে — না হলে নিচের বাটন ব্যবহার করুন।")}
        </p>

        <div className="flex flex-wrap gap-2 justify-center mt-5">
          <button onClick={() => window.location.reload()} className="btn-primary">
            {t("🔄 আবার লোড করুন")}
          </button>
          <button
            onClick={reset}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            ↩️ Retry
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 justify-center text-xs">
          <a href="/" className="rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 font-semibold text-slate-700">{t("🏠 হোম")}</a>
          <a href="/admin/login" className="rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 font-semibold text-slate-700">{t("🔐 এডমিন লগইন")}</a>
          <a href="/customer/login" className="rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 font-semibold text-slate-700">{t("👤 কাস্টমার লগইন")}</a>
        </div>

        {(msg || digest) && (
          <details className="mt-5 text-left text-[11px] text-slate-400">
            <summary className="cursor-pointer">{t("বিস্তারিত (ডিবাগ)")}</summary>
            <pre className="mt-1 whitespace-pre-wrap break-words bg-slate-50 rounded-lg p-2 text-slate-500">
{[msg && `Message: ${msg}`, digest && `Digest: ${digest}`].filter(Boolean).join("\n") || "unknown"}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
