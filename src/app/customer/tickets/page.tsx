"use client";
import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";

export default function CustomerTicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  const load = () =>
    fetch("/api/customer/tickets")
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setTickets(d.tickets || [])))
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/customer/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, message }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg(t("✅ টিকেট খোলা হয়েছে")); setSubject(""); setMessage(""); setOpenId(d.ticket.id); load(); }
  }
  async function sendReply(id: string) {
    if (!reply.trim()) return;
    setErr("");
    const res = await fetch(`/api/customer/tickets/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: reply }),
    });
    if (res.ok) { setReply(""); load(); }
    else setErr((await res.json()).error);
  }

  const open = tickets.find((t) => t.id === openId);
  const statusCls: Record<string, string> = { OPEN: "bg-amber-100 text-amber-700", REPLIED: "bg-emerald-100 text-emerald-700", CLOSED: "bg-slate-200 text-slate-600" };

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-800">{t("💬 সাপোর্ট টিকেট")}</h1>
      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      {open ? (
        <div className="card space-y-3">
          <button onClick={() => setOpenId(null)} className="text-sm font-semibold text-brand-700">{t("← সব টিকেট")}</button>
          <div className="font-bold text-slate-800">{open.subject} <span className={`badge ${statusCls[open.status] || "bg-slate-200"}`}>{open.status === "OPEN" ? t("খোলা") : open.status === "REPLIED" ? t("উত্তর দেওয়া") : t("বন্ধ")}</span></div>
          <div className="space-y-2 max-h-80 overflow-auto">
            {(open.messages || []).map((m: any) => (
              <div key={m.id} className={`flex ${m.senderRole === "CUSTOMER" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.senderRole === "CUSTOMER" ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-800"}`}>
                  <div className="whitespace-pre-wrap">{m.message}</div>
                  <div className={`text-[10px] mt-1 ${m.senderRole === "CUSTOMER" ? "text-brand-100" : "text-slate-400"}`}>{new Date(m.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
          {open.status !== "CLOSED" && (
            <div className="flex gap-2">
              <input className="input flex-1" placeholder={t("উত্তর লিখুন...")} value={reply} onChange={(e) => setReply(e.target.value)} />
              <button onClick={() => sendReply(open.id)} className="btn-primary shrink-0">{t("পাঠান")}</button>
            </div>
          )}
        </div>
      ) : (
        <>
          <form onSubmit={create} className="card space-y-3">
            <h2 className="font-bold">{t("নতুন টিকেট খুলুন")}</h2>
            <input className="input" placeholder={t("বিষয় *")} required value={subject} onChange={(e) => setSubject(e.target.value)} />
            <textarea className="input" rows={3} placeholder={t("আপনার সমস্যা লিখুন (ছবি/কাগজপত্রের কথাও লিখতে পারেন) *")} required value={message} onChange={(e) => setMessage(e.target.value)} />
            <button className="btn-primary">{t("📨 টিকেট পাঠান")}</button>
          </form>
          <div className="space-y-2">
            {tickets.map((tk: any) => (
              <button key={tk.id} onClick={() => setOpenId(tk.id)} className="card w-full text-left flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">{tk.subject}</div>
                  <div className="text-xs text-slate-400">{new Date(tk.createdAt).toLocaleString()} • {(tk.messages || []).length} {t("মেসেজ")}</div>
                </div>
                <span className={`badge shrink-0 ${statusCls[tk.status] || "bg-slate-200"}`}>{tk.status === "OPEN" ? t("খোলা") : tk.status === "REPLIED" ? t("উত্তর") : t("বন্ধ")}</span>
              </button>
            ))}
            {tickets.length === 0 && <div className="card text-slate-400 text-center">{t("কোনো টিকেট নেই")}</div>}
          </div>
        </>
      )}
    </div>
  );
}
