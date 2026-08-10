"use client";

import PageHero from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function WholesalePolicyPage() {
  const { t } = useI18n();
  const SECTIONS = [
    { title: t("policy.moqTitle"), body: t("policy.moqBody") },
    { title: t("policy.tieredTitle"), body: t("policy.tieredBody") },
    { title: t("policy.verifyTitle"), body: t("policy.verifyBody") },
    { title: t("policy.payTitle"), body: t("policy.payBody") },
    { title: t("policy.shipTitle"), body: t("policy.shipBody") },
    { title: t("policy.returnTitle"), body: t("policy.returnBody") },
  ];

  return (
    <>
      <PageHero eyebrow={t("nav.policy")} title={t("nav.policy")} subtitle={t("policy.sub")} />
      <section className="py-14">
        <div className="container-x max-w-3xl">
          <ol className="space-y-4">
            {SECTIONS.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
                <h2 className="flex items-center gap-3 font-display text-xl font-bold text-ink-900">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-blush-100 text-sm font-bold text-blush-700">{i + 1}</span>
                  {s.title}
                </h2>
                <p className="mt-3 pl-11 text-sm leading-relaxed text-ink-700">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
