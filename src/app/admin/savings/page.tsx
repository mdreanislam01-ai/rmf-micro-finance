"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CustomerPickerModal from "@/components/CustomerPickerModal";

export default function SavingsPage() {
  const [txs, setTxs] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [form, setForm] = useState({ customerId: "", type: "DEPOSIT", amount: "500", note: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [menuId, setMenuId] = useState<string | null>(null);

  const load = () => {
    fetch("/api/admin/savings").then((r) => r.json()).then((d) => setTxs(d.transactions || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(load, []);

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const totalSavings = txs.reduce((s, x) => s + (x.type === "DEPOSIT" ? x.amount : -x.amount), 0);
  const todayDeposit = txs.filter((x) => x.type === "DEPOSIT").reduce((s, x) => s + x.amount, 0);
  const todayWithdraw = txs.filter((x) => x.type === "WITHDRAW").reduce((s, x) => s + x.amount, 0);
  const saverCount = customers.length;

  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === form.customerId);
  }, [customers, form.customerId]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/savings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "সঞ্চয় এন্ট্রি করা যায়নি");
      setMsg(`✅ সঞ্চয় ${form.type === "DEPOSIT" ? t("জমা") : t("উত্তোলন")} সফল হয়েছে`);
      setShowForm(false);
      setForm({ customerId: "", type: "DEPOSIT", amount: "500", note: "" });
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Header matching Screen 8 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("সঞ্চয়")}</h1>
            <p className="text-xs text-[#789089]">{t("সঞ্চয় হিসাব ও লেনদেন খতিয়ান")}</p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="bg-[#087f55] hover:bg-[#056844] text-white px-4 py-2.5 rounded-2xl text-xs font-black shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>{t("সঞ্চয় এন্ট্রি")}</span>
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

      {/* 4 Summary Cards matching Screen 8 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট সঞ্চয়")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-1">
            {money(totalSavings)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("সঞ্চয়কারী")}</span>
          <strong className="text-lg font-black text-[#087f55] block mt-1">
            {saverCount} জন
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("আজকের জমা")}</span>
          <strong className="text-lg font-black text-[#2d79ad] block mt-1">
            {money(todayDeposit)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("আজকের উত্তোলন")}</span>
          <strong className="text-lg font-black text-[#b82e2e] block mt-1">
            {money(todayWithdraw)}
          </strong>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
          <h2 className="text-sm font-extrabold text-[#17352d]">{t("সঞ্চয় লেনদেনসমূহ")}</h2>
          <button
            onClick={() => setShowPicker(true)}
            className="text-xs font-bold text-[#087f55] hover:underline flex items-center gap-1"
          >
            <span>👥</span>
            <span>{t("গ্রাহক নির্বাচন করুন")}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {txs.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#789089]">{t("কোন সঞ্চয় লেনদেন পাওয়া যায়নি")}</div>
          ) : (
            txs.slice(0, 15).map((x, idx) => {
              const isLast2 = idx >= Math.min(txs.length, 15) - 2;
              return (
              <div
                key={x.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] relative"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl grid place-items-center text-sm font-black shrink-0 ${
                      x.type === "DEPOSIT" ? "bg-[#eaf8f2] text-[#087f55]" : "bg-[#fff0f0] text-[#b82e2e]"
                    }`}
                  >
                    {x.type === "DEPOSIT" ? "↓" : "↑"}
                  </div>
                  <div>
                    <strong className="block text-xs font-extrabold text-[#17352d]">
                      {x.customer?.name || "গ্রাহক সঞ্চয়"}
                    </strong>
                    <small className="text-[10px] text-[#789089]">
                      {x.type === "DEPOSIT" ? t("সঞ্চয় জমা") : t("সঞ্চয় উত্তোলন")} • {new Date(x.createdAt).toLocaleDateString("bn-BD")}
                    </small>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <strong
                    className={`text-xs font-black whitespace-nowrap ${
                      x.type === "DEPOSIT" ? "text-[#087f55]" : "text-[#b82e2e]"
                    }`}
                  >
                    {x.type === "DEPOSIT" ? "+" : "-"} {money(x.amount)}
                  </strong>

                  {/* Three-dot menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setMenuId(menuId === x.id ? null : x.id)}
                      className="w-8 h-8 rounded-lg grid place-items-center transition-colors text-[#526a64] hover:bg-[#eef3f1]"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <circle cx="12" cy="5" r="2" />
                        <circle cx="12" cy="12" r="2" />
                        <circle cx="12" cy="19" r="2" />
                      </svg>
                    </button>

                    {menuId === x.id && (
                      <>
                        {/* Overlay to close */}
                        <div
                          className="fixed inset-0 z-20"
                          onClick={() => setMenuId(null)}
                        />
                        {/* Dropdown */}
                        <div
                          className={`absolute right-0 z-30 w-36 rounded-2xl bg-white border border-[#e4eee9] shadow-xl py-1.5 ${
                            isLast2 ? "bottom-9" : "top-9"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setMenuId(null);
                              setForm({
                                customerId: x.customer?.id || "",
                                type: x.type,
                                amount: String(x.amount),
                                note: x.note || "",
                              });
                              setShowForm(true);
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-[#087f55] hover:bg-[#eaf8f2] transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
                            </svg>
                            {t("এডিট")}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              setMenuId(null);
                              const name = x.customer?.name || "গ্রাহক";
                              const typeLabel = x.type === "DEPOSIT" ? t("সঞ্চয় জমা") : t("সঞ্চয় উত্তোলন");
                              if (!confirm(`${name}-এর ${typeLabel} (৳${x.amount}) মুছে ফেলবেন?`)) return;
                              try {
                                const res = await fetch(`/api/admin/savings/${x.id}`, { method: "DELETE" });
                                const d = await res.json();
                                if (!res.ok) throw new Error(d.error || "মুছে ফেলা যায়নি");
                                setMsg("✅ লেনদেন মুছে ফেলা হয়েছে");
                                load();
                              } catch (e: any) {
                                setErr(e.message);
                              }
                            }}
                            className="w-full px-3.5 py-2.5 flex items-center gap-2.5 text-xs font-bold text-[#b82e2e] hover:bg-[#fff0f0] transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                            {t("ডিলিট")}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
              );
            })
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
          setShowForm(true);
        }}
      />

      {/* Savings Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={submit}
            className="bg-white rounded-3xl border border-[#e4eee9] max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <h3 className="font-extrabold text-sm text-[#17352d]">{t("সঞ্চয় জমা / উত্তোলন এন্ট্রি")}</h3>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Selected Customer Card or Button to Pick */}
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("গ্রাহক নির্বাচন")}</label>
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
                    {t("পরিবর্তন")}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="w-full py-3 px-4 rounded-2xl border-2 border-dashed border-[#087f55]/40 hover:border-[#087f55] bg-[#f6faf8] hover:bg-[#eaf8f2] text-xs font-bold text-[#087f55] flex items-center justify-center gap-2 transition"
                >
                  <span>👥</span>
                  <span>{t("গ্রাহক নির্বাচন করুন (খুঁজতে চাপুন)")}</span>
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("লেনদেনের ধরন")}</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input font-bold"
              >
                <option value="DEPOSIT">{t("সঞ্চয় জমা (Deposit)")}</option>
                <option value="WITHDRAW">{t("সঞ্চয় উত্তোলন (Withdraw)")}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("পরিমাণ (টাকা)")}</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder={t("যেমন: ৫০০")}
                className="input font-bold text-base text-[#087f55]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("মন্তব্য (ঐচ্ছিক)")}</label>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                placeholder={t("মন্তব্য লিখুন...")}
                className="input"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving || !form.customerId}
                className="btn-primary flex-1 py-3 text-xs font-bold disabled:opacity-50"
              >
                {saving ? t("সংরক্ষণ হচ্ছে...") : t("✓ নিশ্চিত করুন")}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-outline px-4 py-3 text-xs font-bold"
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
