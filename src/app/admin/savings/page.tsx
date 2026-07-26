"use client";
import { useEffect, useState } from "react";

export default function SavingsPage() {
  const [txs, setTxs] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [form, setForm] = useState({ customerId: "", type: "DEPOSIT", amount: "", note: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () => {
    fetch("/api/admin/savings").then((r) => r.json()).then((d) => setTxs(d.transactions || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(load, []);

  const t = (n: number) => "৳ " + (n || 0).toLocaleString();
  const totalDeposit = txs.filter((x) => x.type === "DEPOSIT").reduce((s, x) => s + x.amount, 0);
  const totalWithdraw = txs.filter((x) => x.type === "WITHDRAW").reduce((s, x) => s + x.amount, 0);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/savings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else {
      setMsg(`✅ সঞ্চয় ${form.type === "DEPOSIT" ? "জমা" : "উত্তোলন"} সফল হয়েছে`);
      setForm({ customerId: "", type: "DEPOSIT", amount: "", note: "" });
      load();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-800">🏦 সঞ্চয় ব্যবস্থাপনা</h1>

      <div className="grid grid-cols-2 gap-4">
        <div className="card"><div className="text-xs font-bold text-slate-500">মোট জমা</div><div className="text-xl font-extrabold text-emerald-600">{t(totalDeposit)}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">মোট উত্তোলন</div><div className="text-xl font-extrabold text-orange-600">{t(totalWithdraw)}</div></div>
      </div>

      <form onSubmit={submit} className="card">
        <h2 className="font-bold mb-3">সঞ্চয় জমা / উত্তোলন এন্ট্রি</h2>
        {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 mb-3">{err}</div>}
        {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3 mb-3">{msg}</div>}
        <div className="grid md:grid-cols-5 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="label">কাস্টমার *</label>
            <select className="input" required value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">— নির্বাচন করুন —</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile}) — {t(c.savingBalance)}</option>)}
            </select>
          </div>
          <div><label className="label">ধরন</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="DEPOSIT">জমা</option><option value="WITHDRAW">উত্তোলন</option>
            </select></div>
          <div><label className="label">পরিমাণ (৳) *</label>
            <input className="input" type="number" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></div>
          <button className="btn-primary">💾 এন্ট্রি</button>
        </div>
      </form>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th">তারিখ</th><th className="th">কাস্টমার</th><th className="th">ধরন</th><th className="th">পরিমাণ</th><th className="th">মাধ্যম</th><th className="th">নোট</th></tr></thead>
            <tbody>
              {txs.map((tx) => (
                <tr key={tx.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="td">{new Date(tx.createdAt).toLocaleString()}</td>
                  <td className="td font-semibold">{tx.customer?.name}<div className="text-xs text-slate-400">{tx.customer?.mobile}</div></td>
                  <td className="td"><span className={`badge ${tx.type === "DEPOSIT" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>{tx.type === "DEPOSIT" ? "জমা" : "উত্তোলন"}</span></td>
                  <td className={`td font-bold ${tx.type === "DEPOSIT" ? "text-emerald-600" : "text-orange-600"}`}>{tx.type === "DEPOSIT" ? "+" : "-"}{t(tx.amount)}</td>
                  <td className="td">{tx.method}</td>
                  <td className="td max-w-[220px] truncate">{tx.note || "—"}</td>
                </tr>
              ))}
              {txs.length === 0 && <tr><td colSpan={6} className="td text-center py-8 text-slate-400">কোনো লেনদেন নেই</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
