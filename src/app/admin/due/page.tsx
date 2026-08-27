"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

/** বকেয়ার বিস্তারিত রিপোর্ট — কে কে বকেয়া রেখেছে, কার কত টাকা বকেয়া */
export default function DueReport() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/stats").then((r) => r.json()).then(setData);
  }, []);

  const list = data?.dueList || [];
  const total = list.reduce((s: number, d: any) => s + d.due, 0);
  const money = (n: number) => "৳ " + (n || 0).toLocaleString();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">{t("⚠️ বকেয়া রিপোর্ট")}</h1>
        <Link href="/admin" className="btn-ghost text-sm">{t("← ড্যাশবোর্ড")}</Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="card">
          <div className="text-xs font-bold text-slate-500">{t("মোট বকেয়া")}</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">{money(total)}</div>
        </div>
        <div className="card">
          <div className="text-xs font-bold text-slate-500">{t("বকেয়া কাস্টমার")}</div>
          <div className="text-2xl font-extrabold mt-1">{new Set(list.map((d: any) => d.customerId)).size} {t("জন")}</div>
        </div>
        <div className="card">
          <div className="text-xs font-bold text-slate-500">{t("বকেয়া লোন")}</div>
          <div className="text-2xl font-extrabold mt-1">{list.length}{t("টি")}</div>
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="th">{t("কাস্টমার")}</th>
                <th className="th">{t("মোবাইল")}</th>
                <th className="th">{t("মূল লোন")}</th>
                <th className="th">{t("মোট প্রাপ্য")}</th>
                <th className="th">{t("পরিশোধিত")}</th>
                <th className="th">{t("বকেয়া")}</th>
                <th className="th">{t("বাকি কিস্তি")}</th>
                <th className="th">{t("অ্যাকশন")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((d: any) => (
                <tr key={d.loanId} className="border-t border-slate-100 hover:bg-red-50/40">
                  <td className="td font-semibold">{d.customerName}</td>
                  <td className="td">{d.mobile}</td>
                  <td className="td">{money(d.principal)}</td>
                  <td className="td">{money(d.totalReceivable)}</td>
                  <td className="td text-emerald-600">{money(d.paid)}</td>
                  <td className="td font-bold text-red-600">{money(d.due)}</td>
                  <td className="td">{d.installmentsLeft}{t("টি")} (৳{d.installmentAmount}/{t("কিস্তি")})</td>
                  <td className="td">
                    <Link href={`/admin/customers/${d.customerId}`} className="text-brand-700 font-semibold hover:underline">
                      {t("প্রোফাইল →")}
                    </Link>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan={8} className="td text-center py-8 text-slate-400">{t("🎉 কোনো বকেয়া নেই!")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
