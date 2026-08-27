"use client";
import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";

/**
 * Diagnostic helper: when an error boundary fires it stores the failing
 * screen (path + digest + UA) in localStorage. This component shows that
 * info as a small dismissible note on whatever working page the user lands
 * on afterwards, so a screenshot of it pinpoints the un-reproducible crash.
 * Only appears briefly after an error; otherwise invisible.
 */
export default function LastErrNote() {
  const [info, setInfo] = useState<string>("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("rmf_last_err");
      if (!raw) return;
      const e = JSON.parse(raw);
      if (Date.now() - (e.ts || 0) < 5 * 60 * 1000) {
        setInfo(`screen=${e.path || "?"}  digest=${e.digest || "?"}`);
      } else {
        localStorage.removeItem("rmf_last_err");
      }
    } catch {
      /* ignore */
    }
  }, []);

  if (!info) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[130] bg-amber-500 text-amber-950 text-[11px] px-3 py-2 flex items-center gap-2 shadow-lg">
      <span className="flex-1 break-words">🛠 {t("শেষ সমস্যার পেজ (স্ক্রিনশট দিন)")}: {info}</span>
      <button
        onClick={() => {
          try {
            localStorage.removeItem("rmf_last_err");
          } catch {
            /* ignore */
          }
          setInfo("");
        }}
        className="shrink-0 rounded bg-amber-600 text-white px-2 py-0.5 font-bold"
        aria-label="close"
      >
        ✕
      </button>
    </div>
  );
}
