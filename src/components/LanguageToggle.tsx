"use client";

import { useLang } from "@/lib/i18n";

export default function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLang();

  return (
    <div
      className={`inline-flex items-center rounded-full border border-[#cfe0da] bg-white shadow-xs ${
        compact ? "p-0.5" : "p-1"
      }`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLang("bn")}
        className={`rounded-full font-black leading-none transition ${
          compact ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-1.5 text-xs"
        } ${lang === "bn" ? "bg-[#087f55] text-white shadow-sm" : "text-[#5d746d]"}`}
      >
        {lang === "en" ? "BN" : "বাংলা"}
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-full font-black leading-none transition ${
          compact ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-1.5 text-xs"
        } ${lang === "en" ? "bg-[#087f55] text-white shadow-sm" : "text-[#5d746d]"}`}
      >
        English
      </button>
    </div>
  );
}
