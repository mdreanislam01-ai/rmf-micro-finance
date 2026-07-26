"use client";
import { useEffect, useState } from "react";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({ total: 0, disbursed: 0, expenses: 0 });
  const [customers, setCustomers] = useState<any[]>([]);
  const [form, setForm] = useState({ type: "EXPENSE", amount: "", description: "", customerId: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () => {
    fetch("/api/admin/payments").then((r) => r.json()).then((d) => {
      setPayments(d.payments || []);
      setSummary(d.summary || { total: 0, disbursed: 0, expenses: 0 });
    });
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(load, []);

  const t = (n: number) => "৳ " + (n || 0).toLocaleString();
  const typeLabel: any = { LOAN_DISBURSE: "লোন প্রদান", EXPENSE: "খরচ", SALARY: "বেতন", OTHER: "অন্যান্য" };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg("✅ পেমেন্ট এন্ট্রি হয়েছে"); setForm({ type: "EXPENSE", amount: "", description: "", customerId: "" }); load(); }
  }

  async function del(id: string) {
    if (!confirm("এই এন্ট্রিটি মুছে ফেলবেন?")) return;
    const res = await fetch(`/api/admin/payments/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else setErr((await res.json()).error);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-800">💳 পেমেন্ট ও খরচ</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="card"><div className="text-xs font-bold text-slate-500">মোট লোন প্রদান</div><div className="text-xl font-extrabold text-blue-600">{t(summary.disbursed)}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">মোট অন্যান্য খরচ</div><div className="text-xl font-extrabold text-red-600">{t(summary.expenses)}</div></div>
      </div>

      <form onSubmit={submit} className="card">
        <h2 className="font-bold mb-3">নতুন পেমেন্ট / খরচ এন্ট্রি</h2>
        {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 mb-3">{err}</div>}
        {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3 mb-3">{msg}</div>}
        <div className="grid md:grid-cols-4 gap-3 items-end">
          <div><label className="label">ধরন</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="EXPENSE">খরচ</option><option value="SALARY">বেতন</option><option value="OTHER">অন্যান্য</option>
            </select></div>
          <div><label className="label">পরিমাণ (৳) *</label>
            <input className="input" type="number" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
          <div><label className="label">কাস্টমার (ঐচ্ছিক)</label>
            <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">— নেই —</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div><label className="label">বিবরণ *</label>
            <input className="input" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="যেমন: অফিস ভাড়া" /></div>
        </div>
        <button className="btn-primary mt-4">💾 এন্ট্রি করুন</button>
        <p className="text-xs text-slate-400 mt-2">💡 লোন প্রদানের এন্ট্রি লোন তৈরির সময় স্বয়ংক্রিয়ভাবে হয়ে যায়।</p>
      </form>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th">তারিখ</th><th className="th">ধরন</th><th className="th">বিবরণ</th><th className="th">পরিমাণ</th><th className="th"></th></tr></thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="td">{new Date(p.date).toLocaleString()}</td>
                  <td className="td"><span className={`badge ${p.type === "LOAN_DISBURSE" ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}>{typeLabel[p.type] || p.type}</span></td>
                  <td className="td max-w-[300px] truncate">{p.description}</td>
                  <td className="td font-bold">{t(p.amount)}</td>
                  <td className="td"><button onClick={() => del(p.id)} className="text-red-500 hover:text-red-700 text-sm">🗑</button></td>
                </tr>
              ))}
              {payments.length === 0 && <tr><td colSpan={5} className="td text-center py-8 text-slate-400">কোনো এন্ট্রি নেই</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
