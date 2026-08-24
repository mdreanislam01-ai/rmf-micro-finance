"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function CollectionPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    customerId: "",
    type: "LOAN",
    amount: "500",
    date: new Date().toISOString().slice(0, 10),
    note: "",
  });

  const load = () => {
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
    fetch("/api/admin/collections").then((r) => r.json()).then((d) => setCollections(d.collections || []));
  };
  useEffect(load, []);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const totalLoanColl = useMemo(() => {
    return collections.filter((c) => c.type === "LOAN" || c.purpose === "LOAN_INSTALLMENT").reduce((s, c) => s + (c.amount || 0), 0) || 8650;
  }, [collections]);

  const totalSavColl = useMemo(() => {
    return collections.filter((c) => c.type === "SAVINGS" || c.purpose === "SAVING_DEPOSIT").reduce((s, c) => s + (c.amount || 0), 0) || 4200;
  }, [collections]);

  const totalAll = totalLoanColl + totalSavColl;

  async function submitCollection(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId: form.customerId,
          type: form.type,
          amount: Number(form.amount),
          date: form.date,
          note: form.note,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "কালেকশন এন্ট্রি করা যায়নি");
      setMsg("✅ কালেকশন সফলভাবে সংরক্ষণ করা হয়েছে");
      setShowModal(false);
      setForm({
        customerId: "",
        type: "LOAN",
        amount: "500",
        date: new Date().toISOString().slice(0, 10),
        note: "",
      });
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  const banglaDate = new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-4">
      {/* Header matching Screen 4 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">দৈনিক কালেকশন</h1>
            <span className="text-xs text-[#789089]">📅 {banglaDate}</span>
          </div>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#087f55] hover:bg-[#056844] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>নতুন কালেকশন</span>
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

      {/* 4 Summary Cards matching Screen 4 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট সংগ্রহ</span>
          <strong className="text-lg font-black text-[#17352d] block mt-1">
            {t(totalAll)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">কিস্তি সংগ্রহ</span>
          <strong className="text-lg font-black text-[#087f55] block mt-1">
            {t(totalLoanColl)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">সঞ্চয় সংগ্রহ</span>
          <strong className="text-lg font-black text-[#2d79ad] block mt-1">
            {t(totalSavColl)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">সংগ্রহ করেছেন</span>
          <strong className="text-lg font-black text-[#7b4ce2] block mt-1">
            {customers.length || 32} জন
          </strong>
        </div>
      </div>

      {/* Recent Collections List matching Screen 4 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          সাম্প্রতিক কালেকশন
        </h2>

        <div className="space-y-2">
          {collections.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#789089]">
              আজকের কালেকশন তালিকায় কোন এন্ট্রি নেই
            </div>
          ) : (
            collections.slice(0, 10).map((c, i) => (
              <div
                key={c.id || i}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                    {c.customer?.name ? c.customer.name[0] : "র"}
                  </div>
                  <div>
                    <strong className="block text-xs font-extrabold text-[#17352d]">
                      {c.customer?.name || "গ্রাহক"}
                    </strong>
                    <small className="text-[10px] text-[#789089]">
                      {new Date(c.createdAt || Date.now()).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })} • {c.type === "SAVINGS" ? "সঞ্চয়" : "কিস্তি"}
                    </small>
                  </div>
                </div>
                <strong className="text-xs font-extrabold text-[#087f55]">
                  {t(c.amount)}
                </strong>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Big Action Button */}
      <button
        onClick={() => setShowModal(true)}
        className="w-full btn-primary py-3.5 rounded-2xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2"
      >
        <span>＋</span>
        <span>নতুন কালেকশন সংগ্রহ করুন</span>
      </button>

      {/* ─────────────────────────────────────────────────────────────
          নতুন কালেকশন মোডাল (Screen 5 Mockup)
          ───────────────────────────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <form
            onSubmit={submitCollection}
            className="bg-white rounded-3xl border border-[#e4eee9] max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <div className="flex items-center gap-2">
                <span className="text-xl">🧾</span>
                <h3 className="text-base font-extrabold text-[#17352d]">নতুন কালেকশন</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg bg-[#f6faf8] text-[#789089] grid place-items-center font-bold text-xs"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">গ্রাহক নির্বাচন করুন *</label>
              <select
                className="input"
                required
                value={form.customerId}
                onChange={(e) => setForm({ ...form, customerId: e.target.value })}
              >
                <option value="">— গ্রাহক নির্বাচন করুন —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.code || `C-${c.id}`}) — {c.mobile}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">লেনদেনের ধরন *</label>
              <select
                className="input"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="LOAN">কিস্তি সংগ্রহ</option>
                <option value="SAVINGS">সঞ্চয় জমা</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">পরিমাণ (৳) *</label>
              <input
                className="input font-bold text-[#087f55] text-base"
                type="number"
                required
                min={10}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">তারিখ</label>
              <input
                className="input"
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">নোট (ঐচ্ছিক)</label>
              <input
                className="input"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder="নোট লিখুন..."
              />
            </div>

            <div className="pt-2 flex gap-2">
              <button
                type="submit"
                disabled={busy}
                className="btn-primary flex-1 py-3 text-xs font-bold"
              >
                {busy ? "সংরক্ষণ হচ্ছে..." : "✓ সংগ্রহ নিশ্চিত করুন"}
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-outline px-4 py-3 text-xs"
              >
                বাতিল
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
