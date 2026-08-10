"use client";

import PageHero from "@/components/PageHero";
import { useI18n } from "@/lib/i18n";

export default function ContactPage() {
  const { t } = useI18n();
  const INFO = [
    { icon: "📍", title: t("contact.visit"), text: "House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh" },
    { icon: "📞", title: t("contact.call"), text: "+880 9649 997 742 (Sat–Thu, 10am–7pm)" },
    { icon: "✉️", title: t("contact.email"), text: "wholesale@gardenia.com.bd" },
    { icon: "💬", title: t("contact.chat"), text: t("contact.chatText") },
  ];

  return (
    <>
      <PageHero eyebrow={t("contact.eyebrow")} title={t("contact.title")} subtitle={t("contact.sub")} />
      <section className="py-14">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_1.3fr]">
          <div className="space-y-4">
            {INFO.map((c) => (
              <div key={c.title} className="flex gap-4 rounded-2xl border border-ink-200 bg-white p-5 shadow-sm">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blush-50 text-2xl">{c.icon}</span>
                <div>
                  <h3 className="font-bold text-ink-900">{c.title}</h3>
                  <p className="mt-0.5 text-sm text-ink-700">{c.text}</p>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="rounded-3xl border border-ink-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-display text-xl font-bold text-ink-900">{t("contact.formTitle")}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-700">{t("contact.name")}</span>
                <input className="input" placeholder={t("contact.name")} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-700">{t("contact.phone")}</span>
                <input className="input" type="tel" placeholder="01XXXXXXXXX" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-700">{t("contact.emailLabel")}</span>
                <input className="input" type="email" placeholder="you@business.com" />
              </label>
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-ink-700">{t("contact.message")}</span>
                <textarea rows={4} className="input rounded-2xl" placeholder={t("contact.message")} />
              </label>
            </div>
            <button className="btn-primary mt-5 w-full py-3">{t("contact.send")}</button>
          </form>
        </div>
      </section>
    </>
  );
}
