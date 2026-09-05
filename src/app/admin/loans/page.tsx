"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { calcLoan } from "@/lib/shared";
import CustomerPickerModal from "@/components/CustomerPickerModal";

const EMPTY = {
  customerId: "",
  principal: "50000",
  serviceChargePct: "10",
  installmentCount: "20",
  frequency: "WEEKLY",
  purpose: "",
};

export default function LoansPage() {
  const [loans, setLoans] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [q, setQ] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = () => {
    fetch("/api/admin/loans").then((r) => r.json()).then((d) => setLoans(d.loans || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(load, []);

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const totalDisbursed = loans.reduce((s, l) => s + (l.principal || 0), 0);
  const activeLoanCount = loans.filter((l) => l.status === "ACTIVE").length;
  const totalDue = loans.reduce((s, l) => s + Math.max(0, (l.totalPayable || (l.principal * 1.1)) - (l.paid || 0)), 0);
  const overdueCount = loans.filter((l) => l.status === "ACTIVE" && Math.max(0, (l.totalPayable || (l.principal * 1.1)) - (l.paid || 0)) > 0).length;

  const selectedCustomer = useMemo(() => {
    return customers.find((c) => c.id === form.customerId);
  }, [customers, form.customerId]);

  const isEditing = !!editingId;

  const statusLabel = (status: string) => {
    if (status === "PAID") return t("পরিশোধিত");
    if (status === "CLOSED") return t("বন্ধ");
    return t("চলমান");
  };

  function openNewForm() {
    setEditingId(null);
    setForm({ ...EMPTY });
    setShowForm(true);
    setErr("");
    setMsg("");
  }

  function openEditForm(l: any) {
    setEditingId(l.id);
    setForm({
      customerId: l.customer?.id || l.customerId,
      principal: String(l.principal),
      serviceChargePct: String(l.serviceChargePct),
      installmentCount: String(l.installmentCount),
      frequency: l.frequency,
      purpose: l.purpose || "",
    });
    setShowForm(true);
    setErr("");
    setMsg("");
  }

  async function submitLoan(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch(
        isEditing ? `/api/admin/loans/${editingId}` : "/api/admin/loans",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            principal: Number(form.principal),
            serviceChargePct: Number(form.serviceChargePct),
            installmentCount: Number(form.installmentCount),
          }),
        }
      );
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "ঋণ সংরক্ষণ করা যায়নি");
      setMsg(
        isEditing
          ? t("✅ ঋণ সফলভাবে আপডেট করা হয়েছে")
          : t("✅ নতুন ঋণ সফলভাবে প্রদান করা হয়েছে")
      );
      setShowForm(false);
      setForm({ ...EMPTY });
      setEditingId(null);
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteLoan(l: any) {
    setMenuId(null);
    const name = l.customer?.name || "গ্রাহক";
    if (!confirm(`${name}-এর ঋণ (৳${l.principal}) মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/loans/${l.id}`, { method: "DELETE" });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "মুছে ফেলা যায়নি");
      setMsg("✅ ঋণ মুছে ফেলা হয়েছে");
      load();
    } catch (e: any) {
      setErr(e.message);
    }
  }

  const breakdown = useMemo(() => {
    return calcLoan(
      Number(form.principal) || 0,
      Number(form.serviceChargePct) || 0,
      Number(form.installmentCount) || 1
    );
  }, [form.principal, form.serviceChargePct, form.installmentCount]);

  const filteredLoans = useMemo(() => {
    if (!q) return loans;
    return loans.filter(
      (l) =>
        l.customer?.name?.toLowerCase().includes(q.toLowerCase()) ||
        l.customer?.mobile?.includes(q) ||
        l.id?.includes(q)
    );
  }, [loans, q]);

  return (
    <div className="space-y-4">
      {/* Top Header matching Screen 6 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("লোন")}</h1>
            <p className="text-xs text-[#789089]">{t("সকল সক্রিয় ও সম্পন্ন ঋণের তালিকা")}</p>
          </div>
        </div>

        <button
          onClick={openNewForm}
          className="bg-[#087f55] hover:bg-[#056844] text-white px-4 py-2.5 rounded-2xl text-xs font-black shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>{t("নতুন ঋণ")}</span>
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

      {/* 4 Metric Cards matching Screen 6 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট লোন")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-1">
            {money(totalDisbursed)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("চলমান ঋণ")}</span>
          <strong className="text-lg font-black text-[#087f55] block mt-1">
            {activeLoanCount} টি
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট বকেয়া")}</span>
          <strong className="text-lg font-black text-[#2d79ad] block mt-1">
            {money(totalDue)}
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("ওভারডিউ")}</span>
          <strong className="text-lg font-black text-[#b82e2e] block mt-1">
            {overdueCount} টি
          </strong>
        </div>
      </div>

      {/* Loans List Section */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#edf3f0]">
          <h2 className="text-sm font-extrabold text-[#17352d]">{t("ঋণের তালিকা")}</h2>
          <div className="flex items-center gap-2">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("ঋণগ্রহীতা খুঁজুন...")}
              className="px-3 py-1.5 rounded-xl border border-[#dfe9e5] text-xs outline-none focus:border-[#087f55]"
            />
            <button
              onClick={() => setShowPicker(true)}
              className="text-xs font-bold text-[#087f55] px-2.5 py-1.5 rounded-xl bg-[#eaf8f2] hover:bg-[#d5f0e3] transition flex items-center gap-1"
            >
              <span>👥</span>
              <span>{t("গ্রাহক বাছুন")}</span>
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {filteredLoans.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#789089]">{t("কোন ঋণ পাওয়া যায়নি")}</div>
          ) : (
            filteredLoans.map((l, idx) => {
              const isLast2 = idx >= Math.min(filteredLoans.length, 15) - 2;
              const due = (l.totalPayable || (l.principal * 1.1)) - (l.paid || 0);
              return (
                <div
                  key={l.id}
                  className="p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-base font-black">
                        💰
                      </div>
                      <div>
                        <strong className="block text-sm font-black text-[#17352d]">
                          {l.customer?.name || "গ্রাহক"}
                        </strong>
                        <small className="text-[11px] text-[#789089]">
                          ID: {l.customer?.code || `C-${l.customerId}`} • {l.customer?.mobile}
                        </small>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                          l.status === "PAID"
                            ? "bg-[#eaf1fa] text-[#2d79ad]"
                            : l.status === "CLOSED"
                            ? "bg-[#eef3f1] text-[#789089]"
                            : "bg-[#dff5eb] text-[#087f55]"
                        }`}
                      >
                        {statusLabel(l.status)}
                      </span>

                      {/* Three-dot menu */}
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setMenuId(menuId === l.id ? null : l.id)}
                          className="w-8 h-8 rounded-lg grid place-items-center transition-colors text-[#526a64] hover:bg-[#eef3f1]"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <circle cx="12" cy="5" r="2" />
                            <circle cx="12" cy="12" r="2" />
                            <circle cx="12" cy="19" r="2" />
                          </svg>
                        </button>

                        {menuId === l.id && (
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
                                  openEditForm(l);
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
                                onClick={() => deleteLoan(l)}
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

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#edf3f0] text-center">
                    <div>
                      <span className="text-[10px] text-[#789089] block">{t("মূল ঋণ")}</span>
                      <strong className="text-xs font-black text-[#17352d]">{money(l.principal)}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#789089] block">{t("পরিশোধ")}</span>
                      <strong className="text-xs font-black text-[#087f55]">{money(l.paid || 0)}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-[#789089] block">{t("বকেয়া")}</span>
                      <strong className="text-xs font-black text-[#b82e2e]">
                        {money(Math.max(0, due))}
                      </strong>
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
          setEditingId(null);
          setForm({ ...form, customerId: c.id });
          setShowForm(true);
        }}
      />

      {/* New Loan Modal Form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <form
            onSubmit={submitLoan}
            className="bg-white rounded-3xl border border-[#e4eee9] max-w-md w-full p-6 space-y-3.5 shadow-2xl overflow-y-auto max-h-[90vh]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <h3 className="font-black text-sm text-[#17352d]">
                {isEditing ? t("ঋণ সম্পাদনা ফর্ম") : t("নতুন ঋণ প্রদান ফর্ম")}
              </h3>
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
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => setShowPicker(true)}
                      className="text-xs font-bold text-[#087f55] underline hover:text-[#066846]"
                    >
                      {t("পরিবর্তন")}
                    </button>
                  )}
                  {isEditing && (
                    <span className="text-[10px] font-bold text-[#789089]">{t("সম্পাদনায় লকড")}</span>
                  )}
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

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-[#17352d] mb-1">{t("মূল ঋণ (টাকা)")}</label>
                <input
                  className="input font-bold"
                  type="number"
                  required
                  value={form.principal}
                  onChange={(e) => setForm({ ...form, principal: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#17352d] mb-1">{t("সার্ভিস চার্জ (%)")}</label>
                <input
                  className="input font-bold"
                  type="number"
                  required
                  value={form.serviceChargePct}
                  onChange={(e) => setForm({ ...form, serviceChargePct: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-[#17352d] mb-1">{t("কিস্তি সংখ্যা")}</label>
                <input
                  className="input font-bold"
                  type="number"
                  required
                  value={form.installmentCount}
                  onChange={(e) => setForm({ ...form, installmentCount: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#17352d] mb-1">{t("ফ্রিকোয়েন্সি")}</label>
                <select
                  className="input font-bold"
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                >
                  <option value="DAILY">{t("দৈনিক")}</option>
                  <option value="WEEKLY">{t("সাপ্তাহিক")}</option>
                  <option value="MONTHLY">{t("মাসিক")}</option>
                </select>
              </div>
            </div>

            <div className="p-3 bg-[#f6faf8] rounded-2xl border border-[#e4eee9] text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("মোট পরিশোধযোগ্য:")}</span>
                <strong className="text-[#17352d]">{money(breakdown.totalReceivable)}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">{t("প্রতি কিস্তি:")}</span>
                <strong className="text-[#087f55]">{money(breakdown.installmentAmount)}</strong>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving || !form.customerId}
                className="btn-primary flex-1 py-3 text-xs font-bold disabled:opacity-50"
              >
                {saving
                  ? t("প্রক্রিয়াকরণ...")
                  : isEditing
                  ? t("✓ আপডেট নিশ্চিত করুন")
                  : t("✓ ঋণ প্রদান নিশ্চিত করুন")}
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
