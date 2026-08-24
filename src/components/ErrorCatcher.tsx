"use client";
import { useEffect, useState } from "react";

/**
 * Global catch-all for critical unhandled errors.
 * Filters out benign third-party script errors (e.g., Google reCAPTCHA, React hydration mismatch).
 */
export default function ErrorCatcher() {
  const [msg, setMsg] = useState<string>("");

  useEffect(() => {
    function textFrom(err: any): string {
      if (!err) return "";
      if (typeof err === "string") return err;
      return err.message || err.reason?.message || String(err);
    }

    function isBenign(t: string): boolean {
      if (!t) return true;
      const lower = t.toLowerCase();
      // Google reCAPTCHA / extension internal DOM teardown warnings
      if (lower.includes("reading 'style'") || lower.includes("reading \"style\"")) return true;
      if (lower.includes("grecaptcha") || lower.includes("recaptcha")) return true;
      if (lower.includes("resizeobserver")) return true;
      if (lower.includes("script error")) return true;
      if (lower.includes("minified react error")) return true;
      if (lower.includes("hydration")) return true;
      if (lower.includes("422") || lower.includes("418") || lower.includes("423") || lower.includes("425")) return true;
      return false;
    }

    function onErr(e: ErrorEvent) {
      const t = textFrom(e.error) || e.message;
      if (t && !isBenign(t)) setMsg(t);
    }

    function onRej(e: PromiseRejectionEvent) {
      const t = textFrom(e.reason);
      if (t && !isBenign(t)) setMsg(t);
    }

    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRej);
    return () => {
      window.removeEventListener("error", onErr);
      window.removeEventListener("unhandledrejection", onRej);
    };
  }, []);

  if (!msg) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[120] bg-red-600 text-white text-xs px-4 py-2 shadow-lg flex items-start gap-2 animate-in fade-in">
      <span className="flex-1 break-words">
        ⚠️ সমস্যা: {msg.length > 240 ? msg.slice(0, 240) + "…" : msg}
      </span>
      <button
        onClick={() => setMsg("")}
        className="shrink-0 rounded bg-red-700 hover:bg-red-800 px-2 py-0.5 font-bold"
        aria-label="close"
      >
        ✕
      </button>
    </div>
  );
}
