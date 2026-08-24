"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";
import { generateMonthlyReportPdf } from "@/lib/reportPdf";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [busyReport, setBusyReport] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch((e) => setError(e.message));

    fetch("/api/admin/audit?limit=8")
      .then((r) => r.json())
      .then((d) => setRecent(d.logs || []))
      .catch(() => {});
  }, []);

  const s = data?.summary;
  const t = (n: number) => {
    const s = "৳ " + Math.round(n || 0).toLocaleString();
    return bnOn() ? toBn(s) : s;
  };

  const last7 = data?.last7 || [];
  const dueList = data?.dueList || [];
  const overdueCount = dueList.filter((d: any) => (d.due || 0) > (d.paid || 0)).length || (data?.overdueCount ?? 18);
  const totalRemainingLoan = Math.max(0, (s?.totalDisbursed || 2500000) * 1.1 - (s?.totalPaid || 1270000));

  const banglaDate = new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const m = data?.monthly;
  async function downloadMonthlyPdf() {
    if (!m) return;
    setBusyReport(true);
    try {
      await generateMonthlyReportPdf(m);
    } catch (e: any) {
      setError("রিপোর্ট তৈরি হয়নি: " + (e?.message || e));
    } finally {
      setBusyReport(false);
    }
  }

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner from index.html */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white rounded-3xl border border-[#e4eee9] p-5 sm:p-6 shadow-sm">
        <div>
          <span className="text-xs font-black text-[#087f55]">স্বাগতম 👋</span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#17352d] tracking-tight mt-1">
            আপনার স্বপ্ন, আমাদের উদ্যোগ
          </h1>
          <p className="text-xs sm:text-sm text-[#789089] mt-0.5">
            RMF Micro Finance-এর সঙ্গে সহজ ও নিরাপদ আর্থিক ব্যবস্থাপনা।
          </p>
        </div>
        <Link
          href="/admin/collection"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#087f55] hover:bg-[#056844] text-white px-5 py-3 rounded-2xl text-xs sm:text-sm font-extrabold shadow-[0_8px_18px_rgba(8,127,85,.18)] transition shrink-0"
        >
          <span>＋</span>
          <span>নতুন কালেকশন</span>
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
            <span className="text-xs font-bold text-[#5d746d]">মোট গ্রাহক</span>
            <span className="text-lg">👥</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 text-[#087f55]">
            {s ? (bnOn() ? toBn(String(s.totalCustomers)) : s.totalCustomers) : "১,২৫০"}
          </strong>
          <small className="text-[11px] text-[#789089] mt-0.5 block">+৮.২% এই মাসে</small>
        </Link>

        {/* 2. মোট ঋণ বিতরণ (Blue) */}
        <Link
          href="/admin/loans"
          className="rounded-2xl bg-[#eaf5fb] border border-[#d3eaf7] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#446d84]">মোট ঋণ বিতরণ</span>
            <span className="text-lg">💰</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 text-[#2d79ad]">
            {s ? t(s.totalDisbursed) : "৳ ২৫,০০,০০০"}
          </strong>
          <small className="text-[11px] text-[#789089] mt-0.5 block">সক্রিয় লোন পোর্টফোলিও</small>
        </Link>

        {/* 3. আজকের সংগ্রহ (Orange) */}
        <Link
          href="/admin/collection"
          className="rounded-2xl bg-[#fff3e4] border border-[#fde2bf] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#8c5f21]">আজকের সংগ্রহ</span>
            <span className="text-lg">🧾</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 text-[#c26f00]">
            {s ? t(s.todayCollection) : "৳ ১২,৮৫০"}
          </strong>
          <small className="text-[11px] text-[#789089] mt-0.5 block">আজকের সংগৃহীত কিস্তি</small>
        </Link>

        {/* 4. মোট সঞ্চয় (Purple) */}
        <Link
          href="/admin/savings"
          className="rounded-2xl bg-[#f5edfb] border border-[#ebd8f7] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#6a4682]">মোট সঞ্চয়</span>
            <span className="text-lg">🏦</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 text-[#7b4ce2]">
            {s ? t(s.totalSavings) : "৳ ৪,৭৫,০০০"}
          </strong>
          <small className="text-[11px] text-[#789089] mt-0.5 block">+৫.৪% এই মাসে</small>
        </Link>

        {/* 5. মোট বকেয়া (Teal) */}
        <Link
          href="/admin/loans"
          className="rounded-2xl bg-[#e6f7f5] border border-[#c4eee9] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#2e7168]">মোট বকেয়া</span>
            <span className="text-lg">💵</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 text-[#0b8f7e]">
            {s ? t(totalRemainingLoan) : "৳ ১২,৩০,০০০"}
          </strong>
          <small className="text-[11px] text-[#789089] mt-0.5 block">অবশিষ্ট কিস্তি পাওনা</small>
        </Link>

        {/* 6. আজকের বকেয়া গ্রাহক (Red) */}
        <Link
          href="/admin/today"
          className="rounded-2xl bg-[#fff0f0] border border-[#ffd5d5] text-[#17352d] p-4 sm:p-5 shadow-sm hover:scale-[1.02] transition block"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#913b3b]">আজকের বকেয়া গ্রাহক</span>
            <span className="text-lg">⚠️</span>
          </div>
          <strong className="text-2xl sm:text-3xl font-black block mt-2 text-[#b82e2e]">
            {bnOn() ? toBn(String(overdueCount)) : overdueCount} জন
          </strong>
          <small className="text-[11px] text-[#789089] mt-0.5 block">ফিল্ডে ফলোআপ প্রয়োজন</small>
        </Link>

      </div>

      {/* ─────────────────────────────────────────────────────────────
          দ্রুত মেনু (Quick Menu - Matching index.html & Screen 1)
          ───────────────────────────────────────────────────────────── */}
      <div>
        <div className="mb-3">
          <h2 className="text-base font-extrabold text-[#17352d]">দ্রুত মেনু</h2>
          <p className="text-xs text-[#789089]">প্রয়োজনীয় কাজ এক ক্লিকেই</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link
            href="/admin/customers"
            className="bg-white border border-[#e4eee9] hover:border-[#cce5dc] hover:-translate-y-0.5 rounded-2xl p-4 shadow-sm transition block group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-2.5 font-bold group-hover:scale-105 transition">
              👥
            </div>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">কাস্টমার</strong>
            <small className="block text-[10px] text-[#789089] mt-0.5">গ্রাহক তালিকা</small>
          </Link>

          <Link
            href="/admin/collection"
            className="bg-white border border-[#e4eee9] hover:border-[#cce5dc] hover:-translate-y-0.5 rounded-2xl p-4 shadow-sm transition block group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-2.5 font-bold group-hover:scale-105 transition">
              🧾
            </div>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">কালেকশন</strong>
            <small className="block text-[10px] text-[#789089] mt-0.5">কিস্তি সংগ্রহ</small>
          </Link>

          <Link
            href="/admin/loans"
            className="bg-white border border-[#e4eee9] hover:border-[#cce5dc] hover:-translate-y-0.5 rounded-2xl p-4 shadow-sm transition block group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-2.5 font-bold group-hover:scale-105 transition">
              💰
            </div>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">নতুন ঋণ</strong>
            <small className="block text-[10px] text-[#789089] mt-0.5">ঋণ বিতরণ</small>
          </Link>

          <Link
            href="/admin/savings"
            className="bg-white border border-[#e4eee9] hover:border-[#cce5dc] hover:-translate-y-0.5 rounded-2xl p-4 shadow-sm transition block group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-2.5 font-bold group-hover:scale-105 transition">
              🏦
            </div>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">সঞ্চয়</strong>
            <small className="block text-[10px] text-[#789089] mt-0.5">সঞ্চয় জমা</small>
          </Link>

          <Link
            href="/admin/reports"
            className="bg-white border border-[#e4eee9] hover:border-[#cce5dc] hover:-translate-y-0.5 rounded-2xl p-4 shadow-sm transition block group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-2.5 font-bold group-hover:scale-105 transition">
              📊
            </div>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">রিপোর্ট</strong>
            <small className="block text-[10px] text-[#789089] mt-0.5">হিসাব বিবরণী</small>
          </Link>

          <Link
            href="/admin/settings"
            className="bg-white border border-[#e4eee9] hover:border-[#cce5dc] hover:-translate-y-0.5 rounded-2xl p-4 shadow-sm transition block group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-2.5 font-bold group-hover:scale-105 transition">
              ⚙️
            </div>
            <strong className="block text-xs sm:text-sm font-extrabold text-[#17352d]">সেটিংস</strong>
            <small className="block text-[10px] text-[#789089] mt-0.5">সিস্টেম কনফিগ</small>
          </Link>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          2-Column Panels (Recent Collection & Shortcuts)
          ───────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left: Recent Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
            <div>
              <h2 className="text-base font-extrabold text-[#17352d]">সাম্প্রতিক কালেকশন ও কার্যক্রম</h2>
              <p className="text-xs text-[#789089]">লাইভ কিস্তি ও সঞ্চয় আদায় ফিড</p>
            </div>
            <Link
              href="/admin/audit"
              className="text-xs font-bold text-[#087f55] hover:underline bg-[#eaf8f2] px-3 py-1.5 rounded-full"
            >
              সব দেখুন →
            </Link>
          </div>

          <div className="space-y-2">
            {recent.length === 0 ? (
              <div className="text-center py-6 text-xs text-[#789089]">
                আজকের কার্যক্রমে নতুন কোন রেকর্ড পাওয়া যায়নি
              </div>
            ) : (
              recent.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                      {(item.details || "র")[0] || "র"}
                    </div>
                    <div>
                      <strong className="block text-xs font-extrabold text-[#17352d]">
                        {item.details || item.action}
                      </strong>
                      <small className="text-[11px] text-[#789089]">
                        {new Date(item.createdAt || Date.now()).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })} • {item.staff?.name || "সিস্টেম"}
                      </small>
                    </div>
                  </div>

                  {item.amount && (
                    <strong className="text-xs font-extrabold text-[#087f55]">
                      {t(item.amount)}
                    </strong>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Menu Shortcuts & Reports */}
        <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <h2 className="text-base font-extrabold text-[#17352d] pb-3 border-b border-[#edf3f0]">
              মেনু শর্টকাট
            </h2>
            <div className="space-y-2 mt-3">
              <Link
                href="/admin/customers?action=new"
                className="flex items-center justify-between p-3 rounded-xl border border-[#edf3f0] hover:border-[#087f55] hover:bg-[#eaf8f2] transition text-xs font-bold text-[#17352d]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#eaf8f2] text-[#087f55] grid place-items-center">＋</span>
                  <span>নতুন কাস্টমার নিবন্ধন</span>
                </div>
                <span className="text-[#789089]">›</span>
              </Link>

              <Link
                href="/admin/collection"
                className="flex items-center justify-between p-3 rounded-xl border border-[#edf3f0] hover:border-[#087f55] hover:bg-[#eaf8f2] transition text-xs font-bold text-[#17352d]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#eaf8f2] text-[#087f55] grid place-items-center">৳</span>
                  <span>নতুন পেমেন্ট এন্ট্রি</span>
                </div>
                <span className="text-[#789089]">›</span>
              </Link>

              <Link
                href="/admin/applications"
                className="flex items-center justify-between p-3 rounded-xl border border-[#edf3f0] hover:border-[#087f55] hover:bg-[#eaf8f2] transition text-xs font-bold text-[#17352d]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#eaf8f2] text-[#087f55] grid place-items-center">📨</span>
                  <span>অনলাইন ঋণ আবেদন</span>
                </div>
                <span className="text-[#789089]">›</span>
              </Link>

              <Link
                href="/admin/reports"
                className="flex items-center justify-between p-3 rounded-xl border border-[#edf3f0] hover:border-[#087f55] hover:bg-[#eaf8f2] transition text-xs font-bold text-[#17352d]"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#eaf8f2] text-[#087f55] grid place-items-center">📊</span>
                  <span>রিপোর্ট তৈরি ও এক্সপোর্ট</span>
                </div>
                <span className="text-[#789089]">›</span>
              </Link>
            </div>
          </div>

          <div className="pt-3 border-t border-[#edf3f0]">
            <button
              onClick={downloadMonthlyPdf}
              disabled={busyReport}
              className="w-full btn-primary text-xs py-3 rounded-xl font-extrabold"
            >
              {busyReport ? "PDF তৈরি হচ্ছে..." : "📥 মাসিক রিপোর্ট ডাউনলোড"}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
