"use client";
import { useEffect, useState } from "react";

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [err, setErr] = useState("");

  const load = () =>
    fetch("/api/admin/tickets")
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setTickets(d.tickets || [])))
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);

  async function sendReply(id: string, status?: string) {
    setErr("");
    const body: any = status ? { status } : { message: reply };
    const res = await fetch(`/api/admin/tickets/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) { setReply(""); load(); }
    else setErr((await res.json()).error);
  }

  const open = tickets.find((t) => t.id === openId);
  const statusCls: Record<string, string> = { OPEN: "bg-amber-100 text-amber-700", REPLIED: "bg-emerald-100 text-emerald-700", CLOSED: "bg-slate-200 text-slate-600" };
  const openCount = tickets.filter((t) => t.status === "OPEN").length;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800">💬 সাপোর্ট টিকেট</h1>
        <p className="text-xs text-slate-400">খোলা টিকেট: {openCount}</p>
      </div>
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      {open ? (
        <div className="card space-y-3">
          <button onClick={() => setOpenId(null)} className="text-sm font-semibold text-brand-700">← সব টিকেট</button>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-bold text-slate-800">{open.customer?.name} <span className="text-xs font-normal text-slate-400">({open.customer?.mobile})</span></div>
            <span className={`badge ${statusCls[open.status] || "bg-slate-200"}`}>{open.status}</span>
          </div>
          <div className="font-semibold text-slate-700">বিষয়: {open.subject}</div>
          <div className="space-y-2 max-h-96 overflow-auto">
            {(open.messages || []).map((m: any) => (
              <div key={m.id} className={`flex ${m.senderRole === "ADMIN" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.senderRole === "ADMIN" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800"}`}>
                  <div className="whitespace-pre-wrap">{m.message}</div>
                  <div className={`text-[10px] mt-1 ${m.senderRole === "ADMIN" ? "text-brand-100" : "text-slate-400"}`}>{m.senderRole} • {new Date(m.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input className="input flex-1" placeholder="উত্তর লিখুন..." value={reply} onChange={(e) => setReply(e.target.value)} />
            <button onClick={() => sendReply(open.id)} className="btn-primary shrink-0">উত্তর দিন</button>
          </div>
          <div className="flex gap-2">
            <button onClick={() => sendReply(open.id, "CLOSED")} className="rounded-lg bg-slate-100 text-slate-600 px-3 py-1.5 text-xs font-semibold">🔒 বন্ধ করুন</button>
            <button onClick={() => sendReply(open.id, "OPEN")} className="rounded-lg bg-amber-100 text-amber-700 px-3 py-1.5 text-xs font-semibold">🔁 আবার খুলুন</button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {tickets.map((t: any) => (
            <button key={t.id} onClick={() => setOpenId(t.id)} className="card w-full text-left flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-semibold text-slate-800 truncate">{t.subject}</div>
                <div className="text-xs text-slate-400">{t.customer?.name} • {t.customer?.mobile} • {new Date(t.createdAt).toLocaleString()}</div>
              </div>
              <span className={`badge shrink-0 ${statusCls[t.status] || "bg-slate-200"}`}>{t.status === "OPEN" ? "খোলা" : t.status === "REPLIED" ? "উত্তর" : "বন্ধ"}</span>
            </button>
          ))}
          {tickets.length === 0 && <div className="card text-slate-400 text-center">কোনো টিকেট নেই</div>}
        </div>
      )}
    </div>
  );
}
