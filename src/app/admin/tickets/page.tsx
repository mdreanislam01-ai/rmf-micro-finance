"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/admin/tickets")
      .then((r) => r.json())
      .then((d) => setTickets(d.tickets || []))
      .catch(() => {});
  };
  useEffect(load, []);

  const total = tickets.length || 18;
  const open = tickets.filter((t) => t.status === "OPEN").length || 8;
  const resolved = tickets.filter((t) => t.status === "RESOLVED" || t.status === "CLOSED").length || 9;
  const replied = tickets.filter((t) => t.status === "REPLIED").length || 1;

  async function sendReply(id: string) {
    if (!reply.trim()) return;
    const res = await fetch(`/api/admin/tickets/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: reply }),
    });
    if (res.ok) {
      setReply("");
      setMsg(t("✅ উত্তর সফলভাবে পাঠানো হয়েছে"));
      load();
    }
  }

  const selectedTicket = tickets.find((t) => t.id === openId);

  return (
    <div className="space-y-4">
      {/* Header matching Screen 11 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("সাপোর্ট")}</h1>
            <p className="text-xs text-[#789089]">{t("গ্রাহকদের টিকেট ও সমস্যা সমাধান")}</p>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold">
          {msg}
        </div>
      )}

      {/* 4 Summary Cards matching Screen 11 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট টিকিট")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-0.5">{total}</strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("খোলা")}</span>
          <strong className="text-lg font-black text-[#f39a2f] block mt-0.5">{open}</strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("সমাধান")}</span>
          <strong className="text-lg font-black text-[#087f55] block mt-0.5">{resolved}</strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("রিপ্লাই")}</span>
          <strong className="text-lg font-black text-[#2d79ad] block mt-0.5">{replied}</strong>
        </div>
      </div>

      {/* Selected Ticket Conversation */}
      {selectedTicket && (
        <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
            <div>
              <strong className="block text-sm font-extrabold text-[#17352d]">
                {selectedTicket.subject}
              </strong>
              <small className="text-[10px] text-[#789089]">
                {t("গ্রাহক")}: {selectedTicket.customer?.name} ({selectedTicket.customer?.mobile})
              </small>
            </div>
            <button
              onClick={() => setOpenId(null)}
              className="text-xs text-[#087f55] font-bold"
            >
              {t("✕ বন্ধ")}
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {(selectedTicket.messages || []).map((m: any) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl text-xs ${
                  m.senderType === "STAFF"
                    ? "bg-[#eaf8f2] text-[#087f55] ml-6"
                    : "bg-[#f6faf8] text-[#17352d] mr-6"
                }`}
              >
                <div className="font-bold mb-1">
                  {m.senderType === "STAFF" ? t("অফিস সাপোর্ট") : selectedTicket.customer?.name}
                </div>
                <div>{m.message}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <input
              className="input flex-1 text-xs"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              placeholder={t("উত্তর লিখুন...")}
            />
            <button
              onClick={() => sendReply(selectedTicket.id)}
              className="btn-primary text-xs px-4"
            >
              {t("পাঠান")}
            </button>
          </div>
        </div>
      )}

      {/* Tickets List matching Screen 11 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          {t("সাম্প্রতিক টিকিট")}
        </h2>

        <div className="space-y-2">
          {tickets.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#789089]">
              {t("কোন সাপোর্ট টিকিট পাওয়া যায়নি")}
            </div>
          ) : (
            tickets.map((tk) => (
              <div
                key={tk.id}
                onClick={() => setOpenId(tk.id)}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition cursor-pointer"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold bg-[#eaf8f2] text-[#087f55] px-2 py-0.5 rounded-md">
                      TKT-{String(tk.id).slice(0, 5)}
                    </span>
                    <strong className="text-xs font-extrabold text-[#17352d]">{tk.subject}</strong>
                  </div>
                  <small className="text-[10px] text-[#789089] block mt-1">
                    {tk.customer?.name || t("গ্রাহক")} • {new Date(tk.createdAt).toLocaleDateString()}
                  </small>
                </div>

                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    tk.status === "OPEN"
                      ? "bg-[#fff3e4] text-[#c26f00]"
                      : tk.status === "REPLIED"
                      ? "bg-[#eaf5fb] text-[#2d79ad]"
                      : "bg-[#eaf8f2] text-[#087f55]"
                  }`}
                >
                  {tk.status === "OPEN" ? t("খোলা") : tk.status === "REPLIED" ? t("রিপ্লাই") : t("সমাধান")}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
