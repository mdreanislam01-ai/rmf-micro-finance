"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { EN } from "./i18n-dict";

export type Lang = "bn" | "en";

const STORAGE_KEY = "rmf_lang";

let currentLang: Lang = "bn";

export function getLang(): Lang {
  return currentLang;
}

export function t(bn: string): string {
  if (!bn) return bn;
  if (currentLang !== "en") return bn;
  return EN[bn] ?? bn;
}

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string };

const LangContext = createContext<Ctx>({
  lang: "bn",
  setLang: () => {},
  t,
});

function readStored(): Lang {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "en" || v === "bn") return v;
  } catch {}
  return "bn";
}

function applyLang(l: Lang) {
  currentLang = l;
  try {
    localStorage.setItem(STORAGE_KEY, l);
    document.documentElement.lang = l === "en" ? "en" : "bn";
    document.documentElement.setAttribute("data-lang", l);
  } catch {}
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("bn");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStored();
    applyLang(stored);
    setLangState(stored);
    setReady(true);
  }, []);

  const setLang = (l: Lang) => {
    applyLang(l);
    setLangState(l);
  };

  const value = useMemo(() => ({ lang, setLang, t }), [lang]);

  return (
    <LangContext.Provider value={value}>
      <div key={ready ? lang : "boot"} className="contents">
        {children}
      </div>
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}

export function useT() {
  const { t: translate, lang } = useContext(LangContext);
  return { t: translate, lang };
}

export function formatAppDate(d = new Date(), lang?: Lang) {
  const l = lang || currentLang;
  try {
    return new Intl.DateTimeFormat(l === "en" ? "en-GB" : "bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return l === "en" ? d.toDateString() : d.toLocaleDateString("bn-BD");
  }
}
