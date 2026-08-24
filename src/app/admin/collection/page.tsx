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
    method: "CASH",
    note: "",
  });

  const load = () => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []))
      .catch(() => {});
    fetch("/api/admin/collections")
      .then((r) => r.json())
      .then((d) => setCollections(d.collections || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  function safeTime(val: any) {
    if (!val) return "১০:০০ AM";
    try {
      const d = new Date(val);
      if (isNaN(d.getTime())) return "১০:০০ AM";
      return d.toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "১০:০০ AM";
    }
  }

  const totalLoanColl = useMemo(() => {
    return collections.reduce((s, c) => s + (Number(c.loanAmount) || (c.type === "LOAN" ? Number(c.amount) || 0 : 0)), 0);
  }, [collections]);

  const totalSavColl = useMemo(() => {
    return collections.reduce((s, c) => s + (Number(c.savingAmount) || (c.type === "SAVINGS" ? Number(c.amount) || 0 : 0)), 0);
  }, [collections]);

  const totalAll = totalLoanColl + totalSavColl;

  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === form.customerId);
  }, [customers, form.customerId]);

  async function submitCollection(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerId) {
      setErr("অনুগ্রহ করে একজন গ্রাহক নির্বাচন করুন");
      return;
    }
    const amt = Number(form.amount) || 0;
    if (amt <= 0) {
      setErr("সঠিক টাকার পরিমাণ লিখুন");
      return;
    }

    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const payload = {
        customerId: form.customerId,
        loanAmount: form.type === "LOAN" ? amt : 0,
        savingAmount: form.type === "SAVINGS" ? amt : 0,
        method: form.method || "CASH",
        date: form.date,
        note: form.note || (form.type === "LOAN" ? "দৈনিক কিস্তি কালেকশন" : "সঞ্চয় জমা"),
      };

      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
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
        method: "CASH",
        note: "",
      });
      load();
    } catch (e: any) {
      setErr(e.message || "সংরক্ষণ ব্যর্থ হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  function handlePrint() {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      try {
        window.print();
      } catch (err) {
        console.warn("Print error", err);
      }
    }
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">দৈনিক কালেকশন</h1>
            <p className="text-xs text-[#789089]">দৈনিক কিস্তি ও সঞ্চয় আদায়</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="bg-white hover:bg-[#f6faf8] text-[#087f55] border border-[#bce8d2] px-3 py-2 rounded-xl text-xs font-bold shadow-xs transition flex items-center gap-1.5"
          >
            <span>🖨️</span>
            <span>A4 PDF প্রিন্ট</span>
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
          >
            <span>＋</span>
            <span>নতুন কালেকশন</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold print:hidden">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold print:hidden">
          ⚠️ {err}
        </div>
      )}

      {/* 4 Summary Cards matching Screen 4 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 print:hidden">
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
            {customers.length || 0} জন
          </strong>
        </div>
      </div>

      {/* Collection List matching Screen 4 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3 print:hidden">
        <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
          <h2 className="text-sm font-extrabold text-[#17352d]">সাম্প্রতিক কালেকশন তালিকা</h2>
          <button onClick={() => setShowPicker(true)} className="text-xs font-bold text-[#087f55] hover:underline flex items-center gap-1">
            <span>👥</span>
            <span>গ্রাহক নির্বাচন করুন</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {collections.length === 0 ? (
            <div className="text-center py-8 text-[#789089] text-xs">
              আজকের কোনো কালেকশন এখনো এন্ট্রি করা হয়নি। উপরে <b className="text-[#087f55]">+ নতুন কালেকশন</b> বাটনে চাপ দিয়ে কালেকশন যোগ করুন।
            </div>
          ) : (
            collections.slice(0, 20).map((c, idx) => {
              const lAmt = Number(c.loanAmount) || 0;
              const sAmt = Number(c.savingAmount) || 0;
              const isSav = sAmt > 0 && lAmt === 0;
              const amt = lAmt + sAmt || Number(c.amount) || 0;
              const custName = c.customer?.name || "গ্রাহক";

              return (
                <div
                  key={c.id || idx}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl ${isSav ? "bg-[#e8f3fb] text-[#2d79ad]" : "bg-[#eaf8f2] text-[#087f55]"} grid place-items-center text-sm font-black shrink-0`}>
                      {isSav ? "🏦" : "🧾"}
                    </div>
                    <div>
                      <strong className="block text-xs font-extrabold text-[#17352d]">
                        {custName}
                      </strong>
                      <small className="text-[10px] text-[#789089]">
                        {isSav ? "সঞ্চয় জমা" : "কিস্তি আদায়"} • {safeTime(c.date || c.createdAt)}
                      </small>
                    </div>
                  </div>

                  <div className="text-right">
                    <strong className="text-xs font-black text-[#087f55] block">
                      ৳ {amt.toLocaleString()}
                    </strong>
                    <span className="text-[10px] text-[#789089]">{c.method === "BKASH" ? "বিকাশ" : c.method === "NAGAD" ? "নগদ (Nagad)" : "ক্যাশ"}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          PRINTABLE A4 LANDSCAPE COLLECTION REPORT
          ───────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4 print:p-0 print:border-0 print:shadow-none">
        <div className="flex items-center justify-between border-b-2 border-[#087f55] pb-3">
          <div className="flex items-center gap-3.5">
            <img
              src="/rmf-logo.jpg"
              alt="RMF Micro Finance"
              className="h-14 w-auto object-contain rounded-lg border border-[#e4eee9] print:h-16"
            />
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#17352d]">দৈনিক কালেকশন রিপোর্ট</h2>
              <p className="text-xs text-[#789089]">RMF Micro Finance • তারিখ: {new Date().toLocaleDateString("bn-BD")}</p>
            </div>
          </div>
          <button
            onClick={handlePrint}
            className="print:hidden btn-primary py-2 px-3.5 rounded-xl text-xs font-bold"
          >
            📄 PDF ডাউনলোড / Print
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#eef7f3] text-[#17352d]">
                <th className="border border-[#cfded9] p-2 text-left">ক্রমিক</th>
                <th className="border border-[#cfded9] p-2 text-left">গ্রাহকের নাম</th>
                <th className="border border-[#cfded9] p-2 text-left">মাধ্যম</th>
                <th className="border border-[#cfded9] p-2 text-right">কিস্তি</th>
                <th className="border border-[#cfded9] p-2 text-right">সঞ্চয়</th>
                <th className="border border-[#cfded9] p-2 text-right">মোট টাকা</th>
                <th className="border border-[#cfded9] p-2 text-center">সময়</th>
              </tr>
            </thead>
            <tbody>
              {collections.length === 0 ? (
                <tr>
                  <td colSpan={7} className="border border-[#cfded9] p-4 text-center text-[#789089]">
                    কোনো কালেকশন পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                collections.map((item: any, i: number) => {
                  const kisti = Number(item.loanAmount) || 0;
                  const sanchay = Number(item.savingAmount) || 0;
                  const total = kisti + sanchay || Number(item.amount) || 0;
                  return (
                    <tr key={item.id || i} className="hover:bg-slate-50 print:break-inside-avoid">
                      <td className="border border-[#cfded9] p-2 text-center">{i + 1}</td>
                      <td className="border border-[#cfded9] p-2 font-bold text-[#17352d]">
                        {item.customer?.name || item.name || "গ্রাহক"}
                      </td>
                      <td className="border border-[#cfded9] p-2">{item.method || "ক্যাশ"}</td>
                      <td className="border border-[#cfded9] p-2 text-right font-mono font-bold text-[#087f55]">
                        ৳ {kisti.toLocaleString()}
                      </td>
                      <td className="border border-[#cfded9] p-2 text-right font-mono font-bold text-[#2d79ad]">
                        ৳ {sanchay.toLocaleString()}
                      </td>
                      <td className="border border-[#cfded9] p-2 text-right font-mono font-black text-[#17352d]">
                        ৳ {total.toLocaleString()}
                      </td>
                      <td className="border border-[#cfded9] p-2 text-center text-[#789089]">
                        {safeTime(item.date || item.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex justify-between items-center pt-3 border-t border-[#edf3f0] text-xs">
          <span className="text-[#789089]">
            RMF Micro Finance • নিরাপদ সেবা • আপনার স্বপ্ন, আমাদের উদ্যোগ
          </span>
          <strong className="text-sm font-black text-[#087f55]">
            মোট কালেকশন: ৳ {totalAll.toLocaleString()}
          </strong>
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
          setShowPicker(false);
          setShowModal(true);
        }}
      />

      {/* New Collection Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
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

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">গ্রাহক নির্বাচন</label>
              {selectedCustomer ? (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2]">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#087f55] text-white grid place-items-center font-bold text-sm">
                      {(selectedCustomer.name || "গ")[0]}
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
              <label className="block text-xs font-bold text-[#17352d] mb-1">মাধ্যম</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="input font-bold"
              >
                <option value="CASH">ক্যাশ (নগদ)</option>
                <option value="BKASH">বিকাশ (bKash)</option>
                <option value="NAGAD">নগদ (Nagad)</option>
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
