"use client";

import { LanguageProvider, type Lang } from "@/lib/i18n";

export default function I18nProvider({
  children,
  initialLang = "bn",
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  return <LanguageProvider initialLang={initialLang}>{children}</LanguageProvider>;
}
