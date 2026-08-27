"use client";

import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import { t } from "@/lib/i18n";

const ROLE_IDS = [
  {
    id: "admin",
    href: "/admin/login?role=admin",
    title: "অ্যাডমিন লগইন",
    desc: "সম্পূর্ণ অ্যাক্সেস ও নিয়ন্ত্রণ",
    bgColor: "bg-[#e9f8f1]",
    iconColor: "text-[#087f5b]",
  },
  {
    id: "field",
    href: "/admin/login?role=field",
    title: "কালেকশন অফিসার",
    desc: "কিস্তি সংগ্রহ ও ফিল্ড কাজ",
    bgColor: "bg-[#edf4ff]",
    iconColor: "text-[#2d7ff9]",
  },
  {
    id: "manager",
    href: "/admin/login?role=manager",
    title: "ম্যানেজার লগইন",
    desc: "রিপোর্ট ও মনিটরিং",
    bgColor: "bg-[#f3edff]",
    iconColor: "text-[#7b4ce2]",
  },
  {
    id: "customer",
    href: "/customer/login",
    title: "কাস্টমার লগইন",
    desc: "নিজের তথ্য দেখুন",
    bgColor: "bg-[#e9f8f1]",
    iconColor: "text-[#087f5b]",
  },
];

const HIGHLIGHT_TITLES = ["সহজ ব্যবহার", "নিরাপদ ডেটা", "বাংলা ভাষা সাপোর্ট", "সব ডিভাইসে উপযোগী"];

export default function HomeClient() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4fff9] via-[#e9f8f1] to-[#f4faf7] py-6 px-4 sm:py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-[24px] border-2 border-[#087f5b] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-4 sm:p-5">
          <LanguageToggle large />
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          <div className="relative overflow-hidden bg-white rounded-[28px] border-2 border-[#087f5b] shadow-[0_8px_24px_rgba(15,74,59,.09)] flex flex-col justify-between p-6 sm:p-8 text-center min-h-[580px]">
            <div className="space-y-4">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-[#087f5b] flex flex-col items-center justify-center text-white shadow-[0_8px_20px_rgba(8,127,91,.25)] p-2">
                <svg className="w-9 h-9" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#103c32] tracking-tight">RMF</h1>
                <div className="text-sm font-bold text-[#087f5b] tracking-wider uppercase">Micro Finance</div>
              </div>
              <div className="py-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#103c32] leading-snug">
                  {t("ছোট সঞ্চয়")} <br />
                  <span className="text-[#087f5b]">{t("বড় স্বপ্নের পথে")}</span>
                </h2>
              </div>
            </div>

            <div className="my-4 relative z-10">
              <div className="max-w-[260px] mx-auto rounded-2xl overflow-hidden shadow-md border border-[#dceae5]">
                <img src="/hero-family.png" alt="RMF Family" className="w-full h-auto object-cover max-h-[190px]" />
              </div>
            </div>

            <div className="relative mt-4 pt-8 pb-3 -mx-8 -mb-8 bg-gradient-to-t from-[#087f5b] to-[#0b9b68] text-white rounded-t-[40px] text-center shadow-inner">
              <p className="text-base sm:text-lg font-bold">
                {t("আপনার আর্থিক উন্নয়নে")} <br />
                <span className="text-emerald-100">{t("আমরা আছি পাশে")}</span>
              </p>
              <div className="text-[11px] text-emerald-200 mt-2">© RMF Micro Finance</div>
            </div>
          </div>

          <div className="bg-white rounded-[28px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="text-center pb-4 border-b border-[#edf3f0]">
                <div className="inline-flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-[#087f5b] text-white grid place-items-center text-xs font-black">
                    RMF
                  </div>
                  <span className="font-extrabold text-[#103c32]">RMF Micro Finance</span>
                </div>
                <h2 className="text-2xl font-black text-[#103c32]">{t("আপনি কে?")}</h2>
                <p className="text-xs sm:text-sm font-semibold text-[#70827d] mt-1">
                  {t("আপনার জন্য সঠিক পোর্টাল নির্বাচন করুন")}
                </p>
              </div>

              <div className="grid gap-3 mt-5">
                {ROLE_IDS.map((r) => (
                  <Link
                    key={r.id}
                    href={r.href}
                    className="group border border-[#dceae5] hover:border-[#087f5b] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 bg-white hover:bg-[#f4faf7] transition duration-200 shadow-sm"
                  >
                    <div className={`w-12 h-12 rounded-xl ${r.bgColor} flex items-center justify-center shrink-0 group-hover:scale-105 transition`}>
                      <span className={`text-xl font-black ${r.iconColor}`}>{r.id[0].toUpperCase()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <strong className="block text-sm sm:text-base font-bold text-[#173b34]">{t(r.title)}</strong>
                      <small className="block text-xs text-[#70827d] mt-0.5">{t(r.desc)}</small>
                    </div>
                    <span className="text-lg text-[#087f5b] font-bold group-hover:translate-x-1 transition">›</span>
                  </Link>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-[#edf3f0]">
                <Link
                  href="/apply"
                  className="w-full flex items-center justify-between rounded-xl bg-gradient-to-r from-[#087f5b] to-[#0b9b68] text-white p-3.5 shadow-md hover:shadow-lg transition font-bold text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">📨</span>
                    <span>{t("নতুন ঋণের অনলাইন আবেদন")}</span>
                  </div>
                  <span>{t("আবেদন করুন →")}</span>
                </Link>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#e9f8f1] py-2.5 px-4 text-xs font-bold text-[#087f5b]">
              <span>{t("নিরাপদ, বিশ্বাসযোগ্য, আপনার পাশে")}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[24px] border border-[#dceae5] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#edf3f0] text-center sm:text-left">
            <div>
              <h3 className="text-lg font-extrabold text-[#103c32]">RMF Micro Finance</h3>
              <p className="text-xs text-[#087f5b] font-bold">{t("সহজ ঋণ | নিরাপদ সঞ্চয় | উন্নত ভবিষ্যৎ")}</p>
            </div>
            <div className="text-sm font-black text-[#087f5b] bg-[#e9f8f1] px-4 py-2 rounded-full">
              {t("আপনার স্বপ্ন, আমাদের উদ্যোগ")}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
            {HIGHLIGHT_TITLES.map((title) => (
              <div key={title} className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-[#e9f8f1] grid place-items-center shrink-0 text-[#087f5b] font-black">
                  ✓
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#173b34]">{t(title)}</div>
              </div>
            ))}
          </div>
        </div>

        <footer className="text-center text-xs text-[#70827d] space-y-1">
          <p>
            © {new Date().getFullYear()} RMF Micro Finance • {t("সর্বস্বত্ব সংরক্ষিত")}
          </p>
          <p>rmfbd.online • 09649997742</p>
        </footer>
      </div>
    </main>
  );
}
