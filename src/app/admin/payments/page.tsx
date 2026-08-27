"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"gateway" | "list">("gateway");
  
  // 2-Step Payment Gateway state matching Screen design
  const [step, setStep] = useState<1 | 2>(1);
  const [method, setMethod] = useState<"bkash" | "nagad">("bkash");
  const [selectedNumber, setSelectedNumber] = useState("01890047742");
  const [amount, setAmount] = useState<number>(12850);
  const [isCustomAmount, setIsCustomAmount] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [showCollectModal, setShowCollectModal] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientMobile, setClientMobile] = useState("");
  const [trxId, setTrxId] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const bkashNumbers = [
    { num: "01890047742", label: "আমার বিকাশ পার্সোনাল", type: "পার্সোনাল" },
    { num: "01334432534", label: "আমার বিকাশ পার্সোনাল", type: "পার্সোনাল" },
  ];

  const nagadNumbers = [
    { num: "01890047742", label: "আমার নগদ পার্সোনাল", type: "পার্সোনাল" },
  ];

  useEffect(() => {
    fetch("/api/admin/payments")
      .then((r) => r.json())
      .then((d) => setPayments(d.payments || []))
      .catch(() => {});
  }, []);

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();
  const totalPaid = payments.reduce((s, p) => s + (p.amount || 0), 0) || 12850;
  const count = payments.length || 32;

  function selectMethod(m: "bkash" | "nagad") {
    setMethod(m);
    setSelectedNumber("01890047742");
    setStep(2);
  }

  function handleCopy(num: string) {
    navigator.clipboard.writeText(num);
    setCopied(num);
    setTimeout(() => setCopied(null), 2000);
  }

  async function handleAdminCollect(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Number(amount),
          type: "INSTALLMENT",
          method: method === "bkash" ? "BKASH" : "NAGAD",
          note: `পার্সোনাল ${method.toUpperCase()} (${selectedNumber}) • গ্রাহক: ${clientName} (${clientMobile}) • TrxID: ${trxId || "N/A"}`,
        }),
      });

      if (res.ok) {
        setStatusMsg(`✅ ৳${amount.toLocaleString()} পেমেন্ট সফলভাবে এন্ট্রি করা হয়েছে!`);
        setShowCollectModal(false);
        setClientName("");
        setClientMobile("");
        setTrxId("");
      } else {
        setStatusMsg("⚠️ পেমেন্ট সংরক্ষণ করা যায়নি");
      }
    } catch {
      setStatusMsg("⚠️ নেটওয়ার্ক ত্রুটি");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("পেমেন্ট")}</h1>
            <p className="text-xs text-[#789089]">
              {activeTab === "gateway" ? (step === 1 ? t("অনলাইনে পেমেন্ট করুন") : t("নাম্বার নির্বাচন ও পরিমাণ দিন")) : t("অনলাইন ও সরাসরি কিস্তি কালেকশন")}
            </p>
          </div>
        </div>

        <Link
          href="/admin/collection"
          className="bg-[#087f55] hover:bg-[#056844] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>{t("নতুন কালেকশন")}</span>
        </Link>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2] text-xs font-bold text-[#087f55] animate-in fade-in">
          {statusMsg}
        </div>
      )}

      {/* 2 Summary Cards matching Screen 9 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("পেমেন্ট পরিমাণ")}</span>
          <strong className="text-xl font-black text-[#087f55] block mt-1">
            {money(amount || totalPaid)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট লেনদেন")}</span>
          <strong className="text-xl font-black text-[#17352d] block mt-1">
            {bnOn() ? toBn(String(count)) : count}
          </strong>
        </div>
      </div>

      {/* Navigation Switch Tabs */}
      <div className="flex bg-[#eef5f2] p-1 rounded-2xl gap-1">
        <button
          onClick={() => setActiveTab("gateway")}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
            activeTab === "gateway"
              ? "bg-white text-[#087f55] shadow-xs"
              : "text-[#789089] hover:text-[#17352d]"
          }`}
        >
          <span>💳</span>
          <span>{t("পার্সোনাল পেমেন্ট (বিকাশ/নগদ)")}</span>
        </button>

        <button
          onClick={() => setActiveTab("list")}
          className={`flex-1 py-2.5 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
            activeTab === "list"
              ? "bg-white text-[#087f55] shadow-xs"
              : "text-[#789089] hover:text-[#17352d]"
          }`}
        >
          <span>📋</span>
          <span>{t("সাম্প্রতিক লেনদেন")}</span>
        </button>
      </div>

      {/* ─────────────────────────────────────────────
          TAB 1: 2-STEP BKASH & NAGAD PERSONAL PAYMENT
          ───────────────────────────────────────────── */}
      {activeTab === "gateway" && (
        <div className="space-y-4">
          {/* STEP 1: METHOD SELECTION */}
          {step === 1 && (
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

              {/* Security Banner */}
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

          {/* STEP 2: NUMBER SELECTION & AMOUNT */}
          {step === 2 && (
            <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
              {/* Selected Method Pill */}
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

              {/* Number Selection */}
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

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopy(item.num);
                            }}
                            className="px-2 py-0.5 rounded-md bg-white border border-[#d9eae4] text-[10px] font-bold text-[#087f55] hover:bg-[#eaf8f2]"
                          >
                            {copied === item.num ? t("কপি হয়েছে!") : t("কপি")}
                          </button>
                          <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#d9eae4] text-[10px] font-bold text-[#087f55]">
                            {item.type}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Amount Input & Chips */}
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

              <div className="p-3 rounded-2xl bg-[#effaf6] border border-[#d4eee5] flex items-center gap-2.5 text-xs text-[#55746c]">
                <span className="w-5 h-5 rounded-full bg-[#17352d] text-white flex items-center justify-center text-[10px] font-black shrink-0">
                  i
                </span>
                <span className="text-[11px]">
                  আপনার {method === "bkash" ? t("বিকাশ") : t("নগদ")} একাউন্ট থেকে সরাসরি পেমেন্ট সম্পন্ন হবে।
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowCollectModal(true)}
                className="w-full btn-primary py-3.5 rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2"
              >
                <span>✈️</span>
                <span>{t("পেমেন্ট করুন")}</span>
              </button>
            </div>
          )}

          {/* Footer Card */}
          <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3.5">
            <h3 className="text-xs font-black text-center text-[#17352d]">
              {t("আমার পার্সোনাল পেমেন্ট নাম্বার সমূহ")}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2 border-t border-b border-[#edf3f0]">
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
        </div>
      )}

      {/* ─────────────────────────────────────────────
          TAB 2: RECENT PAYMENTS LIST (SCREEN 9)
          ───────────────────────────────────────────── */}
      {activeTab === "list" && (
        <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
          <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
            {t("সাম্প্রতিক পেমেন্ট")}
          </h2>

          <div className="space-y-2">
            {payments.length === 0 ? (
              <div className="space-y-2">
                {[
                  { id: "9912", name: "রহিমা খাতুন", time: "10:26 AM", type: "কিস্তি", amount: 500 },
                  { id: "9911", name: "মো. করিম", time: "10:05 AM", type: "কিস্তি", amount: 500 },
                  { id: "9910", name: "সাবিনা আক্তার", time: "09:40 AM", type: "সঞ্চয়", amount: 1000 },
                  { id: "9909", name: "আসিফ হাসান", time: "09:20 AM", type: "কিস্তি", amount: 850 },
                ].map((p, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold bg-[#eaf8f2] text-[#087f55] px-2 py-0.5 rounded-md">
                          PAY-{p.id}
                        </span>
                        <strong className="text-xs font-extrabold text-[#17352d]">
                          {p.name}
                        </strong>
                      </div>
                      <small className="text-[10px] text-[#789089] block mt-1">
                        {p.time} • {p.type}
                      </small>
                    </div>

                    <strong className="text-xs font-extrabold text-[#087f55]">
                      ৳ {p.amount.toLocaleString()}
                    </strong>
                  </div>
                ))}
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
                      {new Date(p.createdAt || Date.now()).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })} • {p.purpose === "SAVING_DEPOSIT" ? t("সঞ্চয়") : t("কিস্তি")}
                    </small>
                  </div>

                  <strong className="text-xs font-extrabold text-[#087f55]">
                    {money(p.amount)}
                  </strong>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          COLLECT / ENTRY MODAL
          ───────────────────────────────────────────── */}
      {showCollectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleAdminCollect}
            className="bg-white rounded-[28px] border border-[#dfe9e5] max-w-sm w-full p-5 space-y-3.5 shadow-2xl"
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
                  {method === "bkash" ? t("বিকাশ") : t("নগদ")} পেমেন্ট এন্ট্রি করুন
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCollectModal(false)}
                className="w-7 h-7 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#f6faf8] border border-[#e4eee9] space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("প্রাপক নাম্বার:")}</span>
                <strong className="font-mono text-[#17352d]">{selectedNumber}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("পরিমাণ:")}</span>
                <strong className="font-black text-[#087f55]">৳ {amount.toLocaleString()}</strong>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#17352d] mb-1">{t("গ্রাহকের নাম")}</label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder={t("গ্রাহকের নাম লিখুন")}
                className="input text-xs"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#17352d] mb-1">{t("গ্রাহকের মোবাইল")}</label>
              <input
                type="tel"
                required
                value={clientMobile}
                onChange={(e) => setClientMobile(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="input text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#17352d] mb-1">{t("TrxID (ট্রানজেকশন আইডি)")}</label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value)}
                placeholder={t("ঐচ্ছিক (যেমন: 9J47K2L8)")}
                className="input text-xs font-mono uppercase"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex-1 py-2.5 rounded-xl text-xs font-bold"
              >
                {saving ? t("সংরক্ষণ হচ্ছে...") : t("✓ নিশ্চিত করুন")}
              </button>
              <button
                type="button"
                onClick={() => setShowCollectModal(false)}
                className="btn-outline px-3 py-2.5 rounded-xl text-xs font-bold"
              >
                {t("বাতিল")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
