"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useState } from "react";
import { generateMonthlyReportPdf } from "@/lib/reportPdf";

const REPORT_CARDS = [
  { id: "daily", title: "দৈনিক কালেকশন রিপোর্ট", desc: "দৈনিক কিস্তি ও সঞ্চয় আদায়ের বিস্তারিত", icon: "📄", href: "/admin/collection" },
  { id: "loan", title: "লোন রিপোর্ট", desc: "বিতরণকৃত ঋণ ও আদায়ের স্থিতি", icon: "📊", href: "/admin/loans" },
  { id: "savings", title: "সঞ্চয় রিপোর্ট", desc: "মোট জমা ও উত্তোলনের বিবরণী", icon: "🏦", href: "/admin/savings" },
  { id: "customer", title: "গ্রাহক রিপোর্ট", desc: "নিবন্ধিত সকল গ্রাহকের সংক্ষিপ্ত তথ্য", icon: "👥", href: "/admin/customers" },
  { id: "aging", title: "Aging/PAR রিপোর্ট", desc: "পোর্টফোলিও অ্যাট রিস্ক ও ওভারডিউ বিশ্লেষণ", icon: "📈", action: "monthly" },
  { id: "statement", title: "কাস্টমার স্টেটমেন্ট রিপোর্ট", desc: "ব্যক্তিগত কাস্টমার লেজার ও স্টেটমেন্ট", icon: "📖", href: "/admin/customers" },
];

export default function ReportsPage() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function handleMonthlyReport() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/stats");
      const d = await res.json();
      if (d.monthly) {
        await generateMonthlyReportPdf(d.monthly);
        setMsg(t("✅ রিপোর্ট সফলভাবে তৈরি হয়েছে"));
      } else {
        setMsg(t("⚠️ মাসিক তথ্য পাওয়া যায়নি"));
      }
    } catch (e: any) {
      setMsg(t("⚠️ রিপোর্ট তৈরি করা যায়নি: ") + e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header matching Screen 13 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("রিপোর্ট")}</h1>
            <p className="text-xs text-[#789089]">{t("সকল আর্থিক ও বিশ্লেষণমূলক রিপোর্ট")}</p>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold">
          {msg}
        </div>
      )}

      {/* Reports Selection matching Screen 13 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          {t("রিপোর্ট নির্বাচন করুন")}
        </h2>

        <div className="space-y-2.5">
          {REPORT_CARDS.map((r) => {
            if (r.action === "monthly") {
              return (
                <button
                  key={r.id}
                  onClick={handleMonthlyReport}
                  disabled={busy}
                  className="w-full flex items-center justify-between p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] hover:bg-[#eaf8f2] transition group text-left"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-white text-[#087f55] grid place-items-center text-xl shadow-xs shrink-0">
                      {r.icon}
                    </div>
                    <div>
                      <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">
                        {r.title}
                      </strong>
                      <small className="block text-[10px] text-[#789089] mt-0.5">
                        {busy ? t("PDF তৈরি হচ্ছে...") : r.desc}
                      </small>
                    </div>
                  </div>
                  <span className="text-base text-[#789089] group-hover:text-[#087f55] group-hover:translate-x-1 transition font-bold">
                    ›
                  </span>
                </button>
              );
            }

            return (
              <Link
                key={r.id}
                href={r.href}
                className="flex items-center justify-between p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] hover:bg-[#eaf8f2] transition group text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#087f55] grid place-items-center text-xl shadow-xs shrink-0">
                    {r.icon}
                  </div>
                  <div>
                    <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">
                      {r.title}
                    </strong>
                    <small className="block text-[10px] text-[#789089] mt-0.5">
                      {r.desc}
                    </small>
                  </div>
                </div>
                <span className="text-base text-[#789089] group-hover:text-[#087f55] group-hover:translate-x-1 transition font-bold">
                  ›
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
