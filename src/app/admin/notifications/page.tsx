"use client";
import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [list, setList] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [form, setForm] = useState({ title: "", body: "", type: "GENERAL", customerId: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () => {
    fetch("/api/admin/notifications").then((r) => r.json()).then((d) => setList(d.notifications || []));
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
  };
  useEffect(load, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, customerId: form.customerId || null }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else {
      setMsg(d.sentTo ? `✅ ${d.sentTo} জন কাস্টমারকে নোটিফিকেশন পাঠানো হয়েছে` : "✅ নোটিফিকেশন পাঠানো হয়েছে");
      setForm({ title: "", body: "", type: "GENERAL", customerId: "" });
      load();
    }
  }

  async function del(id: string) {
    await fetch(`/api/admin/notifications/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-800">🔔 নোটিফিকেশন</h1>

      <form onSubmit={submit} className="card space-y-3">
        <h2 className="font-bold">নতুন নোটিফিকেশন (বকেয়া সতর্কতা, কালেকশন টার্গেট ইত্যাদি)</h2>
        {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{err}</div>}
        {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3">{msg}</div>}
        <div className="grid md:grid-cols-2 gap-3">
          <div><label className="label">টাইটেল *</label>
            <input className="input" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div><label className="label">ধরন</label>
            <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="GENERAL">সাধারণ</option><option value="DUE">বকেয়া সতর্কতা</option><option value="TARGET">কালেকশন টার্গেট</option>
            </select></div>
          <div className="md:col-span-2"><label className="label">বিবরণ *</label>
            <textarea className="input" rows={3} required value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></div>
          <div><label className="label">প্রাপক</label>
            <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">📢 সকল কাস্টমার (ব্রডকাস্ট)</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}
            </select></div>
        </div>
        <button className="btn-primary">📤 পাঠান</button>
      </form>

      <div className="space-y-3">
        {list.map((n) => (
          <div key={n.id} className="card flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={`badge ${n.type === "DUE" ? "bg-red-100 text-red-700" : n.type === "TARGET" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                  {n.type === "DUE" ? "বকেয়া" : n.type === "TARGET" ? "টার্গেট" : "সাধারণ"}
                </span>
                <b className="text-sm">{n.title}</b>
              </div>
              <p className="text-sm text-slate-600 mt-1">{n.body}</p>
              <p className="text-xs text-slate-400 mt-1">
                {n.customer ? `→ ${n.customer.name} (${n.customer.mobile})` : "→ সকল কাস্টমার"} • {new Date(n.createdAt).toLocaleString()}
              </p>
            </div>
            <button onClick={() => del(n.id)} className="text-red-400 hover:text-red-600">🗑</button>
          </div>
        ))}
        {list.length === 0 && <div className="card text-slate-400 text-center">কোনো নোটিফিকেশন নেই</div>}
      </div>
    </div>
  );
}
