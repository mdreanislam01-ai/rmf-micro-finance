"use client";

import { useI18n } from "@/lib/i18n";

export default function HowItWorks() {
  const { t } = useI18n();
  const STEPS = [
    { n: "01", icon: "📝", title: t("how.s1t"), text: t("how.s1d") },
    { n: "02", icon: "🛒", title: t("how.s2t"), text: t("how.s2d") },
    { n: "03", icon: "💳", title: t("how.s3t"), text: t("how.s3d") },
    { n: "04", icon: "🚚", title: t("how.s4t"), text: t("how.s4d") },
  ];

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-x">
        <div className="flex flex-col items-center text-center">
          <span className="eyebrow">{t("how.eyebrow")}</span>
          <h2 className="section-title mt-4">{t("how.title")}</h2>
          <p className="mt-3 max-w-2xl text-ink-700">{t("how.sub")}</p>
        </div>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.n} className="relative rounded-3xl border border-ink-200 bg-gradient-to-b from-white to-blush-50/50 p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-blush-100">{s.icon}</span>
                <span className="font-display text-3xl font-bold text-blush-200">{s.n}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{s.text}</p>
              {i < STEPS.length - 1 && (
                <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-blush-300 lg:block">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
