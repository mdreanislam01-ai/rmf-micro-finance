"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  const { t } = useI18n();
  return (
    <section className="relative overflow-hidden border-b border-blush-100 bg-gradient-to-br from-blush-50 via-white to-lavender-50 py-14 sm:py-16">
      <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blush-200/50 blur-3xl" aria-hidden="true" />
      <div className="container-x relative">
        <nav className="mb-4 flex items-center gap-1.5 text-xs font-semibold text-ink-700">
          <Link href="/" className="hover:text-blush-600">{t("nav.home")}</Link>
          <span className="text-ink-700/40">/</span>
          <span className="text-blush-700">{eyebrow}</span>
        </nav>
        <h1 className="font-display text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl text-ink-700">{subtitle}</p>}
      </div>
    </section>
  );
}
