"use client";
import { t } from "@/lib/i18n";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useMemo, Suspense } from "react";
import { bnOn, toBn, creditScore, scoreColor } from "@/lib/num";
import { generateReceiptPdf } from "@/lib/reportPdf";
import { waLink, telLink, fmtBD } from "@/lib/contact";
import { generateStatementPdf } from "@/lib/statementPdf";

export const dynamic = "force-dynamic";

function CustomerDashboardContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<string>("home");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busyPdf, setBusyPdf] = useState(false);
  const [passbookFilter, setPassbookFilter] = useState<string>("ALL");
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    const tab = searchParams?.get("tab");
    if (tab) setActiveTab(tab);
  }, [searchParams]);

  useEffect(() => {
    fetch("/api/customer/me")
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setData(d)))
      .catch((e) => setErr(e.message));
  }, []);

  const money = (n: number) => {
    const s = "৳ " + Math.round(n || 0).toLocaleString();
    return bnOn() ? toBn(s) : s;
  };

  const activeLoan = useMemo(() => {
    return (data?.loans || []).find((l: any) => l.status === "ACTIVE") || (data?.loans || [])[0] || null;
  }, [data]);

  const schedule = (l: any) => {
    if (!l) return [];
    const n = l.installmentCount || 0;
    const start = new Date(l.startDate || Date.now());
    const step = l.frequency === "DAILY" ? 1 : l.frequency === "MONTHLY" ? 30 : 7;
    const paidCount = Math.min(n, Math.round((l.paid || 0) / (l.installmentAmount || 1)));
    return Array.from({ length: n }, (_, i) => {
      const dd = new Date(start);
      dd.setDate(dd.getDate() + i * step);
      return {
        no: i + 1,
        date: dd,
        done: i < paidCount,
        amount: l.installmentAmount || 0,
      };
    });
  };

  const loanSched = useMemo(() => schedule(activeLoan), [activeLoan]);
  const remainingInstallmentsCount = useMemo(() => {
    return loanSched.filter((s) => !s.done).length;
  }, [loanSched]);

  const todayInstallmentPaid = useMemo(() => {
    if (!activeLoan) return false;
    const today = new Date().toDateString();
    return (data?.payments || []).some((p: any) => new Date(p.createdAt).toDateString() === today);
  }, [activeLoan, data]);

  // Combined Passbook Ledger (Savings + Payments + Loan Disbursal)
  const passbookEntries = useMemo(() => {
    if (!data) return [];
    const list: any[] = [];

    // Savings Transactions
    (data.savingTx || []).forEach((st: any) => {
      list.push({
        id: "sav-" + st.id,
        date: new Date(st.createdAt),
        type: st.type === "DEPOSIT" ? "SAVINGS_DEPOSIT" : "SAVINGS_WITHDRAW",
        title: st.type === "DEPOSIT" ? t("সঞ্চয় জমা") : t("সঞ্চয় উত্তোলন"),
        amount: st.amount,
        isCredit: st.type === "DEPOSIT",
      });
    });

    // Loan Payments
    (data.payments || []).forEach((p: any) => {
      list.push({
        id: "pay-" + p.id,
        date: new Date(p.createdAt),
        type: "LOAN_PAYMENT",
        title: "কিস্তি পরিশোধ",
        amount: p.amount,
        isCredit: false,
        raw: p,
      });
    });

    // Loans Disbursed
    (data.loans || []).forEach((l: any) => {
      list.push({
        id: "loan-" + l.id,
        date: new Date(l.startDate || l.createdAt),
        type: "LOAN_DISBURSE",
        title: "ঋণ বিতরণ",
        amount: l.principal,
        isCredit: true,
      });
    });

    list.sort((a, b) => b.date.getTime() - a.date.getTime());
    return list;
  }, [data]);

  const filteredPassbook = useMemo(() => {
    if (passbookFilter === "ALL") return passbookEntries;
    if (passbookFilter === "SAVINGS") return passbookEntries.filter((p) => p.type.startsWith("SAVINGS"));
    if (passbookFilter === "LOANS") return passbookEntries.filter((p) => p.type === "LOAN_PAYMENT" || p.type === "LOAN_DISBURSE");
    return passbookEntries;
  }, [passbookEntries, passbookFilter]);

  async function downloadStatement() {
    if (!data) return;
    setBusyPdf(true);
    setErr("");
    try {
      await generateStatementPdf(data);
    } catch (e: any) {
      setErr(t("স্টেটমেন্ট তৈরি হয়নি: ") + (e?.message || e));
    } finally {
      setBusyPdf(false);
    }
  }

  if (err) {
    return (
      <div className="card text-center p-8 space-y-3">
        <div className="text-3xl">⚠️</div>
        <h2 className="text-lg font-bold text-[#b82e2e]">{t("তথ্য লোড করা যায়নি")}</h2>
        <p className="text-xs text-[#70827d]">{err}</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary mt-2"
        >
          {t("পুনরায় চেষ্টা করুন")}
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-white/70 rounded-2xl" />
        <div className="h-32 bg-white/70 rounded-2xl" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-24 bg-white/70 rounded-2xl" />
          <div className="h-24 bg-white/70 rounded-2xl" />
          <div className="h-24 bg-white/70 rounded-2xl" />
          <div className="h-24 bg-white/70 rounded-2xl" />
        </div>
      </div>
    );
  }

  const c = data.customer;
  const savingBal = c?.savingBalance || 0;
  const totalLoanPrincipal = activeLoan?.principal || 0;
  const totalLoanPaid = activeLoan?.paid || 0;
  const totalPayable = activeLoan?.totalPayable || (totalLoanPrincipal * (1 + (activeLoan?.serviceChargePct || 10) / 100));
  const remainingLoanBalance = Math.max(0, totalPayable - totalLoanPaid);
  const todayInstallmentAmt = activeLoan?.installmentAmount || 500;

  return (
    <div className="space-y-4">
      {/* ─────────────────────────────────────────────────────────────
          VIEW 1: হোম পেজ (কাস্টমার ভিউ) - Mockup Screen 2
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "home" && (
        <div className="space-y-4">
          
          {/* Greeting Banner */}
          <div className="bg-white rounded-2xl border border-[#dceae5] p-4 flex items-center gap-3.5 shadow-sm">
            <div className="w-13 h-13 rounded-2xl bg-[#e9f8f1] border border-[#bce8d2] grid place-items-center text-2xl shrink-0 text-[#087f5b]">
              👤
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-[#70827d] block">{t("স্বাগতম,")}</span>
              <strong className="text-base sm:text-lg font-extrabold text-[#103c32] block truncate">
                {c?.name || "গ্রাহক"}
              </strong>
              <span className="text-xs font-semibold text-[#087f5b] block">
                কাস্টমার আইডি: {c?.code || `C-${String(c?.id || 101).padStart(5, "0")}`}
              </span>
            </div>
          </div>

          {/* Active Loan Container Card (Screen 2 Green Banner) */}
          <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#087f5b] to-[#0b9b68] text-white p-5 shadow-[0_8px_20px_rgba(8,127,91,.25)]">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-100 uppercase tracking-wide">{t("মোট ঋণ পরিমাণ")}</span>
                <div className="text-3xl font-black mt-1">
                  {money(totalLoanPrincipal)}
                </div>
              </div>
              <span className="bg-white/20 backdrop-blur-xs text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30">
                {activeLoan?.status === "ACTIVE" ? t("সক্রিয়") : activeLoan ? t("পরিশোধিত") : t("কোন ঋণ নেই")}
              </span>
            </div>

            {activeLoan && (
              <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs font-semibold text-emerald-100">
                <span>{t("কিস্তি")}: {money(activeLoan.installmentAmount)} ({activeLoan.frequency === "DAILY" ? t("দৈনিক") : activeLoan.frequency === "MONTHLY" ? t("মাসিক") : t("সাপ্তাহিক")})</span>
                <button
                  onClick={() => setActiveTab("loan")}
                  className="bg-white text-[#087f5b] font-bold px-3 py-1 rounded-lg text-xs hover:bg-emerald-50 transition"
                >
                  {t("বিস্তারিত দেখুন →")}
                </button>
              </div>
            )}
          </div>

          {/* 4 Metric Cards Grid (Screen 2 Mockup) */}
          <div className="grid grid-cols-2 gap-3">
            
            {/* Card 1: মোট জমা সঞ্চয় */}
            <div
              onClick={() => setActiveTab("savings")}
              className="bg-white rounded-2xl border border-[#dceae5] p-3.5 sm:p-4 shadow-sm hover:border-[#087f5b] transition cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#e9f8f1] grid place-items-center text-lg mb-2 text-[#087f5b]">
                🏦
              </div>
              <span className="text-xs font-bold text-[#70827d] block">{t("মোট জমা সঞ্চয়")}</span>
              <strong className="text-lg font-black text-[#173b34] block mt-0.5">
                {money(savingBal)}
              </strong>
            </div>

            {/* Card 2: আজকের কিস্তি */}
            <div className="bg-white rounded-2xl border border-[#dceae5] p-3.5 sm:p-4 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-[#edf4ff] grid place-items-center text-lg mb-2 text-[#2d7ff9]">
                📅
              </div>
              <span className="text-xs font-bold text-[#70827d] block">{t("আজকের কিস্তি")}</span>
              <strong className="text-lg font-black text-[#173b34] block mt-0.5">
                {money(todayInstallmentAmt)}
              </strong>
              <small className={`block text-[10px] font-bold mt-0.5 ${todayInstallmentPaid ? "text-[#087f5b]" : "text-[#a86700]"}`}>
                {todayInstallmentPaid ? t("(পরিশোধ করা হয়েছে)") : t("(আজকের বাকি)")}
              </small>
            </div>

            {/* Card 3: মোট পরিশোধিত */}
            <div className="bg-white rounded-2xl border border-[#dceae5] p-3.5 sm:p-4 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-[#f3edff] grid place-items-center text-lg mb-2 text-[#7b4ce2]">
                🧾
              </div>
              <span className="text-xs font-bold text-[#70827d] block">{t("মোট পরিশোধিত")}</span>
              <strong className="text-lg font-black text-[#173b34] block mt-0.5">
                {money(totalLoanPaid)}
              </strong>
            </div>

            {/* Card 4: বাকি কিস্তি */}
            <div
              onClick={() => setActiveTab("schedule")}
              className="bg-white rounded-2xl border border-[#dceae5] p-3.5 sm:p-4 shadow-sm hover:border-[#087f5b] transition cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-[#fff4df] grid place-items-center text-lg mb-2 text-[#a86700]">
                ⏱️
              </div>
              <span className="text-xs font-bold text-[#70827d] block">{t("বাকি কিস্তি")}</span>
              <strong className="text-lg font-black text-[#173b34] block mt-0.5">
                {bnOn() ? toBn(String(remainingInstallmentsCount)) : remainingInstallmentsCount} টি
              </strong>
            </div>

          </div>

          {/* 6 Quick Actions Grid (Screen 2 Mockup) */}
          <div className="bg-white rounded-[22px] border border-[#dceae5] p-4 sm:p-5 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#70827d] mb-3">
              {t("কুইক সার্ভিস")}
            </h3>
            
            <div className="grid grid-cols-3 gap-3 text-center">
              {/* 1. ঋণ তথ্য */}
              <button
                onClick={() => setActiveTab("loan")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#f4faf7] hover:bg-[#e9f8f1] border border-[#dceae5] hover:border-[#087f5b] transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e9f8f1] group-hover:bg-[#087f5b] group-hover:text-white text-[#087f5b] grid place-items-center text-xl transition mb-1.5">
                  📄
                </div>
                <span className="text-xs font-bold text-[#173b34]">{t("ঋণ তথ্য")}</span>
              </button>

              {/* 2. সঞ্চয় */}
              <button
                onClick={() => setActiveTab("savings")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#f4faf7] hover:bg-[#e9f8f1] border border-[#dceae5] hover:border-[#087f5b] transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e9f8f1] group-hover:bg-[#087f5b] group-hover:text-white text-[#087f5b] grid place-items-center text-xl transition mb-1.5">
                  🏦
                </div>
                <span className="text-xs font-bold text-[#173b34]">{t("সঞ্চয়")}</span>
              </button>

              {/* 3. কিস্তির হিস্ট্রি */}
              <button
                onClick={() => setActiveTab("schedule")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#f4faf7] hover:bg-[#e9f8f1] border border-[#dceae5] hover:border-[#087f5b] transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e9f8f1] group-hover:bg-[#087f5b] group-hover:text-white text-[#087f5b] grid place-items-center text-xl transition mb-1.5">
                  📑
                </div>
                <span className="text-xs font-bold text-[#173b34]">{t("কিস্তির হিস্ট্রি")}</span>
              </button>

              {/* 4. পাসবুক */}
              <button
                onClick={() => setActiveTab("passbook")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#f4faf7] hover:bg-[#e9f8f1] border border-[#dceae5] hover:border-[#087f5b] transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e9f8f1] group-hover:bg-[#087f5b] group-hover:text-white text-[#087f5b] grid place-items-center text-xl transition mb-1.5">
                  📖
                </div>
                <span className="text-xs font-bold text-[#173b34]">{t("পাসবুক")}</span>
              </button>

              {/* 5. প্রোফাইল */}
              <button
                onClick={() => setActiveTab("profile")}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#f4faf7] hover:bg-[#e9f8f1] border border-[#dceae5] hover:border-[#087f5b] transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e9f8f1] group-hover:bg-[#087f5b] group-hover:text-white text-[#087f5b] grid place-items-center text-xl transition mb-1.5">
                  👤
                </div>
                <span className="text-xs font-bold text-[#173b34]">{t("প্রোফাইল")}</span>
              </button>

              {/* 6. যোগাযোগ */}
              <button
                onClick={() => setShowContactModal(true)}
                className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[#f4faf7] hover:bg-[#e9f8f1] border border-[#dceae5] hover:border-[#087f5b] transition group"
              >
                <div className="w-11 h-11 rounded-xl bg-[#e9f8f1] group-hover:bg-[#087f5b] group-hover:text-white text-[#087f5b] grid place-items-center text-xl transition mb-1.5">
                  📞
                </div>
                <span className="text-xs font-bold text-[#173b34]">{t("যোগাযোগ")}</span>
              </button>
            </div>
          </div>

          {/* Quick Pay CTA Banner */}
          <Link
            href="/customer/pay"
            className="flex items-center justify-between p-4 rounded-2xl bg-[#087f5b] text-white shadow-md hover:bg-[#06684b] transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">💳</span>
              <div>
                <strong className="block text-sm font-bold">{t("অনলাইন কিস্তি বা সঞ্চয় জমা দিন")}</strong>
                <small className="text-xs text-emerald-100">{t("bKash, Nagad ও কার্ড দিয়ে পেমেন্ট")}</small>
              </div>
            </div>
            <span className="text-xl font-bold">›</span>
          </Link>

        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 2: ঋণ তথ্য / ঋণ বিস্তারিত - Mockup Screen 6
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "loan" && (
        <div className="space-y-4">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab("home")}
                className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
              >
                ←
              </button>
              <h1 className="text-xl font-black text-[#103c32]">{t("ঋণ তথ্য")}</h1>
            </div>
            <Link
              href="/apply"
              className="bg-[#087f5b] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-[#06684b] transition flex items-center gap-1.5"
            >
              <span>+</span>
              <span>{t("নতুন ঋণ")}</span>
            </Link>
          </div>

          {/* Top Card */}
          <div className="bg-gradient-to-r from-[#087f5b] to-[#0b9b68] rounded-2xl text-white p-5 shadow-md flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-xs grid place-items-center text-2xl">
                💰
              </div>
              <div>
                <span className="text-xs text-emerald-100 font-bold block">{t("মোট ঋণ পরিমাণ")}</span>
                <strong className="text-2xl font-black block">{money(totalLoanPrincipal)}</strong>
              </div>
            </div>
            <span className="bg-white/20 px-3 py-1 rounded-full text-xs font-bold">
              {activeLoan?.status === "ACTIVE" ? t("সক্রিয়") : t("অপেক্ষমান")}
            </span>
          </div>

          {/* Key-Value Breakdown List (Screen 6 Mockup) */}
          <div className="bg-white rounded-2xl border border-[#dceae5] divide-y divide-[#edf3f0] shadow-sm text-sm">
            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("ঋণ শুরুর তারিখ")}</span>
              <strong className="text-[#173b34]">
                {activeLoan?.startDate ? new Date(activeLoan.startDate).toLocaleDateString("bn-BD") : "12-05-2025"}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("ঋণের মেয়াদ")}</span>
              <strong className="text-[#173b34]">
                {activeLoan?.installmentCount || 20} কিস্তি
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("সেবার চার্জ (ইন্টারেস্ট)")}</span>
              <strong className="text-[#173b34]">
                {activeLoan?.serviceChargePct || 10}%
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("কিস্তির পরিমাণ")} ({activeLoan?.frequency === "DAILY" ? t("দৈনিক") : activeLoan?.frequency === "MONTHLY" ? t("মাসিক") : t("সাপ্তাহিক")})</span>
              <strong className="text-[#087f5b] font-bold">
                {money(activeLoan?.installmentAmount || 500)}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("মোট পরিশোধযোগ্য")}</span>
              <strong className="text-[#173b34] font-bold">
                {money(totalPayable)}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("মোট পরিশোধিত")}</span>
              <strong className="text-[#087f5b] font-bold">
                {money(totalLoanPaid)}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("অবশিষ্ট ব্যালেন্স")}</span>
              <strong className="text-[#b82e2e] font-bold">
                {money(remainingLoanBalance)}
              </strong>
            </div>

            <div className="flex items-center justify-between p-3.5">
              <span className="text-[#70827d] font-semibold">{t("ঋণের অবস্থা")}</span>
              <span className="badge">
                {activeLoan?.status === "ACTIVE" ? t("সক্রিয়") : t("সম্পন্ন")}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={() => setActiveTab("schedule")}
            className="w-full rounded-xl bg-white border border-[#087f5b] text-[#087f5b] hover:bg-[#e9f8f1] p-3.5 font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition"
          >
            <span>📑</span>
            <span>{t("কিস্তির ইতিহাস দেখুন")}</span>
          </button>

        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 3: সঞ্চয় পেজ - Mockup Screen 7
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "savings" && (
        <div className="space-y-4">
          
          {/* Header */}
          <div className="flex items-center gap-3 pb-2">
            <button
              onClick={() => setActiveTab("home")}
              className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
            >
              ←
            </button>
            <h1 className="text-xl font-black text-[#103c32]">{t("সঞ্চয়")}</h1>
          </div>

          {/* Piggy Bank Card (Screen 7 Mockup) */}
          <div className="bg-gradient-to-r from-[#087f5b] to-[#0b9b68] rounded-2xl text-white p-6 shadow-md text-center space-y-2">
            <div className="w-16 h-16 rounded-2xl bg-white/20 mx-auto grid place-items-center text-3xl">
              🏦
            </div>
            <span className="text-xs text-emerald-100 font-bold block">{t("মোট সঞ্চয়")}</span>
            <strong className="text-3xl font-black block">{money(savingBal)}</strong>
          </div>

          {/* Action Button */}
          <Link
            href="/customer/pay?type=savings"
            className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white p-3.5 font-bold text-sm flex items-center justify-center gap-2 shadow-md transition"
          >
            <span>➕</span>
            <span>{t("সঞ্চয় জমা করুন")}</span>
          </Link>

          {/* Recent Savings Transactions (Screen 7 Mockup) */}
          <div className="bg-white rounded-2xl border border-[#dceae5] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
              <h3 className="text-sm font-extrabold text-[#103c32]">{t("সাম্প্রতিক লেনদেন")}</h3>
              <button
                onClick={() => setActiveTab("passbook")}
                className="text-xs font-bold text-[#087f5b] hover:underline"
              >
                {t("সব দেখুন")}
              </button>
            </div>

            <div className="space-y-2">
              {(data?.savingTx || []).length === 0 ? (
                <div className="text-center py-6 text-xs text-[#70827d]">
                  {t("কোন সঞ্চয় লেনদেন পাওয়া যায়নি")}
                </div>
              ) : (
                (data.savingTx || []).slice(0, 8).map((tx: any) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#f4faf7] border border-[#dceae5]"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl grid place-items-center text-base ${
                          tx.type === "DEPOSIT"
                            ? "bg-[#e9f8f1] text-[#087f5b]"
                            : "bg-[#fff0f0] text-[#b82e2e]"
                        }`}
                      >
                        {tx.type === "DEPOSIT" ? "📥" : "📤"}
                      </div>
                      <div>
                        <strong className="block text-xs font-bold text-[#173b34]">
                          {tx.type === "DEPOSIT" ? t("জমা (সঞ্চয়)") : t("উত্তোলন")}
                        </strong>
                        <small className="text-[11px] text-[#70827d]">
                          {new Date(tx.createdAt).toLocaleDateString("bn-BD")}
                        </small>
                      </div>
                    </div>
                    <strong
                      className={`text-sm font-black ${
                        tx.type === "DEPOSIT" ? "text-[#087f5b]" : "text-[#b82e2e]"
                      }`}
                    >
                      {tx.type === "DEPOSIT" ? "+" : "-"} {money(tx.amount)}
                    </strong>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 4: পাসবুক (গ্রাহক ভিউ) - Mockup Screen 8
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "passbook" && (
        <div className="space-y-4">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-2">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab("home")}
                className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
              >
                ←
              </button>
              <h1 className="text-xl font-black text-[#103c32]">{t("পাসবুক")}</h1>
            </div>
            <button
              onClick={downloadStatement}
              disabled={busyPdf}
              className="bg-[#087f5b] text-white px-3 py-2 rounded-xl text-xs font-bold hover:bg-[#06684b] transition flex items-center gap-1.5"
            >
              <span>📥</span>
              <span>{busyPdf ? t("PDF হচ্ছে...") : t("স্টেটমেন্ট")}</span>
            </button>
          </div>

          {/* Customer Card */}
          <div className="bg-white rounded-2xl border border-[#dceae5] p-3.5 flex items-center gap-3 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-[#e9f8f1] grid place-items-center text-xl text-[#087f5b] shrink-0">
              👤
            </div>
            <div>
              <strong className="block text-sm font-extrabold text-[#103c32]">
                {c?.name}
              </strong>
              <small className="text-xs text-[#70827d]">
                গ্রাহক আইডি: {c?.code || `C-${String(c?.id || 101).padStart(5, "0")}`}
              </small>
            </div>
          </div>

          {/* 4 Mini Stats in Passbook (Screen 8 Mockup) */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-white rounded-xl border border-[#dceae5] p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-[#70827d]">
                <span>🏦</span>
                <span>{t("মোট জমা সঞ্চয়")}</span>
              </div>
              <strong className="block text-base font-black text-[#087f5b] mt-1">
                {money(savingBal)}
              </strong>
            </div>

            <div className="bg-white rounded-xl border border-[#dceae5] p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-[#70827d]">
                <span>💰</span>
                <span>{t("মোট ঋণ পরিমাণ")}</span>
              </div>
              <strong className="block text-base font-black text-[#173b34] mt-1">
                {money(totalLoanPrincipal)}
              </strong>
            </div>

            <div className="bg-white rounded-xl border border-[#dceae5] p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-[#70827d]">
                <span>🧾</span>
                <span>{t("মোট পরিশোধিত")}</span>
              </div>
              <strong className="block text-base font-black text-[#2d7ff9] mt-1">
                {money(totalLoanPaid)}
              </strong>
            </div>

            <div className="bg-white rounded-xl border border-[#dceae5] p-3 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs text-[#70827d]">
                <span>⚠️</span>
                <span>{t("বাকি পরিশোধ")}</span>
              </div>
              <strong className="block text-base font-black text-[#b82e2e] mt-1">
                {money(remainingLoanBalance)}
              </strong>
            </div>
          </div>

          {/* Filter Dropdown */}
          <div className="flex items-center justify-between bg-white rounded-xl border border-[#dceae5] p-3">
            <span className="text-xs font-bold text-[#173b34]">{t("লেনদেনের বিবরণ")}</span>
            <select
              value={passbookFilter}
              onChange={(e) => setPassbookFilter(e.target.value)}
              className="rounded-lg border border-[#cfe0da] bg-[#f4faf7] px-3 py-1.5 text-xs font-bold text-[#173b34] outline-none"
            >
              <option value="ALL">{t("সকল লেনদেন")}</option>
              <option value="SAVINGS">{t("শুধু সঞ্চয়")}</option>
              <option value="LOANS">{t("শুধু ঋণ ও কিস্তি")}</option>
            </select>
          </div>

          {/* Ledger Table (Screen 8 Mockup) */}
          <div className="bg-white rounded-2xl border border-[#dceae5] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#f6fbf8] border-b border-[#edf3f0] text-[#58716a]">
                    <th className="py-3 px-3.5 font-bold">{t("তারিখ")}</th>
                    <th className="py-3 px-3.5 font-bold">{t("বিবরণ")}</th>
                    <th className="py-3 px-3.5 font-bold text-right">{t("পরিমাণ")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf3f0]">
                  {filteredPassbook.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-[#70827d]">
                        {t("কোন লেনদেন পাওয়া যায়নি")}
                      </td>
                    </tr>
                  ) : (
                    filteredPassbook.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#f4faf7]">
                        <td className="py-3 px-3.5 text-[#70827d]">
                          {entry.date.toLocaleDateString("bn-BD")}
                        </td>
                        <td className="py-3 px-3.5 font-bold text-[#173b34]">
                          {entry.title}
                        </td>
                        <td
                          className={`py-3 px-3.5 font-black text-right ${
                            entry.isCredit ? "text-[#087f5b]" : "text-[#b82e2e]"
                          }`}
                        >
                          {entry.isCredit ? "+" : "-"} {money(entry.amount)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 5: কিস্তির ইতিহাস ও সিডিউল
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "schedule" && (
        <div className="space-y-4">
          
          {/* Header */}
          <div className="flex items-center gap-3 pb-2">
            <button
              onClick={() => setActiveTab("home")}
              className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
            >
              ←
            </button>
            <h1 className="text-xl font-black text-[#103c32]">{t("কিস্তির ইতিহাস")}</h1>
          </div>

          <div className="bg-white rounded-2xl border border-[#dceae5] p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
              <div>
                <strong className="block text-sm font-bold text-[#173b34]">{t("কিস্তি তালিকা")}</strong>
                <small className="text-xs text-[#70827d]">
                  মোট {loanSched.length} টির মধ্যে {loanSched.length - remainingInstallmentsCount} টি পরিশোধিত
                </small>
              </div>
              <span className="badge">
                বাকি {remainingInstallmentsCount} টি
              </span>
            </div>

            <div className="space-y-2">
              {loanSched.map((s) => (
                <div
                  key={s.no}
                  className={`flex items-center justify-between p-3 rounded-xl border ${
                    s.done
                      ? "bg-[#e9f8f1]/60 border-[#bce8d2]"
                      : "bg-[#fffdf7] border-[#fed7aa]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${
                        s.done
                          ? "bg-[#087f5b] text-white"
                          : "bg-[#fed7aa] text-[#9a3412]"
                      }`}
                    >
                      {s.done ? "✓" : s.no}
                    </span>
                    <div>
                      <strong className="block text-xs font-bold text-[#173b34]">
                        কিস্তি #{s.no}
                      </strong>
                      <small className="text-[11px] text-[#70827d]">
                        {s.date.toLocaleDateString("bn-BD")}
                      </small>
                    </div>
                  </div>

                  <div className="text-right">
                    <strong className="block text-xs font-bold text-[#173b34]">
                      {money(s.amount)}
                    </strong>
                    <small
                      className={`text-[10px] font-bold ${
                        s.done ? "text-[#087f5b]" : "text-[#ea580c]"
                      }`}
                    >
                      {s.done ? t("পরিশোধিত") : t("বকেয়া")}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          VIEW 6: প্রোফাইল
          ───────────────────────────────────────────────────────────── */}
      {activeTab === "profile" && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 pb-2">
            <button
              onClick={() => setActiveTab("home")}
              className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
            >
              ←
            </button>
            <h1 className="text-xl font-black text-[#103c32]">{t("গ্রাহক প্রোফাইল")}</h1>
          </div>

          <div className="bg-white rounded-2xl border border-[#dceae5] p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-4 pb-4 border-b border-[#edf3f0]">
              <div className="w-16 h-16 rounded-2xl bg-[#087f5b] text-white grid place-items-center text-3xl font-black shadow-md">
                👤
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#103c32]">{c?.name}</h2>
                <p className="text-xs text-[#087f5b] font-bold">
                  কাস্টমার আইডি: {c?.code || `C-${String(c?.id || 101).padStart(5, "0")}`}
                </p>
                <p className="text-xs text-[#70827d]">{c?.mobile}</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-[#edf3f0]">
                <span className="text-[#70827d] font-bold">{t("এনআইডি নম্বর:")}</span>
                <span className="font-bold text-[#173b34]">{c?.nid || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#edf3f0]">
                <span className="text-[#70827d] font-bold">{t("পিতার নাম:")}</span>
                <span className="font-bold text-[#173b34]">{c?.fatherName || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#edf3f0]">
                <span className="text-[#70827d] font-bold">{t("গ্রাম/ঠিকানা:")}</span>
                <span className="font-bold text-[#173b34]">{c?.address || "—"}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[#edf3f0]">
                <span className="text-[#70827d] font-bold">{t("যোগদানের তারিখ:")}</span>
                <span className="font-bold text-[#173b34]">
                  {c?.createdAt ? new Date(c.createdAt).toLocaleDateString("bn-BD") : "—"}
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={downloadStatement}
                disabled={busyPdf}
                className="w-full btn-primary"
              >
                {busyPdf ? t("ডাউনলোড হচ্ছে...") : t("📥 ফুল স্টেটমেন্ট ডাউনলোড করুন (PDF)")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          Contact / Support Modal
          ───────────────────────────────────────────────────────────── */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-[24px] border border-[#dceae5] max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <h3 className="text-base font-extrabold text-[#103c32]">{t("📞 যোগাযোগ ও হেল্পলাইন")}</h3>
              <button
                onClick={() => setShowContactModal(false)}
                className="w-8 h-8 rounded-lg bg-[#f4faf7] text-[#70827d] flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <a
                href={telLink("09649997742")}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#e9f8f1] text-[#087f5b] font-bold hover:bg-[#d8f2e5] transition"
              >
                <span className="text-xl">📞</span>
                <div>
                  <span className="block text-xs">{t("অফিস হটলাইন")}</span>
                  <span className="text-sm font-extrabold">09649997742</span>
                </div>
              </a>

              <Link
                href="/customer/tickets"
                onClick={() => setShowContactModal(false)}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#f4faf7] text-[#173b34] font-bold border border-[#dceae5] hover:bg-[#e9f8f1] transition"
              >
                <span className="text-xl">💬</span>
                <div>
                  <span className="block text-xs">{t("সাপোর্ট টিকেট ও বার্তা")}</span>
                  <span className="text-xs text-[#70827d]">{t("অনলাইনে আবেদন বা অভিযোগ পাঠান")}</span>
                </div>
              </Link>
            </div>

            <button
              onClick={() => setShowContactModal(false)}
              className="w-full btn-ghost"
            >
              {t("বন্ধ করুন")}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function CustomerDashboard() {
  return (
    <Suspense fallback={<div className="card text-slate-400 p-8 text-center">{t("লোড হচ্ছে...")}</div>}>
      <CustomerDashboardContent />
    </Suspense>
  );
}
