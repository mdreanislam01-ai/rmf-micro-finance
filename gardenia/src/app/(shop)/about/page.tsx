"use client";

import PageHero from "@/components/PageHero";
import { STATS } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

export default function AboutPage() {
  const { t } = useI18n();
  return (
    <>
      <PageHero
        eyebrow={t("about.eyebrow")}
        title={t("about.title")}
        subtitle={t("about.sub")}
      />
      <section className="py-14">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="eyebrow">{t("about.who")}</span>
            <h2 className="section-title mt-4">{t("about.h2")}</h2>
            <p className="mt-4 text-ink-700 leading-relaxed">{t("about.p1")}</p>
            <p className="mt-3 text-ink-700 leading-relaxed">{t("about.p2")}</p>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.labelKey} className="rounded-2xl bg-blush-50 p-4 text-center ring-1 ring-blush-100">
                  <p className="font-display text-2xl font-bold text-blush-700">{s.value}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-ink-700">{t(s.labelKey)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-card">
            <img src="/gardenia/hero.jpg" alt="Gardenia wholesale collection" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </>
  );
}
