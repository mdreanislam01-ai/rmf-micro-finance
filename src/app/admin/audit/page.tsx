"use client";
import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";
import Link from "next/link";

const ACTION_LABEL: Record<string, string> = {
  LOAN_CREATE: "লোন প্রদান",
  LOAN_EDIT: "লোন সম্পাদনা",
  LOAN_DELETE: "লোন মুছে ফেলা",
  PAYMENT_CREATE: "কিস্তি গ্রহণ",
  COLLECTION_CREATE: "কালেকশন",
  LOGIN: "লগইন",
};

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [action, setAction] = useState("");
  const [q, setQ] = useState("");

  const load = () => {
    const params = new URLSearchParams();
    if (action) params.set("action", action);
    if (q) params.set("q", q);
    fetch(`/api/admin/audit?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.logs) {
          setLogs(d.logs);
          setErr("");
        }
      })
      .catch((e) => console.warn(e));
  };

  useEffect(load, [action]);

  return (
    <div className="space-y-4 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/settings"
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("অডিট / অ্যাক্টিভিটি লগ")}</h1>
            <p className="text-xs text-[#789089]">{t("কে কখন কী করেছে — জবাবদিহিতা ও সুরক্ষার জন্য")}</p>
          </div>
        </div>
      </div>

      {err && <div className="p-3.5 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-xs font-bold text-[#b82e2e]">⚠️ {err}</div>}

      <div className="flex flex-wrap gap-2">
        <select className="input max-w-[200px]" value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">{t("সব অ্যাকশন")}</option>
          {Object.entries(ACTION_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{t(v)}</option>
          ))}
        </select>
        <input className="input flex-1 min-w-[180px]" placeholder={t("🔍 নাম / বিস্তারিত / আইডি খুঁজুন...")} value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="btn-ghost text-xs font-bold">{t("🔄 রিফ্রেশ")}</button>
      </div>

      <div className="bg-white rounded-3xl border border-[#e4eee9] p-0 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f6faf8] border-b border-[#e4eee9]">
              <tr>
                <th className="p-3 text-left font-extrabold text-[#17352d]">{t("সময়")}</th>
                <th className="p-3 text-left font-extrabold text-[#17352d]">{t("কে")}</th>
                <th className="p-3 text-left font-extrabold text-[#17352d]">{t("রোল")}</th>
                <th className="p-3 text-left font-extrabold text-[#17352d]">{t("অ্যাকশন")}</th>
                <th className="p-3 text-left font-extrabold text-[#17352d]">{t("বিস্তারিত")}</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#789089]">
                    {t("কোনো লগ পাওয়া যায়নি")}
                  </td>
                </tr>
              ) : (
                logs.map((l: any) => (
                  <tr key={l.id} className="border-t border-[#f0f5f3] hover:bg-[#f6faf8]">
                    <td className="p-3 text-slate-500 whitespace-nowrap">
                      {new Date(l.createdAt || Date.now()).toLocaleString("bn-BD")}
                    </td>
                    <td className="p-3 font-extrabold text-[#17352d]">{l.actor || "—"}</td>
                    <td className="p-3 text-slate-500">{l.actorRole || "—"}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 rounded-lg bg-[#eaf8f2] text-[#087f55] font-bold text-[10px]">
                        {t(ACTION_LABEL[l.action] || l.action)}
                      </span>
                    </td>
                    <td className="p-3 text-slate-600 max-w-[260px] truncate">{l.detail || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
