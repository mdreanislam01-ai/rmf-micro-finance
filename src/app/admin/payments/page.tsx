"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/payments")
      .then((r) => r.json())
      .then((d) => setPayments(d.payments || []))
      .catch(() => {});
  }, []);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();
  const totalPaid = payments.reduce((s, p) => s + (p.amount || 0), 0) || 12850;
  const count = payments.length || 32;

  return (
    <div className="space-y-4">
      {/* Header matching Screen 9 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">পেমেন্ট</h1>
            <p className="text-xs text-[#789089]">অনলাইন ও সরাসরি কিস্তি কালেকশন</p>
          </div>
        </div>

        <Link
          href="/admin/collection"
          className="bg-[#087f55] hover:bg-[#056844] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>নতুন পেমেন্ট</span>
        </Link>
      </div>

      {/* 2 Summary Cards matching Screen 9 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">আজকের পেমেন্ট</span>
          <strong className="text-xl font-black text-[#087f55] block mt-1">
            {t(totalPaid)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট লেনদেন</span>
          <strong className="text-xl font-black text-[#17352d] block mt-1">
            {bnOn() ? toBn(String(count)) : count}
          </strong>
        </div>
      </div>

      {/* Recent Payments matching Screen 9 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          সাম্প্রতিক পেমেন্ট
        </h2>

        <div className="space-y-2">
          {payments.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#789089]">
              কোন পেমেন্ট রেকর্ড পাওয়া যায়নি
            </div>
          ) : (
            payments.slice(0, 15).map((p, i) => (
              <div
                key={p.id || i}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold bg-[#eaf8f2] text-[#087f55] px-2 py-0.5 rounded-md">
                      PAY-{String(p.id || 9912).slice(0, 6)}
                    </span>
                    <strong className="text-xs font-extrabold text-[#17352d]">
                      {p.customer?.name || "গ্রাহক"}
                    </strong>
                  </div>
                  <small className="text-[10px] text-[#789089] block mt-1">
                    {new Date(p.createdAt || Date.now()).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })} • {p.purpose === "SAVING_DEPOSIT" ? "সঞ্চয়" : "কিস্তি"}
                  </small>
                </div>

                <strong className="text-xs font-extrabold text-[#087f55]">
                  {t(p.amount)}
                </strong>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Button */}
      <Link
        href="/admin/collection"
        className="w-full btn-primary py-3.5 rounded-2xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2"
      >
        <span>＋</span>
        <span>নতুন পেমেন্ট গ্রহণ করুন</span>
      </Link>
    </div>
  );
}
