"use client";
import { useEffect, useState } from "react";

const ACTION_LABEL: Record<string, string> = {
  LOAN_CREATE: "লোন প্রদান",
  LOAN_EDIT: "লোন সম্পাদনা",
  LOAN_DELETE: "লোন মুছে ফেলা",
  PAYMENT_CREATE: "কিস্তি গ্রহণ",
  COLLECTION_CREATE: "কালেকশন",
  LOGIN: "লগইন",
};

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [err, setErr] = useState("");
  const [action, setAction] = useState("");
  const [q, setQ] = useState("");

  const load = () => {
    const params = new URLSearchParams();
    if (action) params.set("action", action);
    if (q) params.set("q", q);
    fetch(`/api/admin/audit?${params.toString()}`)
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setLogs(d.logs || [])))
      .catch((e) => setErr(e.message));
  };
  useEffect(load, [action]);

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-800">🧾 অডিট / অ্যাক্টিভিটি লগ</h1>
      <p className="text-xs text-slate-400 -mt-3">কে কখন কী করেছে — জবাবদিহিতা ও সুরক্ষার জন্য।</p>
      {err && <div className="card text-red-600 text-sm">{err}</div>}

      <div className="flex flex-wrap gap-2">
        <select className="input max-w-[200px]" value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">সব অ্যাকশন</option>
          {Object.entries(ACTION_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <input className="input flex-1 min-w-[180px]" placeholder="🔍 নাম / বিস্তারিত / আইডি খুঁজুন..." value={q} onChange={(e) => setQ(e.target.value)} />
        <button onClick={load} className="btn-ghost text-sm">🔄 রিফ্রেশ</button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr><th className="th">সময়</th><th className="th">কে</th><th className="th">রোল</th><th className="th">অ্যাকশন</th><th className="th">বিস্তারিত</th></tr>
            </thead>
            <tbody>
              {logs.map((l: any) => (
                <tr key={l.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="td text-xs text-slate-500 whitespace-nowrap">{new Date(l.createdAt).toLocaleString()}</td>
                  <td className="td font-semibold">{l.actor || "—"}</td>
                  <td className="td text-xs">{l.actorRole || "—"}</td>
                  <td className="td"><span className="badge bg-slate-100 text-slate-700">{ACTION_LABEL[l.action] || l.action}</span></td>
                  <td className="td text-sm text-slate-600 max-w-[260px] truncate">{l.detail || "—"}</td>
                </tr>
              ))}
              {logs.length === 0 && <tr><td colSpan={5} className="td text-center text-slate-400 py-8">কোনো লগ নেই</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
