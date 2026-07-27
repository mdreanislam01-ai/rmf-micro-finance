"use client";
import { useEffect, useState } from "react";

const STATUSES = ["PENDING", "REVIEW", "APPROVED", "REJECTED"] as const;
const STAT_LABEL: Record<string, string> = { PENDING: "অপেক্ষমাণ", REVIEW: "যাচাইরত", APPROVED: "অনুমোদিত", REJECTED: "বাতিল" };
const STAT_CLS: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  REVIEW: "bg-sky-100 text-sky-700",
  APPROVED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-red-100 text-red-700",
};

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [filter, setFilter] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const load = () =>
    fetch(`/api/admin/applications${filter ? "?status=" + filter : ""}`)
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setApps(d.apps || [])))
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    /* eslint-disable-next-line */
  }, [filter]);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  async function setStatus(id: string, status: string) {
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg(`✅ স্ট্যাটাস আপডেট হয়েছে`); load(); }
  }
  async function saveNote(id: string, note: string) {
    const res = await fetch(`/api/admin/applications/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ note }),
    });
    if (res.ok) setMsg("✅ নোট সংরক্ষিত");
    else setErr((await res.json()).error);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">📨 ঋণ আবেদন</h1>
        <p className="text-xs text-slate-400">কাস্টমারের অনলাইন আবেদন — যাচাই করে অনুমোদন/বাতিল করুন।</p>
      </div>
      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      <div className="flex flex-wrap gap-2">
        <button onClick={() => setFilter("")} className={`rounded-xl px-3 py-1.5 text-sm font-semibold border ${!filter ? "bg-brand-700 text-white border-brand-700" : "bg-white text-slate-600 border-slate-300"}`}>সব</button>
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-xl px-3 py-1.5 text-sm font-semibold border ${filter === s ? "bg-brand-700 text-white border-brand-700" : "bg-white text-slate-600 border-slate-300"}`}>{STAT_LABEL[s]}</button>
        ))}
      </div>

      <div className="space-y-3">
        {apps.map((a: any) => (
          <div key={a.id} className="card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-slate-800">{a.name} <span className={`badge ${STAT_CLS[a.status]}`}>{STAT_LABEL[a.status] || a.status}</span></div>
                <div className="text-xs text-slate-500">📱 {a.mobile} {a.nid ? `• NID ${a.nid}` : ""}</div>
                {a.address && <div className="text-xs text-slate-500">📍 {a.address}</div>}
              </div>
              <div className="text-right">
                <div className="text-lg font-extrabold text-brand-700">{t(a.amount)}</div>
                <div className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
            {a.purpose && <div className="text-sm text-slate-600 mt-1">🎯 {a.purpose}</div>}
            <div className="flex flex-wrap gap-1.5 mt-3">
              {STATUSES.map((s) => (
                <button key={s} onClick={() => setStatus(a.id, s)} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${a.status === s ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>{STAT_LABEL[s]}</button>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input className="input text-sm flex-1" placeholder="নোট / মন্তব্য..." defaultValue={a.note || ""} onBlur={(e) => saveNote(a.id, e.target.value)} />
            </div>
          </div>
        ))}
        {apps.length === 0 && <div className="card text-slate-400 text-center">কোনো আবেদন নেই</div>}
      </div>
    </div>
  );
}
