"use client";

import { useState } from "react";
import PageHero from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function WholesaleRegisterPage() {
  const { t } = useI18n();
  const [submitted, setSubmitted] = useState(false);

  const BENEFITS = [
    t("perks.tieredText"),
    t("hero.moq"),
    t("perks.supportText"),
    t("how.s4d"),
    t("how.s3d"),
    t("cta.sub"),
  ];

  if (submitted) {
    return (
      <>
        <PageHero eyebrow={t("reg.eyebrow")} title={t("reg.successTitle")} subtitle={t("reg.successSub")} />
        <section className="py-16">
          <div className="container-x max-w-2xl rounded-3xl border border-blush-100 bg-white p-8 text-center shadow-card">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl">✅</div>
            <h2 className="mt-4 font-display text-2xl font-bold text-ink-900">{t("reg.successTitle")}</h2>
            <p className="mt-2 text-ink-700">{t("reg.successBody")}</p>
            <a href="/" className="btn-primary mt-6">{t("reg.back")}</a>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow={t("reg.eyebrow")} title={t("reg.title")} subtitle={t("reg.sub")} />
      <section className="py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <aside className="rounded-3xl bg-gradient-to-br from-blush-600 to-peach-500 p-8 text-white">
            <h2 className="font-display text-2xl font-bold">{t("reg.whyTitle")}</h2>
            <ul className="mt-6 space-y-3">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/20">✓</span>
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-white/15 p-4 text-sm backdrop-blur ring-1 ring-white/20">
              <p className="font-bold">{t("reg.helpTitle")}</p>
              <p className="mt-1 text-white/90">{t("reg.helpText")} <strong>+880 9649 997 742</strong></p>
            </div>
          </aside>

          <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="rounded-3xl border border-ink-200 bg-white p-6 shadow-sm sm:p-8">
            <h3 className="font-display text-xl font-bold text-ink-900">{t("reg.bizTitle")}</h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label={t("reg.bizName")} required><input required className="input" /></Field>
              <Field label={t("reg.owner")} required><input required className="input" /></Field>
              <Field label={t("reg.phoneNum")} required><input required type="tel" className="input" placeholder="01XXXXXXXXX" /></Field>
              <Field label={t("reg.emailAddr")} required><input required type="email" className="input" /></Field>
              <Field label={t("reg.address")} required full><textarea required rows={2} className="input rounded-2xl" /></Field>
              <Field label={t("reg.license")}><input className="input" /></Field>
              <Field label={t("reg.categories")} required>
                <select required className="input">
                  <option value="">{t("reg.selectCat")}</option>
                  <option>{t("common.apparel")}</option>
                  <option>{t("common.cosmetics")}</option>
                  <option>{t("common.jewelry")}</option>
                  <option>{t("common.bags")}</option>
                  <option>All Categories</option>
                </select>
              </Field>
              <Field label={t("reg.monthly")} required>
                <select required className="input">
                  <option value="">{t("reg.selectCat")}</option>
                  <option>Under 20,000</option>
                  <option>20,000 – 50,000</option>
                  <option>50,000 – 200,000</option>
                  <option>200,000+</option>
                </select>
              </Field>
              <Field label={t("reg.password")} required><input required type="password" className="input" /></Field>
            </div>

            <label className="mt-5 flex items-start gap-2.5 text-sm text-ink-700">
              <input required type="checkbox" className="mt-1 h-4 w-4 rounded border-ink-200 text-blush-600 focus:ring-blush-400" />
              <span>
                {t("reg.agreePrefix")}{" "}
                <a href="/wholesale-policy" className="font-semibold text-blush-700 underline">{t("nav.policy")}</a>
                {" "}{t("reg.and")}{" "}
                <a href="/terms" className="font-semibold text-blush-700 underline">{t("footer.terms")}</a>.
              </span>
            </label>

            <button className="btn-primary mt-6 w-full py-3.5 text-base">{t("reg.submit")}</button>
            <p className="mt-3 text-center text-xs text-ink-700">
              {t("reg.existing")} <a href="/wholesale-register" className="font-bold text-blush-700">{t("reg.login")}</a>
            </p>
          </form>
        </div>
      </section>
    </>
  );
}

function Field({ label, children, required, full }: { label: string; children: React.ReactNode; required?: boolean; full?: boolean }) {
  return (
    <label className={`block ${full ? "sm:col-span-2" : ""}`}>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-700">
        {label} {required && <span className="text-blush-600">*</span>}
      </span>
      {children}
    </label>
  );
}
