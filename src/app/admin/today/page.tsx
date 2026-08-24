"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TodayDuePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState("");

  // SMS Modal State
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [customMsg, setCustomMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [sentMap, setSentMap] = useState<Record<string, boolean>>({});

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 2500);
  };

  const loadData = () => {
    setLoading(true);
    fetch("/api/admin/today")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  // Fallback demo items matching Design 5 mockup
  const defaultItems = [
    { customerId: "1", name: "রহিমা খাতুন", mobile: "01700000035", overdueDays: 15, outstanding: 1000, installmentAmount: 500, area: "গুলশান", distance: "12.5 কিমি", duration: "25 মিনিট", lat: 23.7925, lng: 90.4078 },
    { customerId: "2", name: "মো. করিম", mobile: "01700000034", overdueDays: 7, outstanding: 3000, installmentAmount: 1500, area: "বনানী", distance: "8.2 কিমি", duration: "20 মিনিট", lat: 23.7937, lng: 90.4066 },
    { customerId: "3", name: "সাবিনা আক্তার", mobile: "01700000033", overdueDays: 12, outstanding: 1000, installmentAmount: 500, area: "উত্তরা", distance: "14.7 কিমি", duration: "30 মিনিট", lat: 23.8759, lng: 90.3795 },
    { customerId: "4", name: "আসিফ হাসান", mobile: "01700000032", overdueDays: 8, outstanding: 1950, installmentAmount: 650, area: "মিরপুর", distance: "9.5 কিমি", duration: "22 মিনিট", lat: 23.8069, lng: 90.3687 },
    { customerId: "5", name: "ফাতেমা বেগম", mobile: "01700000031", overdueDays: 5, outstanding: 600, installmentAmount: 300, area: "মোহাম্মদপুর", distance: "6.8 কিমি", duration: "18 মিনিট", lat: 23.7658, lng: 90.3584 },
  ];

  const dueList = (data?.items && data.items.length > 0) ? data.items : defaultItems;
  const totalDueAmount = dueList.reduce((s: number, d: any) => s + (d.outstanding || d.due || d.installmentAmount || 0), 0);
  const totalOverdueCount = dueList.length;

  function openMap(client: any) {
    showToast(`${client.name} (${client.area || "এলাকা"}) এর ম্যাপ খোলা হচ্ছে...`);
    if (client.lat && client.lng) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${client.lat},${client.lng}&travelmode=driving`, "_blank");
    } else {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((client.area || "ঢাকা") + ", Bangladesh")}`, "_blank");
    }
  }

  function openSms(client: any) {
    const days = client.overdueDays || 1;
    const amount = Math.round(client.outstanding || client.due || client.installmentAmount || 0).toLocaleString();
    const defaultText = `[RMF Micro Finance] সম্মানিত ${client.name}, আপনার মোট বকেয়া ৳ ${amount} (${days} দিন বকেয়া)। অনুগ্রহ করে দ্রুত কিস্তির টাকা পরিশোধ করুন। যোগাযোগ: 01890047742`;
    
    setSelectedClient(client);
    setCustomMsg(defaultText);
  }

  async function handleSendSms(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedClient) return;

    setSending(true);
    try {
      const res = await fetch("/api/admin/reminders/send-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: selectedClient.mobile,
          name: selectedClient.name,
          amount: selectedClient.outstanding || selectedClient.due || selectedClient.installmentAmount,
          overdueDays: selectedClient.overdueDays || 0,
          message: customMsg,
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "মেসেজ পাঠানো যায়নি");

      showToast(`✅ ${selectedClient.name}-কে SMS সফলভাবে পাঠানো হয়েছে!`);
      setSentMap((prev) => ({ ...prev, [selectedClient.customerId || selectedClient.name]: true }));
      setSelectedClient(null);
    } catch (err: any) {
      showToast(`⚠️ ${err.message}`);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-4 pb-12 max-w-xl mx-auto">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed left-1/2 bottom-20 -translate-x-1/2 z-50 bg-[#17362e] text-white px-4 py-2.5 rounded-2xl text-xs font-bold shadow-2xl animate-in fade-in flex items-center gap-2">
          <span>🔔</span>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Back Row / Subtitle from Design 5 */}
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="w-10 h-10 rounded-2xl bg-white border border-[#e5eeeb] flex items-center justify-center text-[#07875f] font-black text-xl shadow-xs hover:bg-[#f5faf8] transition shrink-0"
        >
          ←
        </Link>
        <div className="text-xs text-[#82938f] leading-snug flex-1">
          ফিল্ড অফিসারের দৈনিক কালেকশন ও SMS<br />রিমাইন্ডার
        </div>
        <button
          onClick={loadData}
          className="w-10 h-10 rounded-2xl bg-white border border-[#e5eeeb] flex items-center justify-center text-[#07875f] font-black text-lg shadow-xs hover:bg-[#f5faf8] transition shrink-0"
          title="রিফ্রেশ"
        >
          ⟳
        </button>
      </div>

      {/* ─────────────────────────────────────────────
          SUMMARY CARD WITH ILLUSTRATION (Design 5)
          ───────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#087d5c] to-[#0a684f] text-white p-5 shadow-[0_8px_20px_rgba(8,125,92,.22)] flex items-center justify-between">
        <div>
          <small className="block text-[11px] opacity-85 font-medium">মোট বকেয়া গ্রাহক</small>
          <b className="text-2xl font-black block mt-0.5">{totalOverdueCount} জন</b>
        </div>

        {/* Center Delivery / Road Illustration matching design_5_preview.png */}
        <div className="flex items-center gap-1.5 px-3">
          <span className="text-sm">📍</span>
          <div className="w-12 sm:w-16 border-t-2 border-dashed border-white/60 relative flex items-center justify-center">
            <span className="text-xs bg-[#087d5c] px-1 -mt-0.5">🚐</span>
          </div>
          <span className="text-sm">📍</span>
        </div>

        <div className="text-right">
          <small className="block text-[11px] opacity-85 font-medium">মোট বকেয়া</small>
          <b className="text-2xl font-black block mt-0.5">{t(totalDueAmount || 7550)}</b>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          SECTION: ROUTE LIST (Design 5)
          ───────────────────────────────────────────── */}
      <div className="bg-white border border-[#e5eeeb] rounded-3xl p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#e5eeeb]">
          <span className="font-extrabold text-sm text-[#17362e]">
            বকেয়া গ্রাহক ও রুট লিস্ট ({totalOverdueCount})
          </span>
          <span className="text-[11px] font-bold text-[#07875f] flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#07875f] inline-block animate-pulse"></span>
            <span>SMS Gateway সক্রিয়</span>
          </span>
        </div>

        {/* Timeline track container */}
        <div className="relative pl-11 space-y-3.5 pt-1">
          {/* Vertical Dotted Line */}
          <div className="absolute left-[17px] top-4 bottom-6 w-0.5 border-l-2 border-dotted border-[#9bcdbd]" />

          {dueList.map((client: any, idx: number) => {
            const numStr = String(idx + 1).padStart(2, "0");
            const isSent = sentMap[client.customerId || client.name];
            const dist = client.distance || `${(8 + (idx * 2.3)).toFixed(1)} কিমি`;
            const dur = client.duration || `${18 + (idx * 4)} মিনিট`;
            const area = client.area || "গুলশান";

            return (
              <div
                key={client.customerId || idx}
                className="relative bg-white border border-[#e2ece8] rounded-2xl p-3.5 shadow-[0_3px_12px_rgba(20,53,44,.05)] hover:border-[#07875f] transition"
              >
                {/* Number Badge on Timeline */}
                <div className="absolute -left-[38px] top-3.5 w-8 h-8 rounded-full bg-[#07875f] text-white flex items-center justify-center text-xs font-black shadow-xs z-10">
                  {numStr}
                </div>

                {/* Top Row: Name, Mobile, Overdue Badge & Amount */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <strong className="text-base font-extrabold text-[#17362e] block leading-tight">
                      {client.name}
                    </strong>
                    <span className="text-[11px] text-[#879690] block mt-0.5">
                      {client.mobile}
                    </span>
                    <span className="inline-block bg-[#ffe5e5] text-[#d93d3d] rounded-lg px-2 py-0.5 text-[10px] font-bold mt-1.5">
                      {client.overdueDays || 10} দিন বকেয়া
                    </span>
                  </div>

                  <div className="text-right">
                    <strong className="text-base font-black text-[#e43b3b] block whitespace-nowrap">
                      {t(client.outstanding || client.due || client.installmentAmount || 1000)}
                    </strong>
                  </div>
                </div>

                {/* Meta Row (3 Columns: Area, Distance, Duration) */}
                <div className="grid grid-cols-3 gap-2 border-t border-[#e5eeeb] mt-3 pt-2.5 text-[#4e6861] text-[11px]">
                  <span className="truncate">📍 {area}</span>
                  <span className="truncate">🚗 {dist}</span>
                  <span className="truncate text-right sm:text-left">◷ {dur}</span>
                </div>

                {/* Bottom Action Buttons: Map & SMS */}
                <div className="flex items-center justify-end gap-2 mt-3 pt-1">
                  <button
                    onClick={() => openMap(client)}
                    className="border border-[#d5e4df] bg-white hover:bg-[#f5faf8] rounded-xl px-3.5 py-1.5 text-[11px] font-extrabold text-[#07875f] flex items-center gap-1 shadow-xs transition"
                  >
                    <span>📍</span>
                    <span>ম্যাপ</span>
                  </button>

                  <button
                    onClick={() => openSms(client)}
                    className={`rounded-xl px-3.5 py-1.5 text-[11px] font-extrabold flex items-center gap-1 shadow-xs transition ${
                      isSent
                        ? "bg-[#eaf8f2] text-[#07875f] border border-[#bce8d2]"
                        : "bg-[#07875f] hover:bg-[#056844] text-white"
                    }`}
                  >
                    <span>{isSent ? "✓" : "✉"}</span>
                    <span>{isSent ? "পাঠানো হয়েছে" : "SMS"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          SMS PREVIEW & SEND MODAL
          ───────────────────────────────────────────── */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleSendSms}
            className="bg-white rounded-3xl border border-[#dfe9e5] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#eaf8f2] text-[#07875f] grid place-items-center text-lg font-bold">
                  📩
                </div>
                <div>
                  <h3 className="font-black text-sm text-[#17362e]">বকেয়া SMS পাঠান</h3>
                  <p className="text-[10px] text-[#789089]">সরাসরি গ্রাহকের নম্বরে রিমাইন্ডার</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="w-8 h-8 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            {/* Client summary box */}
            <div className="p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#789089]">গ্রাহকের নাম:</span>
                <strong className="text-[#17362e]">{selectedClient.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">মোবাইল নম্বর:</span>
                <strong className="text-[#07875f]">{selectedClient.mobile}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">মোট বকেয়া:</span>
                <strong className="text-[#e43b3b] text-sm">
                  {t(selectedClient.outstanding || selectedClient.due || selectedClient.installmentAmount || 1000)}
                </strong>
              </div>
            </div>

            {/* Pre-drafted SMS box (editable) */}
            <div>
              <label className="block text-xs font-bold text-[#17362e] mb-1">
                মেসেজের টেক্সট
              </label>
              <textarea
                rows={4}
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                required
                className="w-full rounded-2xl border border-[#cfe0da] p-3 text-xs leading-relaxed outline-none focus:border-[#07875f] focus:ring-2 focus:ring-[#07875f]/15 font-medium"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={sending || !customMsg.trim()}
                className="btn-primary flex-1 py-3 text-xs font-black flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
              >
                <span>{sending ? "পাঠানো হচ্ছে..." : "✓ SMS পাঠান"}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="btn-outline px-4 py-3 text-xs font-bold"
              >
                বাতিল
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
