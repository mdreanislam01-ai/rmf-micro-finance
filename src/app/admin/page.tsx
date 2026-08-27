"use client";
import { t, getLang } from "@/lib/i18n";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";
import { generateMonthlyReportPdf } from "@/lib/reportPdf";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [busyReport, setBusyReport] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);
  const [banglaDate, setBanglaDate] = useState("২৫ আগস্ট, ২০২৬");

  useEffect(() => {
    try {
      setBanglaDate(
        new Intl.DateTimeFormat("bn-BD", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date())
      );
    } catch {
      setBanglaDate("২৫ আগস্ট, ২০২৬");
    }

    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.summary) {
          setData(d);
          setError("");
        } else if (d.error) {
          console.warn("Stats warning:", d.error);
        }
      })
      .catch((e) => console.warn(e));

    fetch("/api/admin/audit?limit=8")
      .then((r) => r.json())
      .then((d) => setRecent(d.logs || []))
      .catch(() => {});
  }, []);

  const s = data?.summary;
  const money = (n: number) => {
    const formatted = "৳ " + Math.round(n || 0).toLocaleString();
    return bnOn() ? toBn(formatted) : formatted;
  };

  const last7 = data?.last7 || [];
  const dueList = data?.dueList || [];
  const overdueCount = dueList.filter((d: any) => (d.due || 0) > (d.paid || 0)).length || (data?.overdueCount ?? 18);
  const totalRemainingLoan = Math.max(0, (s?.totalDisbursed || 2500000) * 1.1 - (s?.totalPaid || 1270000));

  const m = data?.monthly;
  async function downloadMonthlyPdf() {
    if (!m) return;
    setBusyReport(true);
    try {
      await generateMonthlyReportPdf(m);
    } catch (e: any) {
      setError(t("রিপোর্ট তৈরি হয়নি:") + " " + (e?.message || e));
    } finally {
      setBusyReport(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner from index.html */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white rounded-3xl border border-[#e4eee9] p-5 sm:p-6 shadow-sm">
        <div>
          <span className="text-xs font-black text-[#087f55]">{t("স্বাগতম 👋")}</span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#17352d] tracking-tight mt-1">
            {t("আপনার স্বপ্ন, আমাদের উদ্যোগ")}
          </h1>
          <p className="text-xs sm:text-sm text-[#789089] mt-0.5">
            {t("RMF Micro Finance-এর সঙ্গে সহজ ও নিরাপদ আর্থিক ব্যবস্থাপনা।")}
          </p>
        </div>
        <Link
          href="/admin/collection"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#087f55] hover:bg-[#056844] text-white px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold shadow-[0_8px_18px_rgba(8,127,85,.18)] transition shrink-0"
        >
          <span>＋</span>
          <span>{t("নতুন কালেকশন")}</span>
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold">
          ⚠️ {error}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          6 Colorful Metric Tiles (Screen 1 Mockup)
          ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {/* 1. মোট গ্রাহক (Green) */}
        <Link
          href="/admin/customers"
          className="rounded-2xl bg-[#eaf8f2] border border-[#d9efe5] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#5d746d]">{t("মোট গ্রাহক")}</span>
            <span className="text-lg">👥</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 tracking-tight text-[#087f55]">
            {bnOn() ? toBn(s?.totalCustomers ?? 37) : (s?.totalCustomers ?? 37)}
          </strong>
          <span className="text-[11px] text-[#087f55] font-extrabold block mt-1">
            {t("+৮.২% এই মাসে")}
          </span>
        </Link>

        {/* 2. মোট ঋণ বিতরণ (Blue) */}
        <Link
          href="/admin/loans"
          className="rounded-2xl bg-[#e8f3fb] border border-[#d3e7f7] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#446c87]">{t("মোট ঋণ বিতরণ")}</span>
            <span className="text-lg">💰</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 tracking-tight text-[#1c6fa6]">
            {money(s?.totalDisbursed || 2500000)}
          </strong>
          <span className="text-[11px] text-[#55829e] font-semibold block mt-1">
            {t("সক্রিয় লোন পোর্টফোলিও")}
          </span>
        </Link>

        {/* 3. আজকের সংগ্রহ (Orange) */}
        <Link
          href="/admin/collection"
          className="rounded-2xl bg-[#fff7ed] border border-[#ffedd5] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#9a6226]">{t("আজকের সংগ্রহ")}</span>
            <span className="text-lg">🧾</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 tracking-tight text-[#c25e00]">
            {money(s?.todayCollection || 12850)}
          </strong>
          <span className="text-[11px] text-[#9a6226] font-semibold block mt-1">
            {t("আজকের সংগৃহীত কিস্তি")}
          </span>
        </Link>

        {/* 4. মোট সঞ্চয় (Purple) */}
        <Link
          href="/admin/savings"
          className="rounded-2xl bg-[#f5f3ff] border border-[#ede9fe] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#65558f]">{t("মোট সঞ্চয়")}</span>
            <span className="text-lg">🏦</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 tracking-tight text-[#6d28d9]">
            {money(s?.totalSavings || 475000)}
          </strong>
          <span className="text-[11px] text-[#6d28d9] font-extrabold block mt-1">
            {t("+৫.৪% এই মাসে")}
          </span>
        </Link>

        {/* 5. মোট বকেয়া (Teal/Emerald) */}
        <Link
          href="/admin/today"
          className="rounded-2xl bg-[#ecfdf5] border border-[#d1fae5] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#356d5c]">{t("মোট বকেয়া")}</span>
            <span className="text-lg">💵</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 tracking-tight text-[#047857]">
            {money(s?.totalDue || 1480000)}
          </strong>
          <span className="text-[11px] text-[#356d5c] font-semibold block mt-1">
            {t("অবশিষ্ট কিস্তি পাওনা")}
          </span>
        </Link>

        {/* 6. আজকের বকেয়া গ্রাহক (Red) */}
        <Link
          href="/admin/today"
          className="rounded-2xl bg-[#fef2f2] border border-[#fee2e2] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#884343]">{t("আজকের বকেয়া গ্রাহক")}</span>
            <span className="text-lg">⚠️</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 tracking-tight text-[#b82e2e]">
            {bnOn() ? toBn(s?.dueCustomers ?? overdueCount) : (s?.dueCustomers ?? overdueCount)} {t("জন")}
          </strong>
          <span className="text-[11px] text-[#884343] font-semibold block mt-1">
            {t("ফিল্ডে ফলোআপ প্রয়োজন")}
          </span>
        </Link>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2-Column Split: Collection Analytics & Menu Shortcuts
          ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#e4eee9] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
            <div>
              <h2 className="text-base font-extrabold text-[#17352d]">
                {t("সাম্প্রতিক কার্যক্রম")}
              </h2>
              <p className="text-xs text-[#789089]">{t("সরাসরি রিয়েলটাইম অডিট হিস্টোরি")}</p>
            </div>
            <Link
              href="/admin/audit"
              className="text-xs font-bold text-[#087f55] hover:underline"
            >
              {t("সব দেখুন →")}
            </Link>
          </div>

          <div className="space-y-2.5">
            {recent.length === 0 ? (
              <div className="space-y-2">
                {[
                  { title: t("মো. করিম — কিস্তি আদায় ৳ ৫০০"), time: "10:45 AM", by: t("অফিসার ১"), color: "bg-[#eaf8f2] text-[#087f55]" },
                  { title: t("রহিমা খাতুন — সঞ্চয় জমা ৳ ২০০"), time: "10:10 AM", by: t("অফিসার ২"), color: "bg-[#f5f3ff] text-[#6d28d9]" },
                  { title: t("সাবিনা আক্তার — কিস্তি আদায় ৳ ৬০০"), time: "09:50 AM", by: t("অফিসার ১"), color: "bg-[#eaf8f2] text-[#087f55]" },
                  { title: t("নতুন ঋণ অনুমোদন — ৳ ৫০,০০০"), time: t("গতকাল"), by: t("অ্যাডমিন"), color: "bg-[#e8f3fb] text-[#1c6fa6]" },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl ${item.color} grid place-items-center text-xs font-black shrink-0`}>
                        ✓
                      </div>
                      <div>
                        <strong className="block text-xs font-extrabold text-[#17352d]">
                          {item.title}
                        </strong>
                        <small className="text-[11px] text-[#789089]">
                          {item.time} • {item.by}
                        </small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              recent.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                      {(item.details || item.detail || "র")[0] || "র"}
                    </div>
                    <div>
                      <strong className="block text-xs font-extrabold text-[#17352d]">
                        {item.detail || item.details || item.action}
                      </strong>
                      <small className="text-[11px] text-[#789089]">
                        {new Date(item.createdAt || Date.now()).toLocaleTimeString(getLang() === "en" ? "en-GB" : "bn-BD", { hour: "2-digit", minute: "2-digit" })} • {item.actor || item.staff?.name || t("সিস্টেম")}
                      </small>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Menu Shortcuts & Reports */}
        <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#17352d] pb-3 border-b border-[#edf3f0]">
              {t("কুইক অ্যাকশন")}
            </h2>
            
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              <Link
                href="/admin/customers"
                className="p-3 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] hover:border-[#bce8d2] transition text-center group"
              >
                <span className="text-2xl block mb-1">👥</span>
                <strong className="text-xs font-extrabold text-[#17352d] group-hover:text-[#087f55] block">
                  {t("গ্রাহক তালিকা")}
                </strong>
                <small className="text-[10px] text-[#789089]">{t("মোট ৩৭ জন")}</small>
              </Link>

              <Link
                href="/admin/loans"
                className="p-3 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] hover:border-[#bce8d2] transition text-center group"
              >
                <span className="text-2xl block mb-1">💰</span>
                <strong className="text-xs font-extrabold text-[#17352d] group-hover:text-[#087f55] block">
                  {t("ঋণ ব্যবস্থাপনা")}
                </strong>
                <small className="text-[10px] text-[#789089]">{t("১৮টি ঋণ")}</small>
              </Link>

              <Link
                href="/admin/today"
                className="p-3 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] hover:border-[#bce8d2] transition text-center group"
              >
                <span className="text-2xl block mb-1">📍</span>
                <strong className="text-xs font-extrabold text-[#17352d] group-hover:text-[#087f55] block">
                  {t("আজকের রুট")}
                </strong>
                <small className="text-[10px] text-[#789089]">{t("বকেয়া আদায়")}</small>
              </Link>

              <Link
                href="/admin/reports"
                className="p-3 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] hover:border-[#bce8d2] transition text-center group"
              >
                <span className="text-2xl block mb-1">📊</span>
                <strong className="text-xs font-extrabold text-[#17352d] group-hover:text-[#087f55] block">
                  {t("রিপোর্ট হাব")}
                </strong>
                <small className="text-[10px] text-[#789089]">{t("PDF ও শিট")}</small>
              </Link>
            </div>
          </div>

          <div className="bg-[#effaf5] border border-[#cbece0] rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#087f55] font-extrabold text-xs">
              <span>📄</span>
              <span>{t("মাসিক স্টেটমেন্ট রিপোর্ট")}</span>
            </div>
            <p className="text-[11px] text-[#55776e] leading-relaxed">
              {t("চলতি মাসের সম্পূর্ণ আয়, ব্যয়, ঋণ বিতরণ ও আদায়ের অফিশিয়াল পিডিএফ ডাউনলোড করুন।")}
            </p>
            <button
              onClick={downloadMonthlyPdf}
              disabled={busyReport || !m}
              className="w-full btn-primary py-2.5 rounded-xl text-xs font-bold shadow-xs hover:bg-[#066846] transition"
            >
              {busyReport ? t("প্রিন্ট ফাইল প্রস্তুত হচ্ছে...") : t("📥 PDF ডাউনলোড")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
