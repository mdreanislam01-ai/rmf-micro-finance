"use client";
import { t } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";
import Link from "next/link";
import { useState } from "react";

export default function ApplyPage() {
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    nid: "",
    address: "",
    amount: "",
    purpose: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setBusy(true);
    try {
      const res = await fetch("/api/public/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "আবেদন জমা করা যায়নি");
      setMsg(t("✅ আপনার ঋণ আবেদন সফলভাবে জমা হয়েছে! আমাদের প্রতিনিধি শীঘ্রই যোগাযোগ করবেন।"));
      setForm({ name: "", mobile: "", nid: "", address: "", amount: "", purpose: "" });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4fff9] via-[#e9f8f1] to-[#f4faf7] flex flex-col justify-between py-6 px-4">
      {/* Top Bar */}
      <header className="max-w-lg w-full mx-auto flex items-center justify-between py-2">
        <Link
          href="/"
          className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b] hover:bg-[#e9f8f1] transition"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <span className="font-extrabold text-lg text-[#103c32]">{t("অনলাইন ঋণ আবেদন")}</span>
        <LanguageToggle compact />
      </header>

      <div className="max-w-lg w-full mx-auto bg-white rounded-[28px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-6 sm:p-8 my-auto">
        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#087f5b] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(8,127,91,.25)] mb-3">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black text-[#103c32]">RMF Micro Finance</h1>
          <h2 className="text-lg font-extrabold text-[#087f5b] mt-0.5">{t("নতুন ক্ষুদ্রঋণের জন্য আবেদন")}</h2>
          <p className="text-xs text-[#70827d] mt-1">{t("ঘরে বসেই সহজে ক্ষুদ্র ও মাঝারি ব্যবসার ঋণ পান")}</p>
        </div>

        {err && (
          <div className="p-3.5 rounded-xl text-xs font-bold mb-4 bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e]">
            ⚠️ {err}
          </div>
        )}

        {msg && (
          <div className="p-3.5 rounded-xl text-xs font-bold mb-4 bg-[#e9f8f1] border border-[#bce8d2] text-[#087f5b]">
            {msg}
          </div>
        )}

        <form onSubmit={submit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#173b34] mb-1">{t("আপনার পূর্ণ নাম *")}</label>
            <input
              className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t("যেমন: মোঃ রহিম আলী")}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#173b34] mb-1">{t("মোবাইল নম্বর *")}</label>
            <input
              className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
              required
              inputMode="numeric"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="01XXXXXXXXX"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#173b34] mb-1">{t("এনআইডি নম্বর")}</label>
              <input
                className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                value={form.nid}
                onChange={(e) => setForm({ ...form, nid: e.target.value })}
                placeholder={t("জাতীয় পরিচয়পত্র")}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#173b34] mb-1">{t("প্রয়োজনীয় ঋণ (৳) *")}</label>
              <input
                className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b] font-bold text-[#087f5b]"
                required
                type="number"
                min={1000}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder={t("যেমন: 50000")}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পূর্ণ ঠিকানা")}</label>
            <input
              className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder={t("গ্রাম/রোড, ডাকঘর, থানা, জেলা")}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#173b34] mb-1">{t("ঋণের উদ্দেশ্য")}</label>
            <input
              className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder={t("যেমন: মুদি দোকান / ডেইরি ফার্ম / কৃষি কাজ")}
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-sm shadow-[0_4px_16px_rgba(8,127,91,.25)] transition duration-150 disabled:opacity-50 mt-2"
          >
            {busy ? t("আবেদন জমা হচ্ছে...") : t("📨 ঋণ আবেদন জমা দিন")}
          </button>

          <div className="flex justify-between items-center text-xs pt-3 border-t border-[#edf3f0]">
            <Link href="/customer/login" className="text-[#087f5b] font-bold hover:underline">
              {t("← কাস্টমার লগইন")}
            </Link>
            <Link href="/" className="text-[#70827d] font-bold hover:underline">
              {t("হোম পেজ")}
            </Link>
          </div>
        </form>
      </div>

      <div className="max-w-lg w-full mx-auto text-center mt-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#087f5b] bg-[#e9f8f1] px-4 py-2 rounded-full border border-[#bce8d2]">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span>{t("নিরাপদ, বিশ্বাসযোগ্য, আপনার পাশে")}</span>
        </div>
      </div>
    </main>
  );
}
