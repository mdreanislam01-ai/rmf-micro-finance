"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function GuarantorsPage() {
  const [list, setList] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ customerId: "", name: "", mobile: "", relation: "", nid: "" });
  const [nidPreview, setNidPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const camInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    fetch("/api/admin/guarantors").then((r) => r.json()).then((d) => setList(d.guarantors || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(() => {
    load();
  }, []);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setNidPreview(url);
    }
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/guarantors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else {
      setMsg(t("✅ নতুন গ্যারান্টর সফলভাবে সংরক্ষণ করা হয়েছে"));
      setForm({ customerId: "", name: "", mobile: "", relation: "", nid: "" });
      setNidPreview(null);
      load();
    }
  }

  async function del(id: string) {
    if (!confirm("এই গ্যারান্টর মুছে ফেলবেন?")) return;
    const res = await fetch(`/api/admin/guarantors/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else setErr((await res.json()).error);
  }

  const custName = (id: string) => customers.find((c) => c.id === id)?.name || "—";

  return (
    <div className="space-y-4 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("গ্যারান্টর ব্যবস্থাপনা")}</h1>
            <p className="text-xs text-[#789089]">{t("গ্রান্টার NID ও গ্রুপ দায় পরিচালনা")}</p>
          </div>
        </div>
      </div>

      {msg && <div className="p-3.5 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2] text-xs font-bold text-[#087f55]">{msg}</div>}
      {err && <div className="p-3.5 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-xs font-bold text-[#b82e2e]">⚠️ {err}</div>}

      {/* Grantor Entry Form matching uploaded UI */}
      <form onSubmit={add} className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-black text-[#17352d] pb-2 border-b border-[#edf3f0]">
          {t("নতুন গ্রান্টার ফরম")}
        </h2>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("সংযুক্ত কাস্টমার")}</label>
            <select
              className="input text-xs"
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value })}
            >
              <option value="">{t("— নির্বাচন করুন —")}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.mobile})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("গ্রান্টারের নাম *")}</label>
            <input
              className="input text-xs"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t("যেমন: মোঃ আব্দুল করিম")}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("মোবাইল নম্বর *")}</label>
            <input
              className="input text-xs font-mono"
              required
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              placeholder="01XXXXXXXXX"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("সম্পর্ক")}</label>
            <input
              className="input text-xs"
              value={form.relation}
              onChange={(e) => setForm({ ...form, relation: e.target.value })}
              placeholder={t("যেমন: স্বামী / ভাই")}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("NID নম্বর")}</label>
            <input
              className="input text-xs font-mono"
              value={form.nid}
              onChange={(e) => setForm({ ...form, nid: e.target.value })}
              placeholder={t("10 বা 17 ডিজিটের NID")}
            />
          </div>
        </div>

        {/* NID Upload / Camera section matching uploads/index.html */}
        <div className="p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] space-y-2.5">
          <label className="block text-xs font-extrabold text-[#17352d]">{t("NID কার্ডের ছবি")}</label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => camInputRef.current?.click()}
              className="flex-1 py-2.5 rounded-xl bg-white border border-[#d9eae4] hover:bg-[#eaf8f2] text-xs font-bold text-[#087f55] flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span>📷</span>
              <span>{t("ছবি তুলুন")}</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 rounded-xl bg-white border border-[#d9eae4] hover:bg-[#eaf8f2] text-xs font-bold text-[#17352d] flex items-center justify-center gap-1.5 shadow-xs"
            >
              <span>📁</span>
              <span>{t("আপলোড করুন")}</span>
            </button>
          </div>

          <input
            ref={camInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {nidPreview && (
            <div className="relative rounded-2xl overflow-hidden border border-[#d9eae4] bg-white p-2 text-center">
              <img src={nidPreview} alt="NID Preview" className="max-h-48 mx-auto rounded-xl object-contain" />
              <button
                type="button"
                onClick={() => setNidPreview(null)}
                className="mt-2 text-[11px] text-red-500 font-bold hover:underline"
              >
                {t("✕ ছবি মুছুন")}
              </button>
            </div>
          )}
        </div>

        <button type="submit" className="w-full btn-primary py-3 rounded-2xl text-xs font-bold shadow-md">
          {t("✓ গ্রান্টার সংরক্ষণ করুন")}
        </button>
      </form>

      {/* Grantors List Table */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-black text-[#17352d] pb-2 border-b border-[#edf3f0]">
          নিবন্ধিত গ্রান্টার তালিকা ({list.length})
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#f6faf8] text-[#17352d]">
              <tr>
                <th className="p-2.5 text-left border-b border-[#edf3f0]">{t("নাম")}</th>
                <th className="p-2.5 text-left border-b border-[#edf3f0]">{t("মোবাইল")}</th>
                <th className="p-2.5 text-left border-b border-[#edf3f0]">{t("সম্পর্ক")}</th>
                <th className="p-2.5 text-left border-b border-[#edf3f0]">NID</th>
                <th className="p-2.5 text-left border-b border-[#edf3f0]">{t("কাস্টমার")}</th>
                <th className="p-2.5 text-center border-b border-[#edf3f0]">{t("অ্যাকশন")}</th>
              </tr>
            </thead>
            <tbody>
              {list.map((g) => (
                <tr key={g.id} className="border-b border-[#edf3f0] hover:bg-slate-50">
                  <td className="p-2.5 font-bold text-[#17352d]">{g.name}</td>
                  <td className="p-2.5 font-mono">{g.mobile}</td>
                  <td className="p-2.5">{g.relation || "—"}</td>
                  <td className="p-2.5 font-mono">{g.nid || "—"}</td>
                  <td className="p-2.5 text-[#087f55] font-semibold">{g.customerId ? custName(g.customerId) : "—"}</td>
                  <td className="p-2.5 text-center">
                    <button onClick={() => del(g.id)} className="text-xs font-bold text-red-500 hover:underline">
                      🗑
                    </button>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center text-[#789089] py-6">
                    {t("কোনো গ্রান্টার ডাটা পাওয়া যায়নি")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
