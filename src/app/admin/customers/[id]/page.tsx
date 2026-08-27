"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { generateStatementPdf } from "@/lib/statementPdf";
import { generateReceiptPdf } from "@/lib/reportPdf";
import Agreement from "@/components/Agreement";

export default function CustomerProfile() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<"overview" | "loans" | "savings" | "tx">("overview");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busyPdf, setBusyPdf] = useState(false);
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [savingForm, setSavingForm] = useState({ type: "DEPOSIT", amount: "500", note: "" });

  const load = () => fetch(`/api/admin/customers/${id}`).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, [id]);

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();
  const c = data?.customer;

  const activeLoan = (data?.loans || []).find((l: any) => l.status === "ACTIVE") || (data?.loans || [])[0];
  const loanPrincipal = activeLoan?.principal || 0;
  const savingBal = c?.savingBalance || 0;
  const loanPaid = activeLoan?.paid || 0;
  const remainingDue = activeLoan ? Math.max(0, (activeLoan.totalPayable || (loanPrincipal * 1.1)) - loanPaid) : 0;

  async function addSaving(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/savings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: id, type: savingForm.type, amount: Number(savingForm.amount), note: savingForm.note }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else {
      setMsg(`✅ সঞ্চয় ${savingForm.type === "DEPOSIT" ? t("জমা") : t("উত্তোলন")} সফল`);
      setShowSavingModal(false);
      load();
    }
  }

  async function downloadPdf() {
    if (!data) return;
    setBusyPdf(true);
    try {
      await generateStatementPdf(data);
    } catch (e: any) {
      setErr(t("স্টেটমেন্ট তৈরি হয়নি: ") + e.message);
    } finally {
      setBusyPdf(false);
    }
  }

  if (!data) return <div className="p-8 text-center text-xs text-[#789089]">{t("তথ্য লোড হচ্ছে...")}</div>;

  return (
    <div className="space-y-4">
      {/* Header matching Screen 3 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("কাস্টমার বিস্তারিত")}</h1>
            <p className="text-xs text-[#789089]">{t("গ্রাহকের পূর্ণাঙ্গ হিসাব বিবরণী")}</p>
          </div>
        </div>

        <button
          onClick={downloadPdf}
          disabled={busyPdf}
          className="bg-[#087f55] hover:bg-[#056844] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>📥</span>
          <span>{busyPdf ? "PDF..." : t("স্টেটমেন্ট")}</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold">
          ⚠️ {err}
        </div>
      )}

      {/* Customer Profile Card matching Screen 3 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-2xl font-black shrink-0">
            {c?.name ? c.name[0] : "র"}
          </div>
          <div>
            <strong className="block text-base font-extrabold text-[#17352d]">
              {c?.name}
            </strong>
            <small className="text-xs text-[#789089] block mt-0.5">
              ID: {c?.code || `C-${c?.id}`} • {c?.mobile}
            </small>
            <span className="text-[11px] text-[#087f55] font-semibold block mt-0.5">
              {c?.address || "ঢাকা, বাংলাদেশ"}
            </span>
          </div>
        </div>

        {/* 4 Tabs matching Screen 3 */}
        <div className="grid grid-cols-4 gap-1 mt-4 pt-4 border-t border-[#edf3f0]">
          <button
            onClick={() => setTab("overview")}
            className={`py-2 text-xs font-bold rounded-xl transition ${
              tab === "overview" ? "bg-[#087f55] text-white" : "bg-[#f6faf8] text-[#789089]"
            }`}
          >
            {t("সারাংশ")}
          </button>
          <button
            onClick={() => setTab("loans")}
            className={`py-2 text-xs font-bold rounded-xl transition ${
              tab === "loans" ? "bg-[#087f55] text-white" : "bg-[#f6faf8] text-[#789089]"
            }`}
          >
            {t("ঋণ")}
          </button>
          <button
            onClick={() => setTab("savings")}
            className={`py-2 text-xs font-bold rounded-xl transition ${
              tab === "savings" ? "bg-[#087f55] text-white" : "bg-[#f6faf8] text-[#789089]"
            }`}
          >
            {t("সঞ্চয়")}
          </button>
          <button
            onClick={() => setTab("tx")}
            className={`py-2 text-xs font-bold rounded-xl transition ${
              tab === "tx" ? "bg-[#087f55] text-white" : "bg-[#f6faf8] text-[#789089]"
            }`}
          >
            {t("লেনদেন")}
          </button>
        </div>
      </div>

      {/* 4 Metric Grid matching Screen 3 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট ঋণ")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-1">
            {money(loanPrincipal)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট সঞ্চয়")}</span>
          <strong className="text-lg font-black text-[#087f55] block mt-1">
            {money(savingBal)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট পরিশোধ")}</span>
          <strong className="text-lg font-black text-[#2d79ad] block mt-1">
            {money(loanPaid)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("অবশিষ্ট বকেয়া")}</span>
          <strong className="text-lg font-black text-[#b82e2e] block mt-1">
            {money(remainingDue)}
          </strong>
        </div>
      </div>

      {/* Quick Action Grid (4 circular buttons) matching Screen 3 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-4 shadow-sm">
        <span className="block text-[11px] font-extrabold text-[#789089] uppercase tracking-wider mb-3">
          {t("কুইক অ্যাকশন")}
        </span>
        <div className="grid grid-cols-4 gap-2 text-center">
          <Link
            href="/admin/collection"
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-1">
              🧾
            </div>
            <span className="text-[10px] font-bold text-[#17352d]">{t("কিস্তি গ্রহণ")}</span>
          </Link>

          <button
            onClick={() => setShowSavingModal(true)}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-1">
              🏦
            </div>
            <span className="text-[10px] font-bold text-[#17352d]">{t("সঞ্চয় গ্রহণ")}</span>
          </button>

          <Link
            href="/admin/loans"
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-1">
              💰
            </div>
            <span className="text-[10px] font-bold text-[#17352d]">{t("নতুন ঋণ")}</span>
          </Link>

          <button
            onClick={downloadPdf}
            className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg mb-1">
              📖
            </div>
            <span className="text-[10px] font-bold text-[#17352d]">{t("লেনদেন")}</span>
          </button>
        </div>
      </div>

      {/* Saving Modal */}
      {showSavingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <form onSubmit={addSaving} className="bg-white rounded-3xl border border-[#e4eee9] max-w-sm w-full p-5 space-y-3 shadow-2xl">
            <h3 className="font-extrabold text-sm text-[#17352d]">{t("সঞ্চয় জমা / উত্তোলন")}</h3>
            <select
              className="input"
              value={savingForm.type}
              onChange={(e) => setSavingForm({ ...savingForm, type: e.target.value })}
            >
              <option value="DEPOSIT">{t("সঞ্চয় জমা")}</option>
              <option value="WITHDRAW">{t("সঞ্চয় উত্তোলন")}</option>
            </select>
            <input
              className="input font-bold"
              type="number"
              required
              value={savingForm.amount}
              onChange={(e) => setSavingForm({ ...savingForm, amount: e.target.value })}
              placeholder={t("পরিমাণ (৳)")}
            />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1 py-2.5 text-xs">{t("নিশ্চিত করুন")}</button>
              <button type="button" onClick={() => setShowSavingModal(false)} className="btn-outline px-3 py-2.5 text-xs">{t("বাতিল")}</button>
            </div>
          </form>
        </div>
      )}

      {/* Recent Transactions List matching Screen 3 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          {t("সর্বশেষ লেনদেন")}
        </h2>

        <div className="space-y-2">
          {(data.payments || []).slice(0, 8).map((p: any) => (
            <div
              key={p.id}
              className="flex items-center justify-between p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                  🧾
                </div>
                <div>
                  <strong className="block text-xs font-extrabold text-[#17352d]">{t("কিস্তি পরিশোধ")}</strong>
                  <small className="text-[10px] text-[#789089]">{new Date(p.createdAt).toLocaleDateString("bn-BD")}</small>
                </div>
              </div>
              <strong className="text-xs font-extrabold text-[#087f55]">{money(p.amount)}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
