"use client";
import { t, getLang } from "@/lib/i18n";

import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";
import { generateMonthlyReportPdf } from "@/lib/reportPdf";

function activityMeta(action: string) {
  const a = (action || "").toUpperCase();
  if (a.includes("CUSTOMER") || a.includes("REGISTER"))
    return { label: t("নতুন গ্রাহক যুক্ত"), cls: "text-[#087f55] bg-[#eaf8f2]" };
  if (a.includes("LOAN_CREATE") || a === "LOAN_CREATE")
    return { label: t("ঋণ বিতরণ"), cls: "text-[#1c6fa6] bg-[#e8f3fb]" };
  if (a.includes("PAYMENT") || a.includes("COLLECTION"))
    return { label: t("কিস্তি গ্রহণ"), cls: "text-[#6d28d9] bg-[#f5f3ff]" };
  if (a.includes("EDIT") || a.includes("UPDATE") || a.includes("LOAN_EDIT"))
    return { label: t("তথ্য আপডেট"), cls: "text-[#c25e00] bg-[#fff7ed]" };
  if (a.includes("DUE"))
    return { label: t("বকেয়া চেক করা"), cls: "text-[#b82e2e] bg-[#fef2f2]" };
  if (a === "LOGIN")
    return { label: t("লগইন"), cls: "text-[#5f7770] bg-[#f3f6f5]" };
  if (a.includes("DELETE"))
    return { label: t("মুছে ফেলা"), cls: "text-[#b82e2e] bg-[#fef2f2]" };
  return { label: t(action || "কার্যক্রম"), cls: "text-[#5f7770] bg-[#f3f6f5]" };
}

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [busyReport, setBusyReport] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);
  const [showAllRecent, setShowAllRecent] = useState(false);

  useEffect(() => {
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

  const dueList = data?.dueList || [];
  const overdueCount =
    s?.dueCustomers ?? dueList.filter((d: any) => (d.due || 0) > 0).length;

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

  const n = (v: any) => (bnOn() ? toBn(v ?? 0) : v ?? 0);

  return (
    <div className="space-y-3.5 pb-2">
      <section className="relative overflow-hidden rounded-[22px] border border-[#d9e9e3] bg-gradient-to-br from-white to-[#edf9f4] p-5 shadow-[0_5px_18px_rgba(20,80,65,.08)]">
        <div className="relative z-[1] max-w-[70%]">
          <div className="text-[13px] font-extrabold text-[#07875f]">{t("স্বাগতম 👋")}</div>
          <h1 className="mt-1.5 text-[26px] font-black leading-tight text-[#17352d]">
            {t("আপনার স্বপ্ন, আমাদের উদ্যোগ")}
          </h1>
          <p className="mt-1.5 text-[13px] leading-snug text-[#74857f]">
            {t("RMF Micro Finance-এর সঙ্গে সহজ ও নিরাপদ আর্থিক ব্যবস্থাপনা।")}
          </p>
          <Link
            href="/admin/customers"
            className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#07875f] px-4 py-2.5 text-[13px] font-extrabold text-white shadow-[0_8px_18px_rgba(8,127,85,.18)]"
          >
            <span>＋</span>
            <span>{t("নতুন কাস্টমার")}</span>
          </Link>
        </div>
        <svg
          className="pointer-events-none absolute right-1 bottom-1 h-[108px] w-[124px] opacity-95"
          viewBox="0 0 160 140"
          fill="none"
          aria-hidden
        >
          <path d="M18 118h124" stroke="#b7d9cc" strokeWidth="4" strokeLinecap="round" />
          <rect x="38" y="58" width="84" height="58" rx="8" fill="#e7f6ef" stroke="#9dcebb" strokeWidth="3" />
          <path d="M30 62l50-28 50 28" stroke="#07875f" strokeWidth="5" strokeLinejoin="round" fill="#c9eedd" />
          <rect x="68" y="78" width="24" height="38" rx="4" fill="#07875f" />
          <rect x="48" y="78" width="14" height="14" rx="3" fill="#fff" stroke="#9dcebb" />
          <rect x="98" y="78" width="14" height="14" rx="3" fill="#fff" stroke="#9dcebb" />
          <circle cx="128" cy="48" r="14" fill="#d9f3e6" />
          <path d="M128 34c10 10 10 18 0 28" stroke="#07875f" strokeWidth="3" fill="none" />
        </svg>
      </section>

      {error && (
        <div className="p-4 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold">
          ⚠️ {error}
        </div>
      )}

      <section className="grid grid-cols-3 gap-2.5">
        <Link href="/admin/customers" className="rounded-[17px] border border-[#dfebe7] bg-white p-3 shadow-[0_3px_10px_rgba(20,70,58,.05)] min-h-[118px]">
          <div className="text-[18px]">👥</div>
          <div className="mt-1.5 text-[11px] text-[#667873] leading-tight">{t("মোট গ্রাহক")}</div>
          <div className="mt-1.5 text-[20px] font-black text-[#07875f]">{n(s?.totalCustomers)}</div>
          <div className="mt-0.5 text-[9px] text-[#788883] leading-tight">{t("নিবন্ধিত গ্রাহক")}</div>
        </Link>
        <Link href="/admin/loans" className="rounded-[17px] border border-[#dfebe7] bg-[#f0f7ff] p-3 shadow-[0_3px_10px_rgba(20,70,58,.05)] min-h-[118px]">
          <div className="text-[18px]">💰</div>
          <div className="mt-1.5 text-[11px] text-[#667873] leading-tight">{t("মোট ঋণ বিতরণ")}</div>
          <div className="mt-1.5 text-[18px] font-black text-[#1769a8] leading-tight">{money(s?.totalDisbursed ?? 0)}</div>
          <div className="mt-0.5 text-[9px] text-[#788883] leading-tight">{t("সক্রিয় লোন পোর্টফোলিও")}</div>
        </Link>
        <Link href="/admin/collection" className="rounded-[17px] border border-[#dfebe7] bg-[#fff7ed] p-3 shadow-[0_3px_10px_rgba(20,70,58,.05)] min-h-[118px]">
          <div className="text-[18px]">🧾</div>
          <div className="mt-1.5 text-[11px] text-[#667873] leading-tight">{t("আজকের সংগ্রহ")}</div>
          <div className="mt-1.5 text-[18px] font-black text-[#bd6900] leading-tight">{money(s?.todayCollection ?? 0)}</div>
          <div className="mt-0.5 text-[9px] text-[#788883] leading-tight">{t("আজকের সংগৃহীত কিস্তি")}</div>
        </Link>
        <Link href="/admin/savings" className="rounded-[17px] border border-[#dfebe7] bg-[#f5f0ff] p-3 shadow-[0_3px_10px_rgba(20,70,58,.05)] min-h-[118px]">
          <div className="text-[18px]">🏦</div>
          <div className="mt-1.5 text-[11px] text-[#667873] leading-tight">{t("মোট সঞ্চয়")}</div>
          <div className="mt-1.5 text-[18px] font-black text-[#6331cc] leading-tight">{money(s?.totalSavings ?? 0)}</div>
          <div className="mt-0.5 text-[9px] text-[#788883] leading-tight">{t("মোট সঞ্চয় ব্যালেন্স")}</div>
        </Link>
        <Link href="/admin/today" className="rounded-[17px] border border-[#dfebe7] bg-[#eef9f4] p-3 shadow-[0_3px_10px_rgba(20,70,58,.05)] min-h-[118px]">
          <div className="text-[18px]">💵</div>
          <div className="mt-1.5 text-[11px] text-[#667873] leading-tight">{t("মোট বকেয়া")}</div>
          <div className="mt-1.5 text-[18px] font-black text-[#07875f] leading-tight">{money(s?.totalDue ?? 0)}</div>
          <div className="mt-0.5 text-[9px] text-[#788883] leading-tight">{t("অবশিষ্ট কিস্তি পাওনা")}</div>
        </Link>
        <Link href="/admin/today" className="rounded-[17px] border border-[#dfebe7] bg-[#fff0f0] p-3 shadow-[0_3px_10px_rgba(20,70,58,.05)] min-h-[118px]">
          <div className="text-[18px]">⚠️</div>
          <div className="mt-1.5 text-[11px] text-[#667873] leading-tight">{t("আজকের বকেয়া গ্রাহক")}</div>
          <div className="mt-1.5 text-[18px] font-black text-[#bd2929] leading-tight">
            {n(s?.dueCustomers ?? overdueCount)} {t("জন")}
          </div>
          <div className="mt-0.5 text-[9px] text-[#788883] leading-tight">{t("ফলোআপ প্রয়োজন")}</div>
        </Link>
      </section>

      <section className="rounded-[20px] border border-[#dfebe7] bg-white p-4 shadow-[0_3px_12px_rgba(20,70,58,.05)]">
        <h2 className="text-[15px] font-extrabold text-[#17352d]">⚡ {t("দ্রুত অ্যাকশন")}</h2>
        <div className="mt-3 grid grid-cols-4 gap-2">
          <Link href="/admin/customers" className="min-h-[78px] rounded-[13px] border border-[#cfe8dd] bg-[#eef9f4] px-1.5 py-2.5 text-center">
            <span className="block text-[18px] text-[#07875f]">👥</span>
            <strong className="mt-1 block text-[10px] font-extrabold text-[#21473c] leading-tight">{t("গ্রাহক তালিকা")}</strong>
            <small className="block text-[9px] text-[#789089] mt-0.5">
              {n(s?.totalCustomers)} {t("জন")}
            </small>
          </Link>
          <Link href="/admin/loans" className="min-h-[78px] rounded-[13px] border border-[#d3e7f7] bg-[#f0f7ff] px-1.5 py-2.5 text-center">
            <span className="block text-[18px] text-[#1769a8]">💰</span>
            <strong className="mt-1 block text-[10px] font-extrabold text-[#21473c] leading-tight">{t("ঋণ ব্যবস্থাপনা")}</strong>
            <small className="block text-[9px] text-[#789089] mt-0.5">
              {n(s?.totalLoans ?? 0)} {t("ঋণ")}
            </small>
          </Link>
          <Link href="/admin/today" className="min-h-[78px] rounded-[13px] border border-[#ffedd5] bg-[#fff7ed] px-1.5 py-2.5 text-center">
            <span className="block text-[18px] text-[#bd6900]">📍</span>
            <strong className="mt-1 block text-[10px] font-extrabold text-[#21473c] leading-tight">{t("আজকের রুট")}</strong>
            <small className="block text-[9px] text-[#789089] mt-0.5">{t("ফিল্ড ভিজিট")}</small>
          </Link>
          <Link href="/admin/reports" className="min-h-[78px] rounded-[13px] border border-[#ede9fe] bg-[#f5f0ff] px-1.5 py-2.5 text-center">
            <span className="block text-[18px] text-[#6331cc]">📊</span>
            <strong className="mt-1 block text-[10px] font-extrabold text-[#21473c] leading-tight">{t("রিপোর্ট সমূহ")}</strong>
            <small className="block text-[9px] text-[#789089] mt-0.5">{t("PDF ও চার্ট")}</small>
          </Link>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-[15px] border border-[#cfe8dd] bg-[#eef9f4] p-3">
          <div className="min-w-0">
            <div className="text-[12px] font-extrabold text-[#17352d]">{t("মাসিক স্টেটমেন্ট রিপোর্ট")}</div>
            <div className="text-[10px] text-[#78908a] mt-0.5 leading-snug">
              {t("প্রতি মাসের সংগ্রহ, ঋণ বিতরণ ও বকেয়ার বিবরণ।")}
            </div>
          </div>
          <button
            type="button"
            onClick={downloadMonthlyPdf}
            disabled={busyReport || !m}
            className="shrink-0 rounded-full bg-[#07875f] px-3 py-2 text-[11px] font-extrabold text-white disabled:opacity-60"
          >
            {busyReport ? t("প্রিন্ট ফাইল প্রস্তুত হচ্ছে...") : t("📄 PDF ডাউনলোড")}
          </button>
        </div>
      </section>

      <section className="rounded-[20px] border border-[#dfebe7] bg-white p-4 shadow-[0_3px_12px_rgba(20,70,58,.05)]">
        <div className="flex items-center justify-between">
          <h2 className="text-[15px] font-extrabold text-[#17352d]">⏱ {t("সাম্প্রতিক কার্যক্রম")}</h2>
          {recent.length > 1 && (
            <button
              type="button"
              onClick={() => setShowAllRecent((v) => !v)}
              aria-expanded={showAllRecent}
              className="text-[12px] font-bold text-[#07875f]"
            >
              {showAllRecent ? t("কম দেখুন") : t("সব দেখুন →")}
            </button>
          )}
        </div>
        <div className="mt-1">
          {recent.length === 0 ? (
            <div className="py-8 text-center text-xs font-bold text-[#789089]">{t("কোনো লগ পাওয়া যায়নি")}</div>
          ) : (
            (showAllRecent ? recent : recent.slice(0, 1)).map((item, idx) => {
              const meta = activityMeta(item.action || "");
              const title = item.actor || item.detail || item.action || t("সিস্টেম");
              const initial = String(title).trim().charAt(0).toUpperCase() || "M";
              return (
                <div key={item.id || idx} className="flex items-center gap-2.5 py-2.5 border-b border-[#edf2f0] last:border-0">
                  <div className="w-9 h-9 shrink-0 rounded-full bg-[#e9f7f1] text-[#07875f] grid place-items-center text-sm font-black">
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] font-extrabold text-[#17352d] truncate">{title}</div>
                    <div className="text-[10px] text-[#85938f] mt-0.5">
                      {new Date(item.createdAt || Date.now()).toLocaleTimeString(getLang() === "en" ? "en-GB" : "bn-BD", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      • {item.actor || t("সিস্টেম")}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${meta.cls}`}>{meta.label}</span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
