"use client";

import { useI18n } from "@/lib/i18n";

export default function LanguageToggle() {
  const { lang, setLang } = useI18n();

  return (
    <div className="flex items-center rounded-full border border-blush-200 bg-white p-0.5 text-xs font-bold">
      <button
        onClick={() => setLang("bn")}
        className={`rounded-full px-2.5 py-1 transition ${
          lang === "bn" ? "bg-blush-600 text-white" : "text-ink-700 hover:text-blush-700"
        }`}
        aria-pressed={lang === "bn"}
      >
        বাংলা
      </button>
      <button
        onClick={() => setLang("en")}
        className={`rounded-full px-2.5 py-1 transition ${
          lang === "en" ? "bg-blush-600 text-white" : "text-ink-700 hover:text-blush-700"
        }`}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
    </div>
  );
}
