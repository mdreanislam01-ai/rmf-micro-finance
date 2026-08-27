"use client";

import { useLang } from "@/lib/i18n";

export default function LanguageToggle({
  compact = false,
  large = false,
}: {
  compact?: boolean;
  large?: boolean;
}) {
  const { lang, setLang } = useLang();

  if (large) {
    return (
      <div className="w-full">
        <p className="text-center text-sm font-extrabold text-[#103c32] mb-3">
          {lang === "en" ? "Choose language" : "ভাষা নির্বাচন করুন"}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setLang("bn")}
            className={`min-h-[54px] rounded-2xl text-lg font-black border-2 transition ${
              lang === "bn"
                ? "bg-[#087f5b] text-white border-[#087f5b] shadow-md"
                : "bg-white text-[#173b34] border-[#cfe0da]"
            }`}
          >
            বাংলা
          </button>
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`min-h-[54px] rounded-2xl text-lg font-black border-2 transition ${
              lang === "en"
                ? "bg-[#087f5b] text-white border-[#087f5b] shadow-md"
                : "bg-white text-[#173b34] border-[#cfe0da]"
            }`}
          >
            English
          </button>
        </div>
      </div>
    );
  }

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
        বাংলা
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
