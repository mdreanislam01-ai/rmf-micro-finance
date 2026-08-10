"use client";

import PageHero from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function ShippingReturnsPage() {
  const { t } = useI18n();
  const SHIP = [t("ship.s1"), t("ship.s2"), t("ship.s3"), t("ship.s4"), t("ship.s5")];
  const RET = [t("ship.r1"), t("ship.r2"), t("ship.r3"), t("ship.r4"), t("ship.r5")];

  return (
    <>
      <PageHero eyebrow={t("footer.shippingReturns")} title={t("footer.shippingReturns")} subtitle={t("ship.sub")} />
      <section className="py-14">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-ink-200 bg-white p-8 shadow-sm">
            <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-ink-900"><span className="text-2xl">🚚</span>{t("ship.shipTitle")}</h2>
            <ul className="mt-5 space-y-4 text-sm text-ink-700">
              {SHIP.map((s, i) => (<li key={i} className="flex gap-3"><span className="text-blush-600">●</span><span>{s}</span></li>))}
            </ul>
          </div>
          <div className="rounded-3xl border border-ink-200 bg-white p-8 shadow-sm">
            <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-ink-900"><span className="text-2xl">↩️</span>{t("ship.retTitle")}</h2>
            <ul className="mt-5 space-y-4 text-sm text-ink-700">
              {RET.map((s, i) => (<li key={i} className="flex gap-3"><span className="text-blush-600">●</span><span>{s}</span></li>))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
