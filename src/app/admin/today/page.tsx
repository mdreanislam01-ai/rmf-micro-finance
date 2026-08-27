"use client";
import { t } from "@/lib/i18n";

import Link from "next/link";
import { useEffect, useState } from "react";

type DueClient = {
  customerId: string;
  name: string;
  mobile: string;
  overdueDays?: number;
  outstanding?: number;
  due?: number;
  installmentAmount?: number;
  area?: string;
  distance?: string;
  duration?: string;
  lat?: number | null;
  lng?: number | null;
};

type TodayResponse = {
  totalOutstanding?: number;
  items?: DueClient[];
};

const defaultItems: DueClient[] = [
  { customerId: "1", name: "রহিমা খাতুন", mobile: "01700000035", overdueDays: 15, outstanding: 1000, installmentAmount: 500, area: "গুলশান", distance: "12.5 কিমি", duration: "25 মিনিট", lat: 23.7925, lng: 90.4078 },
  { customerId: "2", name: "মো. করিম", mobile: "01700000034", overdueDays: 7, outstanding: 3000, installmentAmount: 1500, area: "বনানী", distance: "8.2 কিমি", duration: "20 মিনিট", lat: 23.7937, lng: 90.4066 },
  { customerId: "3", name: "সাবিনা আক্তার", mobile: "01700000033", overdueDays: 12, outstanding: 1000, installmentAmount: 500, area: "উত্তরা", distance: "14.7 কিমি", duration: "30 মিনিট", lat: 23.8759, lng: 90.3795 },
  { customerId: "4", name: "আসিফ হাসান", mobile: "01700000032", overdueDays: 8, outstanding: 1950, installmentAmount: 650, area: "মিরপুর", distance: "9.5 কিমি", duration: "22 মিনিট", lat: 23.8069, lng: 90.3687 },
  { customerId: "5", name: "ফাতেমা বেগম", mobile: "01700000031", overdueDays: 5, outstanding: 600, installmentAmount: 300, area: "মোহাম্মদপুর", distance: "6.8 কিমি", duration: "18 মিনিট", lat: 23.7658, lng: 90.3584 },
];

function PinIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 21s6-5.55 6-11a6 6 0 1 0-12 0c0 5.45 6 11 6 11Z" fill="currentColor" />
      <circle cx="12" cy="10" r="2.8" fill="white" />
    </svg>
  );
}

function VanIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="17" width="21" height="13" rx="3" fill="white" opacity="0.98" />
      <path d="M27 20h7.5c1.6 0 2 .5 3.1 1.7l4.4 4.8c.7.8 1 1.4 1 2.5V30c0 1.7-1.3 3-3 3h-1.7a4.8 4.8 0 0 0-9.5 0h-9.6a4.8 4.8 0 0 0-9.5 0H9.3c-1.8 0-3.3-1.5-3.3-3.3V20.3C6 18.5 7.5 17 9.3 17H27v3Z" fill="white" />
      <rect x="31" y="22.5" width="6.5" height="4.6" rx="1" fill="#0a7a58" opacity="0.18" />
      <circle cx="14.5" cy="33" r="3.1" fill="#0a7a58" />
      <circle cx="33.5" cy="33" r="3.1" fill="#0a7a58" />
    </svg>
  );
}

function MapOutlineIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 21s6-5.55 6-11a6 6 0 1 0-12 0c0 5.45 6 11 6 11Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function CarIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5.5 15.5h13v-3.2a2 2 0 0 0-.38-1.16l-1.83-2.5a2 2 0 0 0-1.61-.82H9.32a2 2 0 0 0-1.61.82l-1.83 2.5a2 2 0 0 0-.38 1.16v3.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M6.5 15.5v1.1a1.4 1.4 0 0 0 1.4 1.4h.2a1.4 1.4 0 0 0 1.4-1.4v-1.1m5 0v1.1a1.4 1.4 0 0 0 1.4 1.4h.2a1.4 1.4 0 0 0 1.4-1.4v-1.1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="8.5" cy="15.4" r=".8" fill="currentColor" />
      <circle cx="15.5" cy="15.4" r=".8" fill="currentColor" />
    </svg>
  );
}

function ClockIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8.5V12l2.6 1.6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SmsIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="m6.5 8.5 5.5 4 5.5-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SummaryRoute() {
  return (
    <div className="relative flex items-center justify-center px-2 sm:px-4">
      <div className="flex items-center gap-2 text-white">
        <PinIcon className="w-6 h-6 drop-shadow-[0_3px_8px_rgba(0,0,0,.18)]" />
        <div className="relative w-16 sm:w-20 h-8">
          <svg viewBox="0 0 100 32" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <path
              d="M4 17C18 4 29 6 39 16c9 9 17 10 27 3 8-5 17-6 30-1"
              fill="none"
              stroke="rgba(255,255,255,.65)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="5 5"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="rounded-full bg-white/14 backdrop-blur-[1px] px-1.5 py-0.5 shadow-sm">
              <VanIcon className="w-7 h-7" />
            </div>
          </div>
        </div>
        <PinIcon className="w-6 h-6 drop-shadow-[0_3px_8px_rgba(0,0,0,.18)]" />
      </div>
    </div>
  );
}

function CustomerCardSkeleton({ idx }: { idx: number }) {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-[#e2ece8] bg-white p-4 shadow-[0_3px_12px_rgba(20,53,44,.05)] animate-pulse">
      <div className="absolute -left-[38px] top-4 grid h-8 w-8 place-items-center rounded-full bg-[#d6ebe3] text-[11px] font-black text-[#5d8073]">
        {String(idx + 1).padStart(2, "0")}
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-4 w-32 rounded-full bg-[#edf4f1]" />
          <div className="h-3 w-24 rounded-full bg-[#edf4f1]" />
          <div className="h-5 w-20 rounded-xl bg-[#fff0f0]" />
        </div>
        <div className="h-5 w-16 rounded-full bg-[#ffe2e2]" />
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#edf3f0] pt-3">
        <div className="h-3.5 rounded-full bg-[#edf4f1]" />
        <div className="h-3.5 rounded-full bg-[#edf4f1]" />
        <div className="h-3.5 rounded-full bg-[#edf4f1]" />
      </div>
      <div className="mt-4 flex justify-between gap-2">
        <div className="h-9 w-24 rounded-2xl bg-[#edf4f1]" />
        <div className="h-9 w-24 rounded-2xl bg-[#dff4ea]" />
      </div>
    </div>
  );
}

export default function TodayDuePage() {
  const [data, setData] = useState<TodayResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState("");
  const [selectedClient, setSelectedClient] = useState<DueClient | null>(null);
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

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();
  const dueList = data?.items?.length ? data.items : defaultItems;
  const totalDueAmount =
    typeof data?.totalOutstanding === "number"
      ? data.totalOutstanding
      : dueList.reduce((sum, client) => sum + (client.outstanding || client.due || client.installmentAmount || 0), 0);
  const totalOverdueCount = dueList.length;

  function openMap(client: DueClient) {
    showToast(`${client.name} (${client.area || "এলাকা"}) এর ম্যাপ খোলা হচ্ছে...`);
    if (client.lat && client.lng) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${client.lat},${client.lng}&travelmode=driving`, "_blank");
      return;
    }
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((client.area || "ঢাকা") + ", Bangladesh")}`, "_blank");
  }

  function openSms(client: DueClient) {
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
    <div className="mx-auto max-w-xl space-y-4 pb-12">
      {toastMsg && (
        <div className="animate-in fade-in fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#17362e] px-4 py-2.5 text-xs font-bold text-white shadow-2xl">
          <span>🔔</span>
          <span>{toastMsg}</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#e5eeeb] bg-white text-xl font-black text-[#07875f] shadow-xs transition hover:bg-[#f5faf8]"
        >
          ←
        </Link>
        <div className="flex-1 text-xs leading-snug text-[#82938f]">
          {t("ফিল্ড অফিসারের দৈনিক কালেকশন ও SMS")}
          <br />
          {t("রিমাইন্ডার")}
        </div>
        <button
          onClick={loadData}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#e5eeeb] bg-white text-lg font-black text-[#07875f] shadow-xs transition hover:bg-[#f5faf8]"
          title={t("রিফ্রেশ")}
        >
          ⟳
        </button>
      </div>

      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0b8b66] via-[#087d5c] to-[#075a45] p-5 text-white shadow-[0_10px_26px_rgba(8,125,92,.24)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,.18),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,.12),transparent_28%)]" />
        <div className="relative flex items-center justify-between gap-2">
          <div>
            <small className="block text-[11px] font-medium opacity-85">{t("মোট বকেয়া গ্রাহক")}</small>
            <b className="mt-0.5 block text-[31px] font-black leading-none">{totalOverdueCount} {t("জন")}</b>
          </div>

          <SummaryRoute />

          <div className="text-right">
            <small className="block text-[11px] font-medium opacity-85">{t("মোট বকেয়া")}</small>
            <b className="mt-0.5 block text-[31px] font-black leading-none">{money(totalDueAmount)}</b>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-[28px] border border-[#e5eeeb] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex items-center justify-between border-b border-[#e5eeeb] pb-3">
          <span className="text-sm font-extrabold text-[#17362e]">{t("বকেয়া গ্রাহক ও রুট লিস্ট")} ({totalOverdueCount})</span>
          <span className="flex items-center gap-1 text-[11px] font-bold text-[#07875f]">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-[#07875f]" />
            <span>{t("SMS Gateway সক্রিয়")}</span>
          </span>
        </div>

        <div className="relative space-y-3.5 pl-11 pt-1">
          <div className="absolute bottom-6 left-[17px] top-4 w-0.5 border-l-2 border-dotted border-[#9bcdbd]" />

          {loading && !data
            ? Array.from({ length: 3 }).map((_, idx) => <CustomerCardSkeleton key={idx} idx={idx} />)
            : dueList.length === 0
            ? (
              <div className="relative rounded-[24px] border border-[#e2ece8] bg-white p-8 text-center text-sm font-bold text-[#899693]">
                {t("আজ কোনো বকেয়া গ্রাহক নেই")}
              </div>
            )
            : dueList.map((client, idx) => {
                const numStr = String(idx + 1).padStart(2, "0");
                const isSent = sentMap[client.customerId || client.name];
                const dist = client.distance || `${(8 + idx * 2.3).toFixed(1)} ${t("কিমি")}`;
                const dur = client.duration || `${18 + idx * 4} ${t("মিনিট")}`;
                const area = client.area || t("গুলশান");
                const overdueText = `${client.overdueDays || 10} ${t("দিন বকেয়া")}`;

                return (
                  <div
                    key={client.customerId || idx}
                    className="relative rounded-[24px] border border-[#e2ece8] bg-white p-4 shadow-[0_3px_12px_rgba(20,53,44,.05)] transition hover:border-[#07875f]"
                  >
                    <div className="absolute -left-[38px] top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-[#07875f] text-xs font-black text-white shadow-xs">
                      {numStr}
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <strong className="block text-[20px] font-black leading-tight text-[#173c34]">
                          {client.name}
                        </strong>
                        <span className="mt-0.5 block text-[12px] text-[#8c9794]">{client.mobile}</span>
                        <span className="mt-1.5 inline-block rounded-xl bg-[#fde6e6] px-2.5 py-1 text-[11px] font-bold text-[#d74b4b]">
                          {overdueText}
                        </span>
                      </div>
                      <strong className="shrink-0 whitespace-nowrap text-[25px] font-black leading-none text-[#df3d3d]">
                        {money(client.outstanding || client.due || client.installmentAmount || 0)}
                      </strong>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#e7eeeb] pt-2.5 text-[12px] text-[#687672]">
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        <MapOutlineIcon />
                        <span className="truncate">{area}</span>
                      </span>
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        <CarIcon />
                        <span className="truncate">{dist}</span>
                      </span>
                      <span className="flex min-w-0 items-center gap-1 truncate">
                        <ClockIcon />
                        <span className="truncate">{dur}</span>
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => openMap(client)}
                        className="inline-flex h-[43px] items-center justify-center gap-1 rounded-[21px] border border-[#d3e3de] bg-white text-[12px] font-black text-[#078966] transition hover:bg-[#f5faf8]"
                      >
                        <MapOutlineIcon className="h-3.5 w-3.5" />
                        <span>{t("ম্যাপ")}</span>
                      </button>
                      <a
                        href={`tel:${client.mobile}`}
                        className="inline-flex h-[43px] items-center justify-center gap-1 rounded-[21px] border border-[#078966] bg-white text-[12px] font-black text-[#078966] transition hover:bg-[#f5faf8]"
                      >
                        <span>☎</span>
                        <span>{t("কল")}</span>
                      </a>
                      <button
                        onClick={() => openSms(client)}
                        className={`inline-flex h-[43px] items-center justify-center gap-1 rounded-[21px] text-[12px] font-black transition ${
                          isSent
                            ? "border border-[#bce8d2] bg-[#eaf8f2] text-[#078966]"
                            : "border border-[#078966] bg-[#078966] text-white hover:bg-[#056844]"
                        }`}
                      >
                        <SmsIcon className="h-3.5 w-3.5" />
                        <span>{isSent ? t("পাঠানো") : "SMS"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>

      {selectedClient && (
        <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-4">
          <form
            onSubmit={handleSendSms}
            className="w-full max-w-md space-y-4 rounded-3xl border border-[#dfe9e5] bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#edf3f0] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf8f2] text-lg font-bold text-[#07875f]">
                  📩
                </div>
                <div>
                  <h3 className="text-sm font-black text-[#17362e]">{t("বকেয়া SMS পাঠান")}</h3>
                  <p className="text-[10px] text-[#789089]">{t("সরাসরি গ্রাহকের নম্বরে রিমাইন্ডার")}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="grid h-8 w-8 place-items-center rounded-full bg-[#f6faf8] text-sm font-bold text-[#789089]"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 rounded-2xl border border-[#e4eee9] bg-[#f6faf8] p-3.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#789089]">{t("গ্রাহকের নাম:")}</span>
                <strong className="text-right text-[#17362e]">{selectedClient.name}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#789089]">{t("মোবাইল নম্বর:")}</span>
                <strong className="text-right text-[#07875f]">{selectedClient.mobile}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#789089]">{t("মোট বকেয়া:")}</span>
                <strong className="text-right text-sm text-[#e43b3b]">
                  {money(selectedClient.outstanding || selectedClient.due || selectedClient.installmentAmount || 1000)}
                </strong>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17362e]">{t("মেসেজের টেক্সট")}</label>
              <textarea
                rows={4}
                value={customMsg}
                onChange={(e) => setCustomMsg(e.target.value)}
                required
                className="w-full rounded-2xl border border-[#cfe0da] p-3 text-xs font-medium leading-relaxed outline-none focus:border-[#07875f] focus:ring-2 focus:ring-[#07875f]/15"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={sending || !customMsg.trim()}
                className="btn-primary flex-1 py-3 text-xs font-black shadow-md disabled:opacity-50"
              >
                {sending ? t("পাঠানো হচ্ছে...") : t("✓ SMS পাঠান")}
              </button>
              <button
                type="button"
                onClick={() => setSelectedClient(null)}
                className="btn-outline px-4 py-3 text-xs font-bold"
              >
                {t("বাতিল")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
