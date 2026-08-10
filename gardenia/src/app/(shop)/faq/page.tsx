"use client";

import PageHero from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function FaqPage() {
  const { t } = useI18n();
  const FAQS = [
    { q: t("faq.q1"), a: t("faq.a1") },
    { q: t("faq.q2"), a: t("faq.a2") },
    { q: t("faq.q3"), a: t("faq.a3") },
    { q: t("faq.q4"), a: t("faq.a4") },
    { q: t("faq.q5"), a: t("faq.a5") },
    { q: t("faq.q6"), a: t("faq.a6") },
  ];

  return (
    <>
      <PageHero eyebrow={t("footer.faq")} title={t("faq.title")} subtitle={t("faq.sub")} />
      <section className="py-14">
        <div className="container-x max-w-3xl space-y-3">
          {FAQS.map((f, i) => (
            <details key={i} className="group rounded-2xl border border-ink-200 bg-white p-5 shadow-sm [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-900">
                {f.q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blush-50 text-blush-600 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
