"use client";
import { useEffect, useState } from "react";

export default function GuarantorsPage() {
  const [list, setList] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ customerId: "", name: "", mobile: "", relation: "", nid: "" });

  const load = () => {
    fetch("/api/admin/guarantors").then((r) => r.json()).then((d) => setList(d.guarantors || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(() => {
    load();
  }, []);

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
    else { setMsg("✅ গ্যারান্টর যোগ হয়েছে"); setForm({ customerId: "", name: "", mobile: "", relation: "", nid: "" }); load(); }
  }
  async function del(id: string) {
    if (!confirm("এই গ্যারান্টর মুছে ফেলবেন?")) return;
    const res = await fetch(`/api/admin/guarantors/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else setErr((await res.json()).error);
  }

  const custName = (id: string) => customers.find((c) => c.id === id)?.name || "—";

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-800">👥 গ্যারান্টর / গ্রুপ দায়</h1>
      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      <form onSubmit={add} className="card grid md:grid-cols-3 gap-3">
        <div><label className="label">সংযুক্ত কাস্টমার</label>
          <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
            <option value="">— নির্বাচন —</option>
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}
          </select></div>
        <div><label className="label">নাম *</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="label">মোবাইল *</label><input className="input" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
        <div><label className="label">সম্পর্ক</label><input className="input" value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} placeholder="যেমন: স্বামী / ভাই" /></div>
        <div><label className="label">এনআইডি</label><input className="input" value={form.nid} onChange={(e) => setForm({ ...form, nid: e.target.value })} /></div>
        <div className="flex items-end"><button className="btn-primary w-full">+ যোগ করুন</button></div>
      </form>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th">নাম</th><th className="th">মোবাইল</th><th className="th">সম্পর্ক</th><th className="th">এনআইডি</th><th className="th">কাস্টমার</th><th className="th">অ্যাকশন</th></tr></thead>
            <tbody>
              {list.map((g) => (
                <tr key={g.id} className="border-t border-slate-100">
                  <td className="td font-semibold">{g.name}</td>
                  <td className="td">{g.mobile}</td>
                  <td className="td">{g.relation || "—"}</td>
                  <td className="td">{g.nid || "—"}</td>
                  <td className="td">{g.customerId ? custName(g.customerId) : "—"}</td>
                  <td className="td"><button onClick={() => del(g.id)} className="text-xs font-semibold text-red-500 hover:underline">🗑 মুছুন</button></td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={6} className="td text-center text-slate-400 py-8">কোনো গ্যারান্টর নেই</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
