"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function TodayDuePage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/today")
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => {});
  }, []);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const dueList = data?.dueList || [
    { name: "রহিমা খাতুন", time: "সকাল 10:00", due: 1000 },
    { name: "মো. করিম", time: "সকাল 10:30", due: 3000 },
    { name: "সাবিনা আক্তার", time: "সকাল 11:00", due: 1000 },
    { name: "আহিম হাসান", time: "সকাল 11:30", due: 1950 },
    { name: "ফাতেমা বেগম", time: "দুপুর 12:00", due: 600 },
  ];

  const totalDueAmount = dueList.reduce((s: number, d: any) => s + (d.due || 0), 0) || 9500;
  const totalOverdueCount = dueList.length || 18;

  function exportRouteReport() {
    const NL = String.fromCharCode(10);
    const head = ["গ্রাহকের নাম", "সময়", "বকেয়া পরিমাণ"].join(",");
    const body = dueList.map((d: any) => [d.name || d.customer?.name, d.time || "আজ", d.due || d.amount].join(",")).join(NL);
    const blob = new Blob([String.fromCharCode(0xfeff) + head + NL + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `route-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="space-y-4">
      {/* Header matching Screen 7 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">আজকের রুট/বকেয়া</h1>
            <p className="text-xs text-[#789089]">ফিল্ড অফিসারের দৈনিক কালেকশন তালিকা</p>
          </div>
        </div>
      </div>

      {/* 2 Summary Cards matching Screen 7 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট বকেয়া গ্রাহক</span>
          <strong className="text-xl font-black text-[#b82e2e] block mt-1">
            {bnOn() ? toBn(String(totalOverdueCount)) : totalOverdueCount} জন
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট বকেয়া</span>
          <strong className="text-xl font-black text-[#17352d] block mt-1">
            {t(totalDueAmount)}
          </strong>
        </div>
      </div>

      {/* Route List matching Screen 7 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          রুট লিস্ট
        </h2>

        <div className="space-y-2">
          {dueList.map((d: any, i: number) => (
            <div
              key={i}
              className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                  {d.name ? d.name[0] : (d.customer?.name ? d.customer.name[0] : "র")}
                </div>
                <div>
                  <strong className="block text-xs font-extrabold text-[#17352d]">
                    {d.name || d.customer?.name}
                  </strong>
                  <small className="text-[10px] text-[#789089]">
                    {d.time || "সকাল 10:00"} • {d.customer?.mobile || "01XXXXXXXXX"}
                  </small>
                </div>
              </div>

              <strong className="text-xs font-black text-[#b82e2e]">
                {t(d.due || d.amount || 1000)}
              </strong>
            </div>
          ))}
        </div>
      </div>

      {/* Export Button */}
      <button
        onClick={exportRouteReport}
        className="w-full btn-primary py-3.5 rounded-2xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2"
      >
        <span>📊</span>
        <span>রুট রিপোর্ট এক্সপোর্ট করুন</span>
      </button>
    </div>
  );
}
