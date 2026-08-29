"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { telLink, smsLink } from "@/lib/contact";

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
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMobile, setEditMobile] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  function handleNidScan(e: ChangeEvent<HTMLInputElement>) {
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

  async function createCustomer(e: FormEvent) {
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

  function openEdit(c: any) {
    setEditId(c.id);
    setEditName(c.name || "");
    setEditMobile(c.mobile || "");
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault();
    if (!editId) return;
    setEditSaving(true);
    setErr("");
    try {
      const res = await fetch(`/api/admin/customers/${editId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName.trim(), mobile: editMobile.trim() }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || t("গ্রাহকের তথ্য আপডেট হয়নি"));
      setMsg(t("গ্রাহকের তথ্য আপডেট হয়েছে"));
      setEditId(null);
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setEditSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    setErr("");
    try {
      const res = await fetch(`/api/admin/customers/${deleteId}`, { method: "DELETE" });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || t("গ্রাহক মুছে ফেলা যায়নি"));
      setMsg(t("গ্রাহক মুছে ফেলা হয়েছে"));
      setDeleteId(null);
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setDeleting(false);
    }
  }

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

      {/* Customer cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#e4eee9] p-8 text-center text-xs text-[#789089]">
            {t("কোন গ্রাহক পাওয়া যায়নি")}
          </div>
        ) : (
          filtered.map((c) => {
            const activeLoan = (c.loans || []).find((l: any) => l.status === "ACTIVE") || (c.loans || [])[0];
            const loanPrincipal = activeLoan?.principal || 0;
            const collected = c.savingBalance || 0;
            const remainingDue =
              typeof c.totalDue === "number"
                ? c.totalDue
                : activeLoan
                ? Math.max(0, (activeLoan.totalPayable || loanPrincipal * 1.1) - (activeLoan.paid || 0))
                : 0;
            const callHref = telLink(c.mobile);
            const textHref = smsLink(c.mobile);
            const initial = (c.name || "C").trim().charAt(0).toUpperCase();

            return (
              <div
                key={c.id}
                className="rounded-[22px] bg-[#0b5740] p-3 shadow-[0_8px_22px_rgba(8,60,45,.28)]"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-12 h-12 shrink-0 rounded-full bg-white text-[#0b5740] grid place-items-center text-[22px] font-black">
                    {initial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/admin/customers/${c.id}`} className="block">
                      <strong className="block text-[16px] font-extrabold text-white truncate leading-tight">
                        {c.name}
                      </strong>
                    </Link>
                    <a href={callHref} className="mt-0.5 block text-[12px] text-white/75 font-semibold tracking-wide">
                      {c.mobile}
                    </a>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3">
                  <div className="flex items-center gap-1.5 border-r border-white/15 pr-1.5">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#d7f3e6] text-[#0b7a55] grid place-items-center">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <rect x="3" y="8" width="18" height="12" rx="2" />
                        <path d="M3 10h18" />
                        <path d="M12 8V6a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-white/70 leading-none">{t("ঋণ")}</div>
                      <div className="text-[13px] font-extrabold text-white mt-0.5 truncate">{money(loanPrincipal)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 border-r border-white/15 px-1.5">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#d7f3e6] text-[#0b7a55] grid place-items-center">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M12 4v12" />
                        <path d="M7 12l5 5 5-5" />
                        <path d="M5 20h14" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-white/70 leading-none">{t("সংগ্রহ")}</div>
                      <div className="text-[13px] font-extrabold text-white mt-0.5 truncate">{money(collected)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 pl-1.5">
                    <span className="w-8 h-8 shrink-0 rounded-full bg-[#f6d0d0] text-[#d32f2f] grid place-items-center">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <rect x="3" y="8" width="18" height="12" rx="2" />
                        <path d="M3 10h18" />
                        <path d="M16 8V6a2 2 0 0 0-2-2h0a2 2 0 0 0-2 2" />
                      </svg>
                    </span>
                    <div className="min-w-0">
                      <div className="text-[10px] text-white/70 leading-none">{t("বকেয়া")}</div>
                      <div className="text-[13px] font-extrabold text-[#ff8a8a] mt-0.5 truncate">{money(remainingDue)}</div>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  <a
                    href={callHref}
                    className="h-11 rounded-[12px] bg-[#17a56a] text-white flex items-center justify-center gap-1 active:scale-95"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.24 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 7a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.24 1z" />
                    </svg>
                    <span className="text-[11px] font-bold">{t("কল")}</span>
                  </a>
                  <a
                    href={textHref}
                    className="h-11 rounded-[12px] bg-[#1d6fe0] text-white flex items-center justify-center gap-1 active:scale-95"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                      <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2z" />
                    </svg>
                    <span className="text-[11px] font-bold">{t("SMS")}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="h-11 rounded-[12px] bg-[#f08c16] text-white flex items-center justify-center gap-1 active:scale-95"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                    </svg>
                    <span className="text-[11px] font-bold">{t("এডিট")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(c.id)}
                    className="h-11 rounded-[12px] bg-[#e4453a] text-white flex items-center justify-center gap-1 active:scale-95"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M3 6h18" />
                      <path d="M8 6V4h8v2" />
                      <path d="M19 6l-1 14H6L5 6" />
                    </svg>
                    <span className="text-[11px] font-bold">{t("ডিলিট")}</span>
                  </button>
                </div>
              </div>
                        );
          })
        )}
      </div>

      {editId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5" onClick={() => setEditId(null)}>
          <form
            onSubmit={saveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[430px] rounded-[20px] bg-white p-5 shadow-2xl space-y-3"
          >
            <h2 className="text-lg font-extrabold text-[#18352e]">{t("গ্রাহকের তথ্য সম্পাদনা")}</h2>
            <div>
              <label className="block text-[13px] text-[#667772] mb-1">{t("গ্রাহকের নাম")}</label>
              <input
                className="w-full rounded-[10px] border border-[#d5e2de] px-3 py-3 text-[15px] outline-none focus:border-[#087f55]"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-[13px] text-[#667772] mb-1">{t("মোবাইল নম্বর")}</label>
              <input
                className="w-full rounded-[10px] border border-[#d5e2de] px-3 py-3 text-[15px] font-mono outline-none focus:border-[#087f55]"
                value={editMobile}
                onChange={(e) => setEditMobile(e.target.value)}
                inputMode="tel"
                required
              />
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setEditId(null)} className="flex-1 rounded-[10px] bg-[#edf2f0] py-3 text-sm font-extrabold text-[#334740]">
                {t("বাতিল")}
              </button>
              <button type="submit" disabled={editSaving} className="flex-1 rounded-[10px] bg-[#07875f] py-3 text-sm font-extrabold text-white disabled:opacity-60">
                {editSaving ? t("সংরক্ষণ হচ্ছে...") : t("সংরক্ষণ")}
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-5" onClick={() => setDeleteId(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[430px] rounded-[20px] bg-white p-5 shadow-2xl space-y-3">
            <h2 className="text-lg font-extrabold text-[#18352e]">{t("গ্রাহক মুছে ফেলবেন?")}</h2>
            <p className="text-sm text-[#65756f]">
              “{customers.find((x) => x.id === deleteId)?.name}” {t("গ্রাহককে তালিকা থেকে মুছে ফেলা হবে।")}
            </p>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setDeleteId(null)} className="flex-1 rounded-[10px] bg-[#edf2f0] py-3 text-sm font-extrabold text-[#334740]">
                {t("বাতিল")}
              </button>
              <button type="button" onClick={confirmDelete} disabled={deleting} className="flex-1 rounded-[10px] bg-[#df2525] py-3 text-sm font-extrabold text-white disabled:opacity-60">
                {deleting ? t("মুছে ফেলা হচ্ছে...") : t("মুছে ফেলুন")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
