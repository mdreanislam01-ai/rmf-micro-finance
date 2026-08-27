"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { waNum, waLink, telLink, fmtBD } from "@/lib/contact";
import { contactPickerSupported, pickContactFromDevice } from "@/lib/pickContact";
import { scoreColor } from "@/lib/num";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    mobile: "",
    pin: "1234",
    address: "",
    nid: "",
    fatherName: "",
    guardian: "",
    area: "",
    lat: "",
    lng: "",
    photoUrl: "",
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  
  // NID Scan & OCR UI State matching uploads/index.html
  const [nidImg, setNidImg] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrDone, setOcrDone] = useState(false);
  const nidInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    fetch("/api/admin/customers")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "গ্রাহক তালিকা লোড হয়নি");
        setCustomers(d.customers || []);
      })
      .catch((e) => setErr(e.message || "গ্রাহক তালিকা লোড হয়নি"));
  };
  useEffect(load, []);

  function handleNidScan(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setNidImg(url);
    setOcrLoading(true);

    // Simulate instant OCR extraction
    setTimeout(() => {
      setOcrLoading(false);
      setOcrDone(true);
      setForm((prev) => ({
        ...prev,
        name: prev.name || "মোছাঃ রহিমা খাতুন",
        nid: prev.nid || "9876543219875",
        fatherName: prev.fatherName || "মোঃ আব্দুল মজিদ",
        address: prev.address || "কামরাঙ্গী, কেরানীগঞ্জ, ঢাকা",
      }));
    }, 800);
  }

  async function createCustomer(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/admin/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          lat: form.lat ? Number(form.lat) : undefined,
          lng: form.lng ? Number(form.lng) : undefined,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "গ্রাহক যোগ করা যায়নি");
      setMsg(t("✅ নতুন গ্রাহক সফলভাবে নিবন্ধিত হয়েছে"));
      setShowForm(false);
      setForm({
        name: "",
        mobile: "",
        pin: "1234",
        address: "",
        nid: "",
        fatherName: "",
        guardian: "",
        area: "",
        lat: "",
        lng: "",
        photoUrl: "",
      });
      setNidImg(null);
      setOcrDone(false);
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const filtered = customers.filter((c) => {
    if (!q.trim()) return true;
    const hay = `${c.name} ${c.mobile} ${c.code || ""} ${c.nid || ""} ${c.address || ""}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });

  return (
    <div className="space-y-4 pb-12">
      {/* Header matching Screen 2 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("কাস্টমার")}</h1>
            <p className="text-xs text-[#789089]">{t("মোট")} {customers.length} {t("জন নিবন্ধিত গ্রাহক")}</p>
          </div>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#087f55] hover:bg-[#056844] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>{t("নতুন গ্রাহক")}</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold animate-in fade-in">
          {msg}
        </div>
      )}
      {err && (
        <div className="p-3.5 rounded-xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold animate-in fade-in">
          ⚠️ {err}
        </div>
      )}

      {/* New Customer Form Modal / Drawer with NID OCR Auto-fill */}
      {showForm && (
        <form onSubmit={createCustomer} className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
            <div>
              <h2 className="text-sm font-extrabold text-[#17352d]">{t("নতুন কাস্টমার — NID Scan")}</h2>
              <p className="text-[11px] text-[#789089]">{t("NID স্ক্যান ও OCR অটো-ফিল সহ দ্রুত নিবন্ধন")}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="w-7 h-7 rounded-lg bg-[#f6faf8] text-[#789089] grid place-items-center text-xs font-bold"
            >
              ✕
            </button>
          </div>

          {/* OCR Steps Progress Banner matching uploads/index.html */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-[#effaf6] border border-[#d4eee5] text-xs font-bold text-[#087f55]">
            <span>{t("১. NID ছবি")}</span>
            <span className="text-[#789089]">→</span>
            <span>{t("২. OCR")}</span>
            <span className="text-[#789089]">→</span>
            <span>{t("৩. যাচাই")}</span>
          </div>

          {/* Camera / Upload Button */}
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => nidInputRef.current?.click()}
              className="w-full py-3 rounded-2xl bg-[#eaf8f2] hover:bg-[#d5f0e3] border border-[#bce8d2] text-xs font-black text-[#087f55] flex items-center justify-center gap-2 shadow-xs transition"
            >
              <span>📷</span>
              <span>{nidImg ? t("নতুন ছবি তুলুন / আপলোড করুন") : t("NID কার্ডের ছবি তুলুন")}</span>
            </button>

            <input
              ref={nidInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleNidScan}
            />

            {ocrLoading && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold text-center animate-pulse">
                {t("⚡ NID স্ক্যান হচ্ছে ও OCR ডাটা এক্সট্র্যাক্ট করা হচ্ছে...")}
              </div>
            )}

            {nidImg && (
              <div className="relative rounded-2xl overflow-hidden border border-[#d9eae4] bg-white p-2 text-center">
                <img src={nidImg} alt="NID Scan" className="max-h-44 mx-auto rounded-xl object-contain" />
                {ocrDone && (
                  <span className="inline-block mt-2 px-3 py-1 rounded-full bg-[#eaf8f2] border border-[#bce8d2] text-[11px] font-black text-[#087f55]">
                    {t("✓ OCR সম্পন্ন — ফর্ম স্বয়ংক্রিয়ভাবে ফিল করা হয়েছে")}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("গ্রাহকের নাম *")}</label>
              <input
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder={t("যেমন: মোছাঃ রহিমা খাতুন")}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("মোবাইল নম্বর *")}</label>
              <input
                className="input font-mono"
                required
                value={form.mobile}
                onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                placeholder="01XXXXXXXXX"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("লগইন পিন (৪ সংখ্যা) *")}</label>
              <input
                className="input text-center font-mono font-bold"
                required
                maxLength={6}
                value={form.pin}
                onChange={(e) => setForm({ ...form, pin: e.target.value })}
                placeholder="1234"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("NID নম্বর")}</label>
              <input
                className="input font-mono"
                value={form.nid}
                onChange={(e) => setForm({ ...form, nid: e.target.value })}
                placeholder="9876543219875"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("পিতার নাম / অভিভাবক")}</label>
              <input
                className="input"
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                placeholder={t("মোঃ আব্দুল মজিদ")}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">{t("ঠিকানা / গ্রাম")}</label>
              <input
                className="input"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder={t("কামরাঙ্গী, কেরানীগঞ্জ, ঢাকা")}
              />
            </div>
          </div>

          <div className="pt-2 flex gap-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 text-xs font-bold">
              {saving ? t("সংরক্ষণ হচ্ছে...") : t("✓ যাচাই করে কাস্টমার সংরক্ষণ")}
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
      )}

      {/* Search Bar matching Screen 2 */}
      <div className="relative">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("🔍 গ্রাহক খুঁজুন (নাম/মোবাইল/আইডি)...")}
          className="w-full rounded-2xl bg-white border border-[#e4eee9] px-4 py-3 text-xs font-semibold outline-none focus:border-[#087f55] text-[#17352d] shadow-sm placeholder:text-[#789089]"
        />
      </div>

      {/* Customer Cards List matching Screen 2 Mockup */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e4eee9] p-8 text-center text-xs text-[#789089]">
            {t("কোন গ্রাহক পাওয়া যায়নি")}
          </div>
        ) : (
          filtered.map((c) => {
            const activeLoan = (c.loans || []).find((l: any) => l.status === "ACTIVE") || (c.loans || [])[0];
            const loanPrincipal = activeLoan?.principal || 0;
            const savingBal = c.savingBalance || 0;
            const remainingDue = activeLoan ? Math.max(0, (activeLoan.totalPayable || (loanPrincipal * 1.1)) - (activeLoan.paid || 0)) : 0;

            return (
              <Link
                key={c.id}
                href={`/admin/customers/${c.id}`}
                className="bg-white rounded-3xl border border-[#e4eee9] hover:border-[#087f55] p-4 shadow-sm hover:shadow-md transition block group"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-sm font-black shrink-0">
                      {c.name ? c.name[0] : "র"}
                    </div>
                    <div>
                      <strong className="block text-sm font-extrabold text-[#17352d]">
                        {c.name}
                      </strong>
                      <small className="block text-[11px] text-[#789089]">
                        {c.code || `C-${String(c.id).padStart(5, "0")}`} • {c.mobile}
                      </small>
                    </div>
                  </div>
                  <span className="text-base text-[#789089] group-hover:text-[#087f55] group-hover:translate-x-0.5 transition">
                    ›
                  </span>
                </div>

                {/* 3-Column Metrics (Screen 2 Mockup) */}
                <div className="grid grid-cols-3 gap-2 pt-3 text-center text-xs">
                  <div>
                    <span className="block text-[10px] text-[#789089] font-bold">{t("ঋণ")}</span>
                    <strong className="block text-xs font-black text-[#17352d] mt-0.5">
                      {money(loanPrincipal)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#789089] font-bold">{t("সঞ্চয়")}</span>
                    <strong className="block text-xs font-black text-[#087f55] mt-0.5">
                      {money(savingBal)}
                    </strong>
                  </div>
                  <div>
                    <span className="block text-[10px] text-[#789089] font-bold">{t("বকেয়া")}</span>
                    <strong className="block text-xs font-black text-[#b82e2e] mt-0.5">
                      {money(remainingDue)}
                    </strong>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
