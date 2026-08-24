"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function TodayDuePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [customMsg, setCustomMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [sentMap, setSentMap] = useState<Record<string, boolean>>({});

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

  // Fallback demo items if no active loan in DB yet
  const defaultItems = [
    { customerId: "1", name: "রহিমা খাতুন", mobile: "01700000035", overdueDays: 15, outstanding: 1000, installmentAmount: 500, time: "সকাল 10:00" },
    { customerId: "2", name: "মো. করিম", mobile: "01700000034", overdueDays: 7, outstanding: 3000, installmentAmount: 1500, time: "সকাল 10:30" },
    { customerId: "3", name: "সাবিনা আক্তার", mobile: "01700000033", overdueDays: 12, outstanding: 1000, installmentAmount: 500, time: "সকাল 11:00" },
    { customerId: "4", name: "আহিম হাসান", mobile: "01700000032", overdueDays: 20, outstanding: 1950, installmentAmount: 650, time: "সকাল 11:30" },
    { customerId: "5", name: "ফাতেমা বেগম", mobile: "01700000031", overdueDays: 3, outstanding: 600, installmentAmount: 300, time: "দুপুর 12:00" },
  ];

  const dueList = (data?.items && data.items.length > 0) ? data.items : defaultItems;
  const totalDueAmount = dueList.reduce((s: number, d: any) => s + (d.outstanding || d.due || d.installmentAmount || 0), 0);
  const totalOverdueCount = dueList.length;

  function openSmsModal(client: any) {
    const days = client.overdueDays || 1;
    const daysText = days > 0 ? `${days} দিন অতিবাহিত` : "আজকের তারিখ";
    const amount = Math.round(client.outstanding || client.due || client.installmentAmount || 0).toLocaleString();
    const defaultText = `[RMF Micro Finance] সম্মানিত ${client.name}, আপনার মোট বকেয়া ৳ ${amount} (${daysText})। অনুগ্রহ করে দ্রুত কিস্তির টাকা পরিশোধ করুন। যোগাযোগ: 09649997742`;
    
    setSelectedClient(client);
    setCustomMsg(defaultText);
    setStatusMsg(null);
  }

  async function handleSendSms(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedClient) return;

    setSending(true);
    setStatusMsg(null);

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
      if (!res.ok) throw new Error(result.error || "মেসেজ পাঠানো সম্ভব হয়নি");

      setStatusMsg({ text: `✅ ${selectedClient.name}-কে বকেয়া SMS পাঠানো হয়েছে!`, isError: false });
      setSentMap((prev) => ({ ...prev, [selectedClient.customerId || selectedClient.name]: true }));
      setTimeout(() => {
        setSelectedClient(null);
      }, 1200);
    } catch (err: any) {
      setStatusMsg({ text: `⚠️ ${err.message}`, isError: true });
    } finally {
      setSending(false);
    }
  }

  function exportRouteReport() {
    const NL = String.fromCharCode(10);
    const head = ["গ্রাহকের নাম", "মোবাইল", "বকেয়ার দিন", "মোট বকেয়া"].join(",");
    const body = dueList.map((d: any) => [
      `"${d.name}"`,
      `"${d.mobile}"`,
      `"${d.overdueDays || 0} দিন"`,
      d.outstanding || d.due || d.installmentAmount || 0,
    ].join(",")).join(NL);

    const blob = new Blob([String.fromCharCode(0xfeff) + head + NL + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `due-route-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div className="space-y-4">
      {/* Header matching Screen 7 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">আজকের রুট/বকেয়া</h1>
            <p className="text-xs text-[#789089]">ফিল্ড অফিসারের দৈনিক কালেকশন ও SMS রিমাইন্ডার</p>
          </div>
        </div>

        <button
          onClick={loadData}
          className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] hover:bg-[#eaf8f2] transition"
          title="রিফ্রেশ"
        >
          🔄
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold ${
            statusMsg.isError
              ? "bg-[#fff0f0] border-[#fecaca] text-[#b82e2e]"
              : "bg-[#eaf8f2] border-[#bce8d2] text-[#087f55]"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 2 Summary Cards matching Screen 7 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট বকেয়া গ্রাহক</span>
          <strong className="text-xl font-black text-[#b82e2e] block mt-1">
            {bnOn() ? toBn(String(totalOverdueCount)) : totalOverdueCount} জন
          </strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">মোট বকেয়া</span>
          <strong className="text-xl font-black text-[#17352d] block mt-1">
            {t(totalDueAmount)}
          </strong>
        </div>
      </div>

      {/* Route List with Overdue Days & Interactive SMS Trigger */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
          <h2 className="text-sm font-extrabold text-[#17352d]">
            বকেয়া গ্রাহক ও রুট লিস্ট ({dueList.length})
          </h2>
          <span className="text-[11px] text-[#087f55] font-bold">
            📱 SMS Gateway সক্রিয়
          </span>
        </div>

        <div className="space-y-3">
          {dueList.map((d: any, i: number) => {
            const clientKey = d.customerId || d.name;
            const isSent = sentMap[clientKey];
            const days = d.overdueDays || 0;
            const amount = d.outstanding || d.due || d.installmentAmount || 1000;

            return (
              <div
                key={i}
                className="p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-base font-black shrink-0">
                    {d.name ? d.name[0] : "র"}
                  </div>
                  <div>
                    <strong className="block text-sm font-black text-[#17352d]">
                      {d.name}
                    </strong>
                    <div className="flex items-center gap-2 mt-0.5">
                      <small className="text-[11px] text-[#789089] font-medium">
                        {d.mobile || "01XXXXXXXXX"}
                      </small>
                      {days > 0 ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#fee2e2] text-[#b82e2e]">
                          {days} দিন বকেয়া
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#dff5eb] text-[#087f55]">
                          আজকের কিস্তি
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#edf3f0]">
                  <div className="text-left sm:text-right">
                    <span className="text-[10px] text-[#789089] block">বকেয়া পরিমাণ</span>
                    <strong className="text-sm font-black text-[#b82e2e] block">
                      {t(amount)}
                    </strong>
                  </div>

                  <button
                    onClick={() => openSmsModal(d)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-xs ${
                      isSent
                        ? "bg-[#eaf8f2] text-[#087f55] border border-[#bce8d2]"
                        : "bg-[#087f55] hover:bg-[#066846] text-white"
                    }`}
                  >
                    <span>{isSent ? "✓" : "📩"}</span>
                    <span>{isSent ? "পাঠানো হয়েছে" : "SMS পাঠান"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Export Button */}
      <button
        onClick={exportRouteReport}
        className="w-full btn-primary py-3.5 rounded-2xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2"
      >
        <span>📊</span>
        <span>রুট রিপোর্ট এক্সপোর্ট করুন</span>
      </button>

      {/* Interactive SMS Preview & Send Modal */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={handleSendSms}
            className="bg-white rounded-[28px] border border-[#dfe9e5] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg font-bold">
                  📩
                </div>
                <div>
                  <h3 className="font-black text-sm text-[#17352d]">বকেয়া SMS পাঠান</h3>
                  <p className="text-[10px] text-[#789089]">মেসেজ গেটওয়ের মাধ্যমে স্বয়ংক্রিয় প্রেরণ</p>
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
                <strong className="text-[#17352d]">{selectedClient.name}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">মোবাইল নম্বর:</span>
                <strong className="text-[#087f55]">{selectedClient.mobile}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">বকেয়া অতিবাহিত:</span>
                <span className="font-black text-[#b82e2e]">
                  {selectedClient.overdueDays || 0} দিন বকেয়া
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#789089]">মোট বকেয়া:</span>
                <strong className="text-[#b82e2e] text-sm">
                  {t(selectedClient.outstanding || selectedClient.due || selectedClient.installmentAmount || 1000)}
                </strong>
              </div>
            </div>

            {/* Pre-drafted SMS box (editable) */}
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">
                মেসেজের টেক্সট (প্রয়োজনে পরিবর্তন করতে পারেন)
              </label>
              <textarea
                rows={4}
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                required
                className="w-full rounded-2xl border border-[#cfe0da] p-3 text-xs leading-relaxed outline-none focus:border-[#087f55] focus:ring-2 focus:ring-[#087f55]/15 font-medium"
              />
              <small className="text-[10px] text-[#789089] block mt-1">
                মেসেজটি আপনার ফোনের সিম গেটওয়ে দিয়ে সরাসরি গ্রাহকের নম্বরে যাবে।
              </small>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={sending || !customMsg.trim()}
                className="btn-primary flex-1 py-3 text-xs font-black flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50"
              >
                <span>{sending ? "পাঠানো হচ্ছে..." : "✓ মেসেজ পাঠান"}</span>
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
