"use client";
import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";

export function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const toggle = () => {
    const nd = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nd);
    try { localStorage.setItem("rmf_theme", nd ? "dark" : "light"); } catch { /* ignore */ }
    setDark(nd);
  };
  return { dark, toggle };
}

/** Apply saved theme on first paint (no flash of wrong theme). */
export function ThemeInit() {
  useEffect(() => {
    try {
      const t = localStorage.getItem("rmf_theme");
      document.documentElement.classList.toggle("dark", t === "dark");
    } catch { /* ignore */ }
  }, []);
  return null;
}

export function ThemeToggle() {
  const { dark, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      title={dark ? t("লাইট মোড") : t("ডার্ক মোড")}
      className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-sm transition"
    >
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
