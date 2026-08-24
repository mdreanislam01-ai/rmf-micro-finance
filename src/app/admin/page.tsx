"use client";

import Link from "next/link";
import { useEffect, useState, useMemo } from "react";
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
  const overdueCount = dueList.filter((d: any) => (d.due || 0) > (d.paid || 0)).length || (data?.overdueCount ?? 0);
  const totalRemainingLoan = Math.max(0, (s?.totalDisbursed || 0) * 1.1 - (s?.totalPaid || 0));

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

  function downloadMonthlyCSV() {
    if (!m) return;
    const NL = String.fromCharCode(10);
    const esc = (v: any) => {
      const s = String(v == null ? "" : v).replace(/"/g, '""');
      return /[",]/.test(s) ? '"' + s + '"' : s;
    };
    const head = ["তারিখ", "লোন কিস্তি", "সঞ্চয়", "মোট"].join(",");
    const body = (m.daily || [])
      .map((d: any) => [d.date, d.loan, d.saving, d.loan + d.saving].map(esc).join(","))
      .join(NL);
    const summary = [
      "",
      "মোট আদায়," + m.totalCollection,
      "লোন প্রদান," + m.disbursed,
      "সঞ্চয় জমা," + m.savingsDeposit,
      "নতুন কাস্টমার," + m.newCustomers,
    ].join(NL);
    const blob = new Blob([String.fromCharCode(0xfeff) + head + NL + body + NL + summary], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monthly-report-${m.monthLabel || "current"}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      
      {/* Top Header matching Screen 5 Mockup */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#103c32]">ড্যাশবোর্ড</h1>
          <p className="text-xs font-semibold text-[#70827d]">সামগ্রিক আর্থিক পরিসংখ্যান</p>
        </div>

        <div className="flex items-center gap-2 bg-[#e9f8f1] border border-[#bce8d2] text-[#087f5b] px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xs">
          <span>📅</span>
          <span>{banglaDate}</span>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold">
          ⚠️ {error}
        </div>
      )}

      {!data && !error && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 animate-pulse">
          <div className="h-28 bg-white/70 rounded-2xl" />
          <div className="h-28 bg-white/70 rounded-2xl" />
          <div className="h-28 bg-white/70 rounded-2xl" />
          <div className="h-28 bg-white/70 rounded-2xl" />
          <div className="h-28 bg-white/70 rounded-2xl" />
          <div className="h-28 bg-white/70 rounded-2xl" />
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          6 Colorful Metric Tiles - Matching Screen 5 Mockup
          ───────────────────────────────────────────────────────────── */}
      {s && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            
            {/* Tile 1: মোট গ্রাহক (Green) */}
            <Link
              href="/admin/customers"
              className="rounded-[22px] bg-[#087f5b] text-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(8,127,91,.25)] hover:scale-[1.02] transition block"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center text-xl mb-3">
                👥
              </div>
              <span className="text-xs font-bold text-emerald-100 block">মোট গ্রাহক</span>
              <strong className="text-2xl sm:text-3xl font-black block mt-0.5">
                {bnOn() ? toBn(String(s.totalCustomers || 0)) : s.totalCustomers || 0}
              </strong>
            </Link>

            {/* Tile 2: মোট ঋণ বিতরণ (Blue) */}
            <Link
              href="/admin/loans"
              className="rounded-[22px] bg-[#2d7ff9] text-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(45,127,249,.25)] hover:scale-[1.02] transition block"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center text-xl mb-3">
                💰
              </div>
              <span className="text-xs font-bold text-blue-100 block">মোট ঋণ বিতরণ</span>
              <strong className="text-2xl sm:text-3xl font-black block mt-0.5">
                {t(s.totalDisbursed || 0)}
              </strong>
            </Link>

            {/* Tile 3: আজকের সংগ্রহ (Orange) */}
            <Link
              href="/admin/collection"
              className="rounded-[22px] bg-[#f39a2f] text-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(243,154,47,.25)] hover:scale-[1.02] transition block"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center text-xl mb-3">
                🧾
              </div>
              <span className="text-xs font-bold text-amber-100 block">আজকের সংগ্রহ</span>
              <strong className="text-2xl sm:text-3xl font-black block mt-0.5">
                {t(s.todayCollection || 0)}
              </strong>
            </Link>

            {/* Tile 4: মোট সঞ্চয় (Purple) */}
            <Link
              href="/admin/savings"
              className="rounded-[22px] bg-[#7b4ce2] text-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(123,76,226,.25)] hover:scale-[1.02] transition block"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center text-xl mb-3">
                🏦
              </div>
              <span className="text-xs font-bold text-purple-100 block">মোট সঞ্চয়</span>
              <strong className="text-2xl sm:text-3xl font-black block mt-0.5">
                {t(s.totalSavings || 0)}
              </strong>
            </Link>

            {/* Tile 5: মোট বাকি ঋণ (Teal) */}
            <Link
              href="/admin/loans"
              className="rounded-[22px] bg-[#0284c7] text-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(2,132,199,.25)] hover:scale-[1.02] transition block"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center text-xl mb-3">
                💵
              </div>
              <span className="text-xs font-bold text-cyan-100 block">মোট বাকি ঋণ</span>
              <strong className="text-2xl sm:text-3xl font-black block mt-0.5">
                {t(totalRemainingLoan)}
              </strong>
            </Link>

            {/* Tile 6: আজকের বকেয়া গ্রাহক (Red) */}
            <Link
              href="/admin/today"
              className="rounded-[22px] bg-[#e65a5a] text-white p-4 sm:p-5 shadow-[0_6px_20px_rgba(230,90,90,.25)] hover:scale-[1.02] transition block"
            >
              <div className="w-10 h-10 rounded-xl bg-white/20 grid place-items-center text-xl mb-3">
                ⚠️
              </div>
              <span className="text-xs font-bold text-red-100 block">আজকের বকেয়া গ্রাহক</span>
              <strong className="text-2xl sm:text-3xl font-black block mt-0.5">
                {bnOn() ? toBn(String(overdueCount)) : overdueCount} জন
              </strong>
            </Link>

          </div>

          {/* ─────────────────────────────────────────────────────────────
              সর্বশেষ কার্যক্রম (Recent Activities) - Matching Screen 5 Mockup
              ───────────────────────────────────────────────────────────── */}
          <div className="bg-white rounded-[24px] border border-[#dceae5] p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <div>
                <h3 className="text-base font-extrabold text-[#103c32]">সর্বশেষ কার্যক্রম</h3>
                <p className="text-xs text-[#70827d]">আজকের কিস্তি, সঞ্চয় ও আবেদন এন্ট্রি</p>
              </div>
              <Link
                href="/admin/audit"
                className="text-xs font-bold text-[#087f5b] hover:underline bg-[#e9f8f1] px-3 py-1.5 rounded-full"
              >
                সব দেখুন →
              </Link>
            </div>

            <div className="space-y-2">
              {recent.length === 0 ? (
                <div className="text-center py-6 text-xs text-[#70827d]">
                  আজকের কার্যক্রমে নতুন কোন রেকর্ড পাওয়া যায়নি
                </div>
              ) : (
                recent.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#f4faf7] border border-[#dceae5]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#e9f8f1] grid place-items-center text-lg text-[#087f5b] shrink-0">
                        {item.action?.includes("SAVING") ? "🏦" : item.action?.includes("LOAN") ? "💰" : "👤"}
                      </div>
                      <div>
                        <strong className="block text-xs font-bold text-[#173b34]">
                          {item.details || item.action}
                        </strong>
                        <small className="text-[11px] text-[#70827d]">
                          {new Date(item.createdAt).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })} • {item.staff?.name || "সিস্টেম"}
                        </small>
                      </div>
                    </div>

                    {item.amount && (
                      <strong className="text-xs font-extrabold text-[#087f5b]">
                        {t(item.amount)}
                      </strong>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Weekly Trend Chart + Monthly Report Downloads */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            
            {/* 7 Days Bar Chart */}
            <div className="lg:col-span-2 bg-white rounded-[24px] border border-[#dceae5] p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-extrabold text-[#103c32]">📈 গত ৭ দিনের কালেকশন</h3>
                  <p className="text-xs text-[#70827d]">লোন কিস্তি + সঞ্চয় আদায়</p>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 items-end h-40 pt-4">
                {last7.map((x: any, i: number) => {
                  const total = (x.loan || 0) + (x.saving || 0);
                  const maxBar = Math.max(1, ...last7.map((item: any) => (item.loan || 0) + (item.saving || 0)));
                  const pct = Math.min(100, Math.round((total / maxBar) * 100));

                  return (
                    <div key={i} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-bold text-[#087f5b]">
                        {t(total)}
                      </span>
                      <div className="w-full bg-[#f4faf7] rounded-xl overflow-hidden h-24 flex flex-col justify-end">
                        <div
                          style={{ height: `${Math.max(10, pct)}%` }}
                          className="w-full bg-gradient-to-t from-[#087f5b] to-[#0b9b68] rounded-t-lg transition-all duration-300"
                        />
                      </div>
                      <span className="text-[10px] font-semibold text-[#70827d]">
                        {x.date}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Monthly Report Card */}
            <div className="bg-white rounded-[24px] border border-[#dceae5] p-5 shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">📊</span>
                  <h3 className="text-sm font-extrabold text-[#103c32]">মাসিক সারাংশ রিপোর্ট</h3>
                </div>
                <p className="text-xs text-[#70827d] leading-relaxed">
                  বর্তমান মাসের কালেকশন, লোন বিতরণ, খরচ ও সঞ্চয় ব্যালেন্সের পূর্ণাঙ্গ হিসাব।
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#edf3f0]">
                <button
                  onClick={downloadMonthlyPdf}
                  disabled={busyReport}
                  className="w-full btn-primary text-xs py-3"
                >
                  {busyReport ? "PDF তৈরি হচ্ছে..." : "📥 PDF মাসিক রিপোর্ট ডাউনলোড"}
                </button>
                <button
                  onClick={downloadMonthlyCSV}
                  className="w-full btn-outline text-xs py-2.5"
                >
                  📊 Excel/CSV এক্সপোর্ট
                </button>
              </div>
            </div>

          </div>

        </>
      )}

    </div>
  );
}
