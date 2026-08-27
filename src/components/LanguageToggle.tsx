"use client";

import { useLang } from "@/lib/i18n";

export default function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang();

  return (
    <div
      className={`inline-flex items-center rounded-full border border-[#cfe0da] bg-white p-0.5 shadow-xs ${
        compact ? "scale-95" : ""
      }`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang("bn")}
        className={`rounded-full px-2.5 py-1 text-[10px] font-black leading-none transition ${
          lang === "bn" ? "bg-[#087f55] text-white shadow-sm" : "text-[#5d746d]"
        }`}
      >
        বাং
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full px-2.5 py-1 text-[10px] font-black leading-none transition ${
          lang === "en" ? "bg-[#087f55] text-white shadow-sm" : "text-[#5d746d]"
        }`}
      >
        EN
      </button>
    </div>
  );
}
