"use client";
import { useEffect, useState } from "react";

/**
 * Global catch-all for errors that React error boundaries do NOT catch:
 * unhandled promise rejections (e.g. a failed/aborted fetch on a very slow
 * network) and runtime window errors. Instead of leaving the user on a
 * silent blank/stuck page, it shows a dismissible banner with the real
 * message — which also serves as diagnostics.
 */
export default function ErrorCatcher() {
  const [msg, setMsg] = useState<string>("");

  useEffect(() => {
    function textFrom(err: any): string {
      if (!err) return "";
      if (typeof err === "string") return err;
      return err.message || err.reason?.message || String(err);
    }
    function onErr(e: ErrorEvent) {
      const t = textFrom(e.error) || e.message;
      if (t) setMsg(t);
    }
    function onRej(e: PromiseRejectionEvent) {
      const t = textFrom(e.reason);
      if (t) setMsg(t);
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
    <div className="fixed inset-x-0 top-0 z-[120] bg-red-600 text-white text-xs px-4 py-2 shadow-lg flex items-start gap-2">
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
