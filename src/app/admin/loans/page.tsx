"use client";
import { useEffect, useMemo, useState } from "react";
import { calcLoan } from "@/lib/shared";

const EMPTY = { customerId: "", principal: "", serviceChargePct: "10", installmentCount: "20", frequency: "WEEKLY", purpose: "" };

export default function LoansPage() {
  const [loans, setLoans] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });

  // table helpers
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "PAID">("ALL");

  const load = () => {
    fetch("/api/admin/loans").then((r) => r.json()).then((d) => setLoans(d.loans || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(load, []);

  const preview = calcLoan(Number(form.principal) || 0, Number(form.serviceChargePct) || 0, Number(form.installmentCount) || 0);
  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return loans.filter((l) => {
      if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
      if (!term) return true;
      const hay = `${l.customer?.name || ""} ${l.customer?.mobile || ""} ${l.purpose || ""}`.toLowerCase();
      return hay.includes(term);
    });
  }, [loans, q, statusFilter]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY });
    setErr("");
    setShowForm(true);
  }

  function openEdit(l: any) {
    setEditingId(l.id);
    setForm({
      customerId: l.customerId || l.customer?.id || "",
      principal: String(l.principal ?? ""),
      serviceChargePct: String(l.serviceChargePct ?? ""),
      installmentCount: String(l.installmentCount ?? ""),
      frequency: l.frequency || "WEEKLY",
      purpose: l.purpose || "",
    });
    setErr("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY });
    setErr("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg(""); setSaving(true);
    const payload = {
      ...form,
      principal: Number(form.principal),
      serviceChargePct: Number(form.serviceChargePct),
      installmentCount: Number(form.installmentCount),
    };
    try {
      const url = editingId ? `/api/admin/loans/${editingId}` : "/api/admin/loans";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg(editingId ? "✅ লোন সফলভাবে আপডেট করা হয়েছে" : "✅ লোন সফলভাবে প্রদান করা হয়েছে এবং পেমেন্ট এন্ট্রি হয়েছে");
      closeForm();
      load();
    } catch (e: any) { setErr(e.message); }
    finally { setSaving(false); }
  }

  async function removeLoan(l: any) {
    const name = l.customer?.name || "";
    if (!confirm(`আপনি কি নিশ্চিত?\n\n${name} এর লোন #${l.id.slice(-6)} এবং এর সকল কিস্তি রেকর্ড মুছে যাবে।\n(লোন প্রদানের ক্যাশ-আউট এন্ট্রি হিসাবের খাতিরে থেকে যাবে।)\n\nএই কাজটি আর ফেরানো যাবে না!`)) return;
    setMsg(""); setErr("");
    try {
      const res = await fetch(`/api/admin/loans/${l.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg("🗑 লোন এবং এর কিস্তিগুলো মুছে ফেলা হয়েছে");
      load();
    } catch (e: any) { setErr(e.message); }
  }

  async function toggleStatus(l: any) {
    const next = l.status === "ACTIVE" ? "PAID" : "ACTIVE";
    try {
      const res = await fetch(`/api/admin/loans/${l.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg(next === "PAID" ? "✅ লোন পরিশোধিত হিসেবে চিহ্নিত" : "🔁 লোন পুনরায় সক্রিয় করা হয়েছে");
      load();
    } catch (e: any) { setErr(e.message); }
  }

  const freqLabel: any = { DAILY: "দৈনিক", WEEKLY: "সাপ্তাহিক", MONTHLY: "মাসিক" };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">💰 লোন</h1>
        <button className="btn-primary" onClick={() => (showForm ? closeForm() : openCreate())}>
          {showForm ? "✕ বন্ধ" : "+ নতুন লোন"}
        </button>
      </div>

      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}
      {err && !showForm && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      {showForm && (
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="font-bold">{editingId ? `✏️ লোন সম্পাদনা (#${editingId.slice(-6)})` : "নতুন লোন এন্ট্রি"}</h2>
          {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{err}</div>}
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="label">কাস্টমার *</label>
              <select className="input" required disabled={!!editingId} value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
                <option value="">— নির্বাচন করুন —</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}
              </select>
              {editingId && <p className="text-xs text-slate-400 mt-1">সম্পাদনার সময় কাস্টমার পরিবর্তন করা যায় না।</p>}
            </div>
            <div><label className="label">মূল লোনের পরিমাণ (৳) *</label>
              <input className="input" type="number" required value={form.principal} onChange={(e) => setForm({ ...form, principal: e.target.value })} /></div>
            <div><label className="label">সার্ভিস চার্জ / ইন্টারেস্ট (%)</label>
              <input className="input" type="number" step="0.5" value={form.serviceChargePct} onChange={(e) => setForm({ ...form, serviceChargePct: e.target.value })} /></div>
            <div><label className="label">কিস্তি সংখ্যা *</label>
              <input className="input" type="number" required value={form.installmentCount} onChange={(e) => setForm({ ...form, installmentCount: e.target.value })} /></div>
            <div><label className="label">কিস্তির ধরন</label>
              <select className="input" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
                <option value="DAILY">দৈনিক</option>
                <option value="WEEKLY">সাপ্তাহিক</option>
                <option value="MONTHLY">মাসিক</option>
              </select></div>
            <div><label className="label">লোনের উদ্দেশ্য</label>
              <input className="input" value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} /></div>
          </div>

          <div className="rounded-2xl bg-brand-50 border border-brand-200 p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div><div className="text-xs text-brand-700 font-semibold">সার্ভিস চার্জ</div><b>{t(preview.serviceCharge)}</b></div>
            <div><div className="text-xs text-brand-700 font-semibold">মোট পরিশোধযোগ্য</div><b>{t(preview.totalReceivable)}</b></div>
            <div><div className="text-xs text-brand-700 font-semibold">প্রতি কিস্তি</div><b className="text-brand-700 text-lg">{t(preview.installmentAmount)}</b></div>
            <div><div className="text-xs text-brand-700 font-semibold">কিস্তি সংখ্যা</div><b>{form.installmentCount || 0}</b></div>
          </div>

          <div className="flex gap-3">
            <button type="submit" className="btn-primary" disabled={saving}>{saving ? "সংরক্ষণ হচ্ছে..." : editingId ? "💾 পরিবর্তন সংরক্ষণ করুন" : "💾 লোন প্রদান করুন"}</button>
            {editingId && <button type="button" className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50" onClick={closeForm}>বাতিল</button>}
          </div>
        </form>
      )}

      {/* Search + filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input className="input flex-1" placeholder="🔍 কাস্টমার নাম, মোবাইল বা উদ্দেশ্য দিয়ে খুঁজুন..." value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="flex gap-2">
          {(["ALL", "ACTIVE", "PAID"] as const).map((s) => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold border transition ${statusFilter === s ? "bg-brand-700 text-white border-brand-700" : "bg-white text-slate-600 border-slate-300 hover:bg-slate-50"}`}>
              {s === "ALL" ? "সব" : s === "ACTIVE" ? "সক্রিয়" : "পরিশোধিত"}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr><th className="th">কাস্টমার</th><th className="th">মূল লোন</th><th className="th">প্রাপ্য</th><th className="th">কিস্তি</th><th className="th">পরিশোধিত</th><th className="th">বকেয়া</th><th className="th">স্ট্যাটাস</th><th className="th">অ্যাকশন</th></tr>
            </thead>
            <tbody>
              {filtered.map((l) => (
                <tr key={l.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="td font-semibold">{l.customer?.name}<div className="text-xs text-slate-400">{l.customer?.mobile}</div>{l.purpose && <div className="text-xs text-slate-400">🎯 {l.purpose}</div>}</td>
                  <td className="td">{t(l.principal)}</td>
                  <td className="td">{t(l.totalReceivable)}</td>
                  <td className="td">{t(l.installmentAmount)} × {l.installmentCount}<div className="text-xs text-slate-400">{freqLabel[l.frequency] || l.frequency}</div></td>
                  <td className="td text-emerald-600">{t(l.paid)}</td>
                  <td className="td font-bold text-red-600">{t(l.due)}</td>
                  <td className="td">
                    <button onClick={() => toggleStatus(l)} title="স্ট্যাটাস পরিবর্তন করুন"
                      className={`badge cursor-pointer hover:opacity-80 ${l.status === "ACTIVE" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}>
                      {l.status === "ACTIVE" ? "সক্রিয়" : "পরিশোধিত"}
                    </button>
                  </td>
                  <td className="td">
                    <div className="flex gap-1.5 whitespace-nowrap">
                      <button onClick={() => openEdit(l)} title="সম্পাদনা" className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200">✏️</button>
                      <button onClick={() => removeLoan(l)} title="মুছুন" className="grid h-8 w-8 place-items-center rounded-lg bg-red-100 text-red-700 hover:bg-red-200">🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={8} className="td text-center py-8 text-slate-400">{loans.length === 0 ? "কোনো লোন নেই" : "কোনো মিল পাওয়া যায়নি"}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
