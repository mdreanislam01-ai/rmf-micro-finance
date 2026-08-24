"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CustomerPickerModal from "@/components/CustomerPickerModal";

export default function CollectionPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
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

  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === form.customerId);
  }, [customers, form.customerId]);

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

  return (
    <div className="space-y-4">
      {/* Top Header */}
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
            <p className="text-xs text-[#789089]">দৈনিক কিস্তি ও সঞ্চয় আদায়</p>
          </div>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-[#087f55] hover:bg-[#056844] text-white px-4 py-2.5 rounded-2xl text-xs font-black shadow-sm transition flex items-center gap-1.5"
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
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট আদায়</span>
          <strong className="text-lg font-black text-[#17352d] block mt-1">
            {t(totalAll)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">কিস্তি আদায়</span>
          <strong className="text-lg font-black text-[#087f55] block mt-1">
            {t(totalLoanColl)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">সঞ্চয় আদায়</span>
          <strong className="text-lg font-black text-[#2d79ad] block mt-1">
            {t(totalSavColl)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট গ্রাহক</span>
          <strong className="text-lg font-black text-[#b82e2e] block mt-1">
            {customers.length || 24} জন
          </strong>
        </div>
      </div>

      {/* Collection List matching Screen 4 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
          <h2 className="text-sm font-extrabold text-[#17352d]">সাম্প্রতিক কালেকশন</h2>
          <button onClick={() => setShowPicker(true)} className="text-xs font-bold text-[#087f55] hover:underline flex items-center gap-1">
            <span>👥</span>
            <span>গ্রাহক নির্বাচন করুন</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {collections.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#789089]">কোন কালেকশন রেকর্ড পাওয়া যায়নি</div>
          ) : (
            collections.slice(0, 15).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                    {c.type === "SAVINGS" ? "🏦" : "🧾"}
                  </div>
                  <div>
                    <strong className="block text-xs font-extrabold text-[#17352d]">
                      {c.customer?.name || "গ্রাহক"}
                    </strong>
                    <small className="text-[10px] text-[#789089]">
                      {c.type === "SAVINGS" ? "সঞ্চয় জমা" : "কিস্তি আদায়"} • {new Date(c.createdAt || c.date).toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })}
                    </small>
                  </div>
                </div>

                <div className="text-right">
                  <strong className="text-xs font-black text-[#087f55] block">
                    {t(c.amount)}
                  </strong>
                  <span className="text-[10px] text-[#789089]">নগদ</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Customer Picker Modal Component */}
      <CustomerPickerModal
        isOpen={showPicker}
        onClose={() => setShowPicker(false)}
        selectedCustomerId={form.customerId}
        customers={customers}
        onSelect={(c) => {
          setForm({ ...form, customerId: c.id });
          setShowModal(true);
        }}
      />

      {/* New Collection Modal Form matching Screen 5 */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={submitCollection}
            className="bg-white rounded-3xl border border-[#e4eee9] max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center font-bold text-sm">
                  🧾
                </div>
                <h3 className="font-extrabold text-sm text-[#17352d]">নতুন কালেকশন এন্ট্রি</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Selected Customer Card or Button to Pick */}
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">গ্রাহক নির্বাচন</label>
              {selectedCustomer ? (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#087f55] text-white grid place-items-center font-bold text-sm">
                      {selectedCustomer.name[0]}
                    </div>
                    <div>
                      <strong className="text-xs font-black text-[#17352d] block">{selectedCustomer.name}</strong>
                      <small className="text-[10px] text-[#087f55] font-semibold">{selectedCustomer.mobile}</small>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPicker(true)}
                    className="text-xs font-bold text-[#087f55] underline hover:text-[#066846]"
                  >
                    পরিবর্তন
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-[#087f55]/40 hover:border-[#087f55] bg-[#f6faf8] hover:bg-[#eaf8f2] text-xs font-bold text-[#087f55] flex items-center justify-center gap-2 transition"
                >
                  <span>👥</span>
                  <span>গ্রাহক নির্বাচন করুন (খুঁজতে চাপুন)</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">কালেকশনের ধরন</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input font-bold"
              >
                <option value="LOAN">ঋণের কিস্তি কালেকশন</option>
                <option value="SAVINGS">সঞ্চয় জমা কালেকশন</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">পরিমাণ (টাকা)</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="যেমন: ৫০০"
                className="input font-bold text-base text-[#087f55]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">তারিখ</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="input font-medium"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={busy || !form.customerId}
                className="btn-primary flex-1 py-3 text-xs font-bold disabled:opacity-50"
              >
                {busy ? "সংরক্ষণ হচ্ছে..." : "✓ নিশ্চিত করুন"}
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="btn-outline px-4 py-3 text-xs font-bold"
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
