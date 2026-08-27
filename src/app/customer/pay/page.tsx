"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function CustomerPayPage() {
  const [data, setData] = useState<any>(null);
  const [step, setStep] = useState<1 | 2>(1);
  const [method, setMethod] = useState<"bkash" | "nagad">("bkash");
  const [selectedNumber, setSelectedNumber] = useState("01890047742");
  const [amount, setAmount] = useState<number>(12850);
  const [purpose, setPurpose] = useState<"LOAN_INSTALLMENT" | "SAVING_DEPOSIT">("LOAN_INSTALLMENT");
  const [isCustomAmount, setIsCustomAmount] = useState(false);

  // Modal / Confirm States
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [senderMobile, setSenderMobile] = useState("");
  const [trxId, setTrxId] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<any>(null);
  const [err, setErr] = useState("");

  const bkashNumbers = [
    { num: "01890047742", label: t("আমার বিকাশ পার্সোনাল"), type: t("পার্সোনাল") },
    { num: "01334432534", label: t("আমার বিকাশ পার্সোনাল"), type: t("পার্সোনাল") },
  ];

  const nagadNumbers = [
    { num: "01890047742", label: t("আমার নগদ পার্সোনাল"), type: t("পার্সোনাল") },
  ];

  useEffect(() => {
    fetch("/api/customer/me")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        const activeLoan = d.loans?.find((l: any) => l.status === "ACTIVE");
        if (activeLoan) {
          const due = Math.ceil(activeLoan.installmentAmount || d.totalDue || 12850);
          setAmount(due > 0 ? due : 12850);
        } else if (d.totalDue > 0) {
          setAmount(Math.ceil(d.totalDue));
        }
      })
      .catch(() => {});
  }, []);

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  function selectMethod(m: "bkash" | "nagad") {
    setMethod(m);
    if (m === "bkash") setSelectedNumber("01890047742");
    if (m === "nagad") setSelectedNumber("01890047742");
    setStep(2);
  }

  function handleCopyNumber(num: string) {
    navigator.clipboard.writeText(num);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handlePaymentSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/customer/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose,
          amount: Number(amount),
          method: method.toUpperCase(),
          receiverNumber: selectedNumber,
          senderMobile,
          trxId,
        }),
      });

      const resData = await res.json();
      if (!res.ok && !resData.success) {
        if (resData.paymentUrl) {
          window.location.href = resData.paymentUrl;
          return;
        }
        throw new Error(resData.error || "পেমেন্ট প্রক্রিয়া সম্পন্ন করা যায়নি");
      }

      setSuccessResult({
        amount,
        method: method === "bkash" ? t("বিকাশ (bKash)") : t("নগদ (Nagad)"),
        receiverNumber: selectedNumber,
        trxId: trxId || "RMF-PAY-" + Math.floor(100000 + Math.random() * 900000),
      });
      setShowConfirmModal(false);
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Top Section Header matching Design */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => (step === 2 ? setStep(1) : window.history.back())}
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </button>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("পেমেন্ট")}</h1>
            <p className="text-xs text-[#789089]">
              {step === 1 ? t("অনলাইনে পেমেন্ট করুন") : t("নাম্বার নির্বাচন ও পরিমাণ দিন")}
            </p>
          </div>
        </div>
      </div>

      {/* 2 Summary Cards matching Step 1 & 2 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("পেমেন্ট পরিমাণ")}</span>
          <strong className="text-xl font-black text-[#087f55] block mt-1">
            {money(amount)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট লেনদেন")}</span>
          <strong className="text-xl font-black text-[#17352d] block mt-1">
            32
          </strong>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          ধাপ ১: পেমেন্ট মাধ্যম নির্বাচন
          ───────────────────────────────────────────── */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#17352d]">
                {t("পেমেন্ট মাধ্যম নির্বাচন করুন")}
              </h2>
              <p className="text-xs text-[#789089] mt-0.5">
                {t("আপনার পার্সোনাল একাউন্ট থেকে পেমেন্ট করুন")}
              </p>
            </div>

            {/* bKash Card */}
            <button
              onClick={() => selectMethod("bkash")}
              className="w-full text-left p-4 rounded-2xl border border-[#ffdbe7] bg-white hover:bg-[#fff7fa] transition flex items-center justify-between group shadow-xs"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-12 rounded-xl bg-[#e2136e]/10 border border-[#ffdbe7] flex items-center justify-center p-1.5 shadow-xs overflow-hidden">
                  <img
                    src="/bkash.png"
                    alt="bKash"
                    className="w-full h-full object-contain rounded-md"
                  />
                </div>
                <div>
                  <strong className="text-sm font-black text-[#17352d] block">
                    {t("বিকাশ (bKash)")}
                  </strong>
                  <span className="text-[11px] text-[#789089]">
                    {t("আপনার পার্সোনাল বিকাশ নাম্বার থেকে পেমেন্ট করুন")}
                  </span>
                </div>
              </div>
              <span className="text-xl text-[#789089] group-hover:text-[#e2136e] transition font-bold">
                ›
              </span>
            </button>

            {/* Nagad Card */}
            <button
              onClick={() => selectMethod("nagad")}
              className="w-full text-left p-4 rounded-2xl border border-[#ffe5db] bg-white hover:bg-[#fff7f4] transition flex items-center justify-between group shadow-xs"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-12 rounded-xl bg-[#f35d22]/10 border border-[#ffe5db] flex items-center justify-center p-1.5 shadow-xs overflow-hidden">
                  <img
                    src="/nagad.jpg"
                    alt="Nagad"
                    className="w-full h-full object-contain rounded-md"
                  />
                </div>
                <div>
                  <strong className="text-sm font-black text-[#17352d] block">
                    {t("নগদ (Nagad)")}
                  </strong>
                  <span className="text-[11px] text-[#789089]">
                    {t("আপনার পার্সোনাল নগদ নাম্বার থেকে পেমেন্ট করুন")}
                  </span>
                </div>
              </div>
              <span className="text-xl text-[#789089] group-hover:text-[#f35d22] transition font-bold">
                ›
              </span>
            </button>
          </div>

          {/* Security Banner matching Design */}
          <div className="p-4 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2] flex items-start gap-3 text-xs text-[#087f55]">
            <span className="text-2xl mt-0.5">🛡️</span>
            <div>
              <strong className="font-extrabold block text-[#066649] text-sm">
                {t("নিরাপদ এবং নিশ্চিত")}
              </strong>
              <p className="text-[11px] text-[#366858] mt-0.5 leading-relaxed">
                {t("আমরা আপনার পার্সোনাল তথ্য সংরক্ষণ করি না। পেমেন্ট সম্পূর্ণ নিরাপদ এবং এনক্রিপ্টেড।")}
              </p>
            </div>
          </div>

          {/* Bottom Info Tip */}
          <div className="p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] flex items-center gap-3 text-xs text-[#55746c]">
            <span className="w-6 h-6 rounded-full bg-[#17352d] text-white flex items-center justify-center text-xs font-black shrink-0">
              i
            </span>
            <span className="text-[11px]">
              {t("পেমেন্ট করার আগে নিশ্চিত হন যে, আপনার একাউন্টে পর্যাপ্ত ব্যালেন্স আছে।")}
            </span>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          ধাপ ২: নাম্বার নির্বাচন ও পরিমাণ দিন
          ───────────────────────────────────────────── */}
      {step === 2 && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
            {/* Selected Method Pill with Change Button */}
            <div>
              <span className="text-[11px] font-bold text-[#789089] block mb-2">
                {t("নির্বাচিত মাধ্যম")}
              </span>
              <div
                className={`p-3.5 rounded-2xl border flex items-center justify-between ${
                  method === "bkash"
                    ? "bg-[#fff7fa] border-[#ffdbe7]"
                    : "bg-[#fff7f4] border-[#ffe5db]"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-[#dfe9e5] p-1 flex items-center justify-center overflow-hidden">
                    <img
                      src={method === "bkash" ? "/bkash.png" : "/nagad.jpg"}
                      alt={method}
                      className="w-full h-full object-contain rounded-md"
                    />
                  </div>
                  <div>
                    <strong className="text-xs font-black text-[#17352d] block">
                      {method === "bkash" ? t("বিকাশ (bKash)") : t("নগদ (Nagad)")}
                    </strong>
                    <span className="text-[10px] text-[#789089]">{t("পার্সোনাল পেমেন্ট")}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#e4eee9] text-xs font-bold text-[#17352d] hover:bg-[#f6faf8]"
                >
                  {t("পরিবর্তন")}
                </button>
              </div>
            </div>

            {/* Receiver Number Selection */}
            <div>
              <label className="text-xs font-extrabold text-[#17352d] block mb-2">
                {t("নাম্বার নির্বাচন করুন")}
              </label>

              <div className="space-y-2">
                {(method === "bkash" ? bkashNumbers : nagadNumbers).map((item) => {
                  const isSelected = selectedNumber === item.num;
                  return (
                    <label
                      key={item.num}
                      onClick={() => setSelectedNumber(item.num)}
                      className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                        isSelected
                          ? "border-[#087f55] bg-[#eaf8f2]"
                          : "border-[#e4eee9] bg-white hover:bg-[#f6faf8]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            isSelected ? "border-[#087f55]" : "border-[#cbd5e1]"
                          }`}
                        >
                          {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#087f55]" />}
                        </div>
                        <div>
                          <strong className="text-xs font-extrabold text-[#17352d] font-mono block">
                            {item.num}
                          </strong>
                          <span className="text-[10px] text-[#789089]">{item.label}</span>
                        </div>
                      </div>

                      <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#d9eae4] text-[10px] font-bold text-[#087f55]">
                        {item.type}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Purpose Selector */}
            <div>
              <label className="text-xs font-extrabold text-[#17352d] block mb-1.5">
                {t("পেমেন্টের উদ্দেশ্য")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPurpose("LOAN_INSTALLMENT")}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition ${
                    purpose === "LOAN_INSTALLMENT"
                      ? "bg-[#087f55] text-white border-[#087f55]"
                      : "bg-[#f6faf8] text-[#789089] border-[#e4eee9]"
                  }`}
                >
                  {t("📄 লোনের কিস্তি")}
                </button>
                <button
                  type="button"
                  onClick={() => setPurpose("SAVING_DEPOSIT")}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition ${
                    purpose === "SAVING_DEPOSIT"
                      ? "bg-[#087f55] text-white border-[#087f55]"
                      : "bg-[#f6faf8] text-[#789089] border-[#e4eee9]"
                  }`}
                >
                  {t("🏦 সঞ্চয়ে জমা")}
                </button>
              </div>
            </div>

            {/* Payment Amount Input */}
            <div>
              <label className="text-xs font-extrabold text-[#17352d] block mb-1.5">
                {t("পেমেন্ট পরিমাণ")}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#789089]">
                  ৳
                </span>
                <input
                  type="number"
                  required
                  min={10}
                  value={amount}
                  onChange={(e) => {
                    setAmount(Number(e.target.value));
                    setIsCustomAmount(true);
                  }}
                  className="input pl-8 text-base font-black text-[#17352d]"
                  placeholder="12,850"
                />
              </div>

              {/* Quick Amount Chips */}
              <div className="grid grid-cols-4 gap-1.5 mt-2">
                {[1000, 2000, 5000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setAmount(val);
                      setIsCustomAmount(false);
                    }}
                    className={`py-1.5 rounded-xl border text-[11px] font-bold transition ${
                      amount === val && !isCustomAmount
                        ? "bg-[#087f55] text-white border-[#087f55]"
                        : "bg-[#f6faf8] text-[#17352d] border-[#e4eee9] hover:bg-[#eaf8f2]"
                    }`}
                  >
                    ৳ {val.toLocaleString()}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setIsCustomAmount(true)}
                  className={`py-1.5 rounded-xl border text-[11px] font-bold transition ${
                    isCustomAmount
                      ? "bg-[#087f55] text-white border-[#087f55]"
                      : "bg-[#f6faf8] text-[#17352d] border-[#e4eee9] hover:bg-[#eaf8f2]"
                  }`}
                >
                  {t("অন্য পরিমাণ")}
                </button>
              </div>
            </div>

            {/* Method Tip */}
            <div className="p-3 rounded-2xl bg-[#effaf6] border border-[#d4eee5] flex items-center gap-2.5 text-xs text-[#55746c]">
              <span className="w-5 h-5 rounded-full bg-[#17352d] text-white flex items-center justify-center text-[10px] font-black shrink-0">
                i
              </span>
              <span className="text-[11px]">
                {t("আপনার")} {method === "bkash" ? t("বিকাশ") : t("নগদ")} {t("একাউন্ট থেকে সরাসরি পেমেন্ট সম্পন্ন হবে।")}
              </span>
            </div>

            {/* Main Action Button */}
            <button
              onClick={() => setShowConfirmModal(true)}
              className="w-full btn-primary py-3.5 rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2"
            >
              <span>✈️</span>
              <span>{t("পেমেন্ট করুন")}</span>
            </button>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          আমার পার্সোনাল পেমেন্ট নাম্বার সমূহ (FOOTER CARD)
          ───────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3.5">
        <h3 className="text-xs font-black text-center text-[#17352d]">
          {t("আমার পার্সোনাল পেমেন্ট নাম্বার সমূহ")}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 border-t border-b border-[#edf3f0]">
          {/* bKash list */}
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#ffdbe7] p-1.5 flex items-center justify-center shadow-xs overflow-hidden shrink-0">
              <img src="/bkash.png" alt="bKash" className="w-full h-full object-contain rounded-md" />
            </div>
            <div className="space-y-1">
              <strong className="text-xs font-black text-[#e2136e] block">
                {t("বিকাশ (bKash)")}
              </strong>
              <div className="text-xs font-mono font-bold text-[#17352d] flex items-center gap-1.5">
                <span>👤</span> 01890047742
              </div>
              <div className="text-xs font-mono font-bold text-[#17352d] flex items-center gap-1.5">
                <span>👤</span> 01334432534
              </div>
            </div>
          </div>

          {/* Nagad list */}
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-white border border-[#ffe5db] p-1.5 flex items-center justify-center shadow-xs overflow-hidden shrink-0">
              <img src="/nagad.jpg" alt="Nagad" className="w-full h-full object-contain rounded-md" />
            </div>
            <div className="space-y-1">
              <strong className="text-xs font-black text-[#f35d22] block">
                {t("নগদ (Nagad)")}
              </strong>
              <div className="text-xs font-mono font-bold text-[#17352d] flex items-center gap-1.5">
                <span>👤</span> 01890047742
              </div>
            </div>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-center text-[11px] font-bold text-[#087f55] flex items-center justify-center gap-1.5">
          <span>🛡️</span>
          <span>{t("এই নাম্বার সমূহ আমার ব্যক্তিগত। নিরাপদে ব্যবহার করুন।")}</span>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          PAYMENT CONFIRMATION & TRXID MODAL
          ───────────────────────────────────────────── */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handlePaymentSubmit}
            className="bg-white rounded-[28px] border border-[#dfe9e5] max-w-sm w-full p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={method === "bkash" ? "/bkash.png" : "/nagad.jpg"}
                    alt={method}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="font-black text-sm text-[#17352d]">
                  {method === "bkash" ? t("বিকাশ") : t("নগদ")} {t("পেমেন্ট সম্পন্ন করুন")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="w-7 h-7 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {err && (
              <div className="p-3 rounded-xl bg-[#fff0f0] border border-[#fecaca] text-xs font-bold text-[#b82e2e]">
                ⚠️ {err}
              </div>
            )}

            {/* Step-by-step guidance */}
            <div className="p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#789089]">{t("প্রাপক নাম্বার:")}</span>
                <div className="flex items-center gap-1.5">
                  <strong className="font-mono text-sm text-[#17352d]">{selectedNumber}</strong>
                  <button
                    type="button"
                    onClick={() => handleCopyNumber(selectedNumber)}
                    className="px-2 py-0.5 rounded-md bg-[#eaf8f2] text-[10px] font-bold text-[#087f55]"
                  >
                    {copied ? t("কপি হয়েছে!") : t("কপি")}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[#789089]">{t("পেমেন্ট পরিমাণ:")}</span>
                <strong className="text-sm font-black text-[#087f55]">{money(amount)}</strong>
              </div>

              <p className="text-[11px] text-[#55746c] pt-1 border-t border-[#edf3f0]">
                💡 {t("আপনার")} {method === "bkash" ? "bKash" : "Nagad"} {t("অ্যাপ অথবা")} *{method === "bkash" ? "247" : "167"}# {t("ডায়াল করে")} <b>Send Money</b> {t("করুন এবং নিচের বক্সে তথ্য দিন।")}
              </p>
            </div>

            {/* Quick dial button */}
            <a
              href={`tel:${method === "bkash" ? "*247#" : "*167#"}`}
              className="w-full py-2.5 rounded-xl bg-[#eef9f4] hover:bg-[#d5f0e3] border border-[#bce8d2] text-xs font-black text-[#087f55] flex items-center justify-center gap-1.5 text-center"
            >
              <span>📞</span>
              <span>*{method === "bkash" ? "247" : "167"}# {t("ডায়াল করুন")}</span>
            </a>

            <div>
              <label className="block text-[11px] font-bold text-[#17352d] mb-1">
                {t("আপনার প্রেরক মোবাইল নাম্বার")}
              </label>
              <input
                type="tel"
                value={senderMobile}
                onChange={(e) => setSenderMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="input text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#17352d] mb-1">
                {t("TrxID / ট্রানজেকশন আইডি (ঐচ্ছিক)")}
              </label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder={t("যেমন: 9J47K2L8")}
                className="input text-xs font-mono uppercase"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary flex-1 py-3 rounded-xl text-xs font-bold"
              >
                {submitting ? t("যাচাই হচ্ছে...") : t("✓ পেমেন্ট কনফার্ম করুন")}
              </button>
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="btn-outline px-3 py-3 rounded-xl text-xs font-bold"
              >
                {t("বাতিল")}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          SUCCESS MODAL
          ───────────────────────────────────────────── */}
      {successResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-[28px] border border-[#dfe9e5] max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-16 h-16 rounded-full bg-[#eaf8f2] text-[#087f55] text-3xl grid place-items-center mx-auto">
              ✓
            </div>

            <div>
              <h3 className="text-base font-black text-[#17352d]">
                {t("পেমেন্ট রিকোয়েস্ট সফল!")}
              </h3>
              <p className="text-xs text-[#789089] mt-1">
                আপনার {successResult.method} পেমেন্ট তথ্য গৃহীত হয়েছে।
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] space-y-1.5 text-xs text-left">
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("পরিমাণ:")}</span>
                <strong className="font-black text-[#087f55]">{money(successResult.amount)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("প্রাপক:")}</span>
                <strong className="font-mono">{successResult.receiverNumber}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("ট্রানজেকশন:")}</span>
                <strong className="font-mono text-[#087f55]">{successResult.trxId}</strong>
              </div>
            </div>

            <button
              onClick={() => {
                setSuccessResult(null);
                setStep(1);
              }}
              className="w-full btn-primary py-3 rounded-xl text-xs font-bold"
            >
              {t("ঠিক আছে")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
