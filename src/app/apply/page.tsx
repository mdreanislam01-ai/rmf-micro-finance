"use client";
import Link from "next/link";
import { useState } from "react";

export default function ApplyPage() {
  const [form, setForm] = useState({ name: "", mobile: "", nid: "", address: "", amount: "", purpose: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg(""); setBusy(true);
    try {
      const res = await fetch("/api/public/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, amount: Number(form.amount) }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setMsg("✅ আপনার ঋণ আবেদন জমা হয়েছে। শীঘ্রই আমরা যোগাযোগ করব।");
      setForm({ name: "", mobile: "", nid: "", address: "", amount: "", purpose: "" });
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-6">
      <form onSubmit={submit} className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-7 space-y-4">
        <div className="text-center mb-2">
          <img src="/logo.png" alt="RMF" className="mx-auto h-16 w-16 rounded-2xl object-contain" />
          <h1 className="text-xl font-extrabold text-slate-800 mt-2">অনলাইন ঋণ আবেদন</h1>
          <p className="text-xs text-slate-500">RMF Micro Finance — ঘরে বসে আবেদন করুন</p>
        </div>
        {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{err}</div>}
        {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3">{msg}</div>}
        <div><label className="label">নাম *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">মোবাইল নম্বর *</label><input className="input" required inputMode="numeric" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="01XXXXXXXXX" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">এনআইডি</label><input className="input" value={form.nid} onChange={(e) => setForm({ ...form, nid: e.target.value })} /></div>
          <div><label className="label">প্রয়োজনীয় ঋণ (৳) *</label><input className="input" required type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
        </div>
        <div><label className="label">ঠিকানা</label><input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div><label className="label">ঋণের উদ্দেশ্য</label><input className="input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} placeholder="যেমন: ব্যবসা / কৃষি / শিক্ষা" /></div>
        <button className="btn-primary w-full py-3" disabled={busy}>{busy ? "জমা হচ্ছে..." : "📨 আবেদন জমা দিন"}</button>
        <div className="flex justify-between text-xs">
          <Link href="/customer/login" className="text-brand-700 font-semibold">কাস্টমার লগইন →</Link>
          <Link href="/customer/about" className="text-slate-500">আমাদের সম্পর্কে</Link>
        </div>
      </form>
    </main>
  );
}
