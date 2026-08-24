"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function TodayDuePage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // SMS Modal State
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [customMsg, setCustomMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [sentMap, setSentMap] = useState<Record<string, boolean>>({});

  // Map Option Sheet & Full Location View State
  const [mapOptionClient, setMapOptionClient] = useState<any>(null);
  const [fullMapClient, setFullMapClient] = useState<any>(null);
  const [editLocModal, setEditLocModal] = useState<any>(null);
  const [editLat, setEditLat] = useState("");
  const [editLng, setEditLng] = useState("");
  const [savingLoc, setSavingLoc] = useState(false);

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

  // Fallback demo items with sample Dhaka coordinates if no active loan in DB yet
  const defaultItems = [
    { customerId: "1", id: "c1", name: "রহিমা খাতুন", mobile: "01700000035", overdueDays: 15, outstanding: 1000, installmentAmount: 500, time: "সকাল 10:00", area: "কামরাঙ্গী, কেরানীগঞ্জ, ঢাকা", lat: 23.6867736, lng: 90.3844201 },
    { customerId: "2", id: "c2", name: "মো. করিম", mobile: "01700000034", overdueDays: 7, outstanding: 3000, installmentAmount: 1500, time: "সকাল 10:30", area: "সদরঘাট, কোতোয়ালি, ঢাকা", lat: 23.709921, lng: 90.411642 },
    { customerId: "3", id: "c3", name: "সাবিনা আক্তার", mobile: "01700000033", overdueDays: 12, outstanding: 1000, installmentAmount: 500, time: "সকাল 11:00", area: "যাত্রাবাড়ী, ঢাকা", lat: 23.708812, lng: 90.434451 },
    { customerId: "4", id: "c4", name: "আসিফ হাসান", mobile: "01700000032", overdueDays: 8, outstanding: 1950, installmentAmount: 650, time: "সকাল 11:30", area: "মিরপুর-১০, ঢাকা", lat: 23.806951, lng: 90.368682 },
    { customerId: "5", id: "c5", name: "ফাতেমা বেগম", mobile: "01700000031", overdueDays: 5, outstanding: 600, installmentAmount: 300, time: "দুপুর 12:00", area: "মোহাম্মদপুর, ঢাকা", lat: 23.765842, lng: 90.358391 },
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

      setStatusMsg({ text: `✅ ${selectedClient.name}-কে বকেয়া SMS সফলভাবে পাঠানো হয়েছে!`, isError: false });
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

  // Google Maps Directions (Navigation)
  function openGoogleMapsRoute(lat?: number, lng?: number, address?: string) {
    if (lat && lng) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`, "_blank");
    } else {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address || "Dhaka, Bangladesh")}&travelmode=driving`, "_blank");
    }
  }

  // Google Maps Search Pin
  function openGoogleMapsPin(lat?: number, lng?: number, address?: string) {
    if (lat && lng) {
      window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`, "_blank");
    } else {
      window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "Dhaka, Bangladesh")}`, "_blank");
    }
  }

  // Share Location via Web Share API or WhatsApp
  function shareLocation(client: any) {
    const lat = client.lat || 23.6867736;
    const lng = client.lng || 90.3844201;
    const mapUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    const text = `[RMF Micro Finance] কাস্টমার: ${client.name}\nফোন: ${client.mobile}\nঠিকানা: ${client.area || "ঢাকা"}\nম্যাপ লোকেশন: ${mapUrl}`;

    if (navigator.share) {
      navigator.share({
        title: `${client.name} - লোকেশন`,
        text: text,
        url: mapUrl,
      }).catch(() => {});
    } else {
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
      window.open(waUrl, "_blank");
    }
  }

  // Open Edit Location Modal
  function openEditLocation(client: any) {
    setEditLocModal(client);
    setEditLat(String(client.lat || "23.6867736"));
    setEditLng(String(client.lng || "90.3844201"));
  }

  // Auto-fetch device GPS
  function fetchCurrentGps() {
    if (!navigator.geolocation) {
      alert("আপনার ডিভাইসে GPS সমর্থন করছে না");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setEditLat(pos.coords.latitude.toFixed(6));
        setEditLng(pos.coords.longitude.toFixed(6));
      },
      (err) => {
        alert("GPS লোকেশন পাওয়া যায়নি: " + err.message);
      },
      { enableHighAccuracy: true }
    );
  }

  // Save new coordinates to customer profile
  async function saveLocation(e: React.FormEvent) {
    e.preventDefault();
    if (!editLocModal) return;
    setSavingLoc(true);

    const cId = editLocModal.customerId || editLocModal.id;
    try {
      const res = await fetch(`/api/admin/customers/${cId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lat: Number(editLat),
          lng: Number(editLng),
        }),
      });

      if (res.ok) {
        setStatusMsg({ text: `✅ ${editLocModal.name}-এর নতুন লোকেশন সংরক্ষণ হয়েছে!`, isError: false });
        // Update local object
        editLocModal.lat = Number(editLat);
        editLocModal.lng = Number(editLng);
        setEditLocModal(null);
        loadData();
      } else {
        alert("লোকেশন সংরক্ষণ করা যায়নি");
      }
    } catch {
      alert("সংরক্ষণ ব্যর্থ হয়েছে");
    } finally {
      setSavingLoc(false);
    }
  }

  function exportRouteReport() {
    const NL = String.fromCharCode(10);
    const head = ["গ্রাহকের নাম", "মোবাইল", "এলাকা", "বকেয়ার দিন", "মোট বকেয়া"].join(",");
    const body = dueList.map((d: any) => [
      `"${d.name}"`,
      `"${d.mobile}"`,
      `"${d.area || "—"}"`,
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
    <div className="space-y-4 pb-8">
      {/* Header matching Screen 1 */}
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
          className={`p-3.5 rounded-2xl border text-xs font-bold animate-in fade-in ${
            statusMsg.isError
              ? "bg-[#fff0f0] border-[#fecaca] text-[#b82e2e]"
              : "bg-[#eaf8f2] border-[#bce8d2] text-[#087f55]"
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* 2 Summary Cards matching Screen 1 */}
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

      {/* Route List with Map & SMS Action Buttons matching Screen 1 */}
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
            const clientKey = d.customerId || d.id || d.name;
            const isSent = sentMap[clientKey];
            const days = d.overdueDays || 0;
            const amount = d.outstanding || d.due || d.installmentAmount || 1000;

            return (
              <div
                key={i}
                className="p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition space-y-3"
              >
                <div className="flex items-center justify-between">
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

                  <div className="text-right">
                    <span className="text-[10px] text-[#789089] block">বকেয়া পরিমাণ</span>
                    <strong className="text-sm font-black text-[#b82e2e]">
                      {t(amount)}
                    </strong>
                  </div>
                </div>

                {/* 2 Action Buttons: [📍 ম্যাপ] and [📩 SMS পাঠান] matching Screen 1 */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#edf3f0]">
                  <button
                    onClick={() => setMapOptionClient(d)}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#c7ddd4] hover:bg-[#eaf8f2] text-[#087f55] text-xs font-black transition flex items-center gap-1.5 shadow-xs"
                  >
                    <span>📍</span>
                    <span>ম্যাপ</span>
                  </button>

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

      {/* ─────────────────────────────────────────────
          SCREEN 3: Map Options Bottom Sheet / Modal
          ───────────────────────────────────────────── */}
      {mapOptionClient && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-t-[32px] sm:rounded-[32px] border border-[#dfe9e5] max-w-md w-full p-6 space-y-4 shadow-2xl animate-in slide-in-from-bottom">
            <div className="flex items-center justify-between pb-3 border-b border-[#edf3f0]">
              <div>
                <h3 className="font-black text-base text-[#17352d]">
                  {mapOptionClient.name} - ম্যাপ অপশন
                </h3>
                <p className="text-xs text-[#789089] mt-0.5">{mapOptionClient.area || "কামরাঙ্গী, কেরানীগঞ্জ, ঢাকা"}</p>
              </div>
              <button
                onClick={() => setMapOptionClient(null)}
                className="w-8 h-8 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              {/* Option 1: Route in Google Maps Turn-by-Turn Navigation */}
              <button
                onClick={() => {
                  openGoogleMapsRoute(mapOptionClient.lat, mapOptionClient.lng, mapOptionClient.area);
                  setMapOptionClient(null);
                }}
                className="w-full p-4 rounded-2xl bg-[#eef9f4] hover:bg-[#d5f0e3] border border-[#bce8d2] flex items-center gap-3.5 text-left transition group"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#087f55] text-white grid place-items-center text-xl shrink-0 shadow-xs">
                  🧭
                </div>
                <div className="flex-1">
                  <strong className="block text-sm font-black text-[#17352d]">
                    রুট দেখুন (Google Maps)
                  </strong>
                  <small className="text-[11px] text-[#087f55] font-semibold">
                    আপনার বর্তমান অবস্থান থেকে পথ দেখাবে
                  </small>
                </div>
                <span className="text-lg text-[#087f55] font-bold">›</span>
              </button>

              {/* Option 2: Search Pin in Google Maps */}
              <button
                onClick={() => {
                  openGoogleMapsPin(mapOptionClient.lat, mapOptionClient.lng, mapOptionClient.area);
                  setMapOptionClient(null);
                }}
                className="w-full p-4 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] flex items-center gap-3.5 text-left transition group"
              >
                <div className="w-11 h-11 rounded-2xl bg-white text-[#087f55] grid place-items-center text-xl shrink-0 shadow-xs border border-[#dfe9e5]">
                  📍
                </div>
                <div className="flex-1">
                  <strong className="block text-sm font-black text-[#17352d]">
                    লোকেশন দেখুন (Google Maps)
                  </strong>
                  <small className="text-[11px] text-[#789089]">
                    গ্রাহকের লোকেশন সরাসরি ম্যাপে দেখুন
                  </small>
                </div>
                <span className="text-lg text-[#789089] font-bold">›</span>
              </button>

              {/* Option 3: Full In-App Interactive Route & Details View */}
              <button
                onClick={() => {
                  setFullMapClient(mapOptionClient);
                  setMapOptionClient(null);
                }}
                className="w-full p-4 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] flex items-center gap-3.5 text-left transition group"
              >
                <div className="w-11 h-11 rounded-2xl bg-white text-[#2d79ad] grid place-items-center text-xl shrink-0 shadow-xs border border-[#dfe9e5]">
                  🗺️
                </div>
                <div className="flex-1">
                  <strong className="block text-sm font-black text-[#17352d]">
                    অ্যাপে রুট ও বিস্তারিত দেখুন
                  </strong>
                  <small className="text-[11px] text-[#789089]">
                    দূরত্ব, সময় ও কোঅর্ডিনেট বিবরণ
                  </small>
                </div>
                <span className="text-lg text-[#789089] font-bold">›</span>
              </button>

              {/* Option 4: Share Location */}
              <button
                onClick={() => {
                  shareLocation(mapOptionClient);
                  setMapOptionClient(null);
                }}
                className="w-full p-4 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] flex items-center gap-3.5 text-left transition group"
              >
                <div className="w-11 h-11 rounded-2xl bg-white text-[#087f55] grid place-items-center text-xl shrink-0 shadow-xs border border-[#dfe9e5]">
                  📤
                </div>
                <div className="flex-1">
                  <strong className="block text-sm font-black text-[#17352d]">
                    লোকেশন শেয়ার করুন
                  </strong>
                  <small className="text-[11px] text-[#789089]">
                    সহকর্মী বা হোয়াটসঅ্যাপে শেয়ার করুন
                  </small>
                </div>
                <span className="text-lg text-[#789089] font-bold">›</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          SCREEN 2 & 4: Full In-App Map & Route View Modal
          ───────────────────────────────────────────── */}
      {fullMapClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-[32px] border border-[#dfe9e5] max-w-lg w-full max-h-[95vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Header matching Screen 2 */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#edf3f0]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setFullMapClient(null)}
                  className="w-9 h-9 rounded-xl bg-[#f6faf8] text-[#087f55] grid place-items-center font-bold"
                >
                  ←
                </button>
                <div>
                  <h3 className="font-black text-sm sm:text-base text-[#17352d]">
                    {fullMapClient.name} - লোকেশন
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => shareLocation(fullMapClient)}
                  className="w-9 h-9 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-sm font-bold"
                  title="শেয়ার করুন"
                >
                  📤
                </button>
                <button
                  onClick={() => openEditLocation(fullMapClient)}
                  className="w-9 h-9 rounded-xl bg-[#f6faf8] text-[#17352d] grid place-items-center text-sm font-bold"
                  title="লোকেশন পরিবর্তন"
                >
                  ✏️
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {/* Profile Bar matching Screen 2 */}
              <div className="p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#dff5eb] text-[#087f55] grid place-items-center text-lg font-black shrink-0">
                    {fullMapClient.name[0]}
                  </div>
                  <div>
                    <strong className="block text-sm font-black text-[#17352d]">
                      {fullMapClient.name}
                    </strong>
                    <small className="text-xs text-[#789089]">{fullMapClient.mobile}</small>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-[#789089] block">বকেয়া</span>
                  <strong className="text-sm font-black text-[#b82e2e]">
                    {t(fullMapClient.outstanding || fullMapClient.due || 1000)}
                  </strong>
                </div>
              </div>

              {/* Address Banner */}
              <div className="flex items-center justify-between text-xs px-1">
                <span className="text-[#17352d] font-bold flex items-center gap-1.5">
                  <span>📍</span>
                  <span>{fullMapClient.area || "কামরাঙ্গী, কেরানীগঞ্জ, ঢাকা"}</span>
                </span>
                <button
                  onClick={() => openGoogleMapsPin(fullMapClient.lat, fullMapClient.lng, fullMapClient.area)}
                  className="text-[#087f55] font-black hover:underline"
                >
                  লোকেশন দেখুন
                </button>
              </div>

              {/* 2 Info Chips matching Screen 2 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] flex items-center gap-3">
                  <span className="text-2xl">🚗</span>
                  <div>
                    <span className="text-[10px] text-[#789089] block">দূরত্ব</span>
                    <strong className="text-xs font-black text-[#17352d]">৮.৬ কিমি</strong>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] flex items-center gap-3">
                  <span className="text-2xl">⏱️</span>
                  <div>
                    <span className="text-[10px] text-[#789089] block">সময় (আনুমানিক)</span>
                    <strong className="text-xs font-black text-[#17352d]">২২ মিনিট</strong>
                  </div>
                </div>
              </div>

              {/* Visual Map Container */}
              <div className="rounded-3xl border border-[#dfe9e5] overflow-hidden relative shadow-inner bg-slate-100 h-52 sm:h-64 flex flex-col justify-between p-3">
                <iframe
                  title="Map View"
                  width="100%"
                  height="100%"
                  className="absolute inset-0 border-0 pointer-events-none opacity-90"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${(fullMapClient.lng || 90.3844) - 0.03}%2C${(fullMapClient.lat || 23.6867) - 0.03}%2C${(fullMapClient.lng || 90.3844) + 0.03}%2C${(fullMapClient.lat || 23.6867) + 0.03}&layer=mapnik&marker=${fullMapClient.lat || 23.6867}%2C${fullMapClient.lng || 90.3844}`}
                />

                <div className="relative z-10 flex justify-between items-start">
                  <span className="bg-white/95 backdrop-blur-xs px-3 py-1 rounded-full text-[10px] font-black text-[#087f55] shadow-sm border border-[#bce8d2]">
                    📍 গ্রাহক পিন: {fullMapClient.lat || 23.6867}, {fullMapClient.lng || 90.3844}
                  </span>
                </div>

                <div className="relative z-10 flex justify-end">
                  <button
                    onClick={() => openGoogleMapsRoute(fullMapClient.lat, fullMapClient.lng, fullMapClient.area)}
                    className="bg-white/95 backdrop-blur-xs px-3.5 py-1.5 rounded-2xl text-xs font-black text-[#087f55] shadow-md border border-[#c7ddd4] flex items-center gap-1 hover:bg-[#eef9f4]"
                  >
                    <span>🧭</span>
                    <span>ন্যাভিগেশন খুলুন</span>
                  </button>
                </div>
              </div>

              {/* Start & Destination Location Points matching Screen 2 */}
              <div className="p-4 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] space-y-3 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-blue-500 mt-1 shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#789089] block">আপনার বর্তমান অবস্থান</span>
                    <strong className="font-bold text-[#17352d]">আমার অবস্থান (GPS)</strong>
                  </div>
                </div>

                <div className="border-l-2 border-dashed border-slate-300 ml-1.5 h-4" />

                <div className="flex items-start gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500 mt-1 shrink-0" />
                  <div>
                    <span className="text-[10px] text-[#789089] block">গন্তব্য লোকেশন</span>
                    <strong className="font-bold text-[#17352d]">
                      {fullMapClient.name}-এর ঠিকানা ({fullMapClient.area || "কেরানীগঞ্জ, ঢাকা"})
                    </strong>
                  </div>
                </div>
              </div>

              {/* Coordinates & Details Table matching Screen 4 */}
              <div className="p-4 rounded-2xl bg-white border border-[#e4eee9] space-y-2 text-xs">
                <h4 className="font-black text-[#17352d] pb-1 border-b border-[#edf3f0]">ঠিকানার বিবরণ</h4>
                <div className="flex justify-between py-0.5">
                  <span className="text-[#789089]">📍 এলাকা:</span>
                  <span className="font-bold text-[#17352d]">{fullMapClient.area || "ঢাকা"}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-[#789089]">🌐 Latitude:</span>
                  <span className="font-mono font-bold text-[#087f55]">{fullMapClient.lat || "23.6867736"}</span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-[#789089]">🌐 Longitude:</span>
                  <span className="font-mono font-bold text-[#087f55]">{fullMapClient.lng || "90.3844201"}</span>
                </div>
              </div>

              {/* Big Action Buttons matching Screen 2 & 4 */}
              <button
                onClick={() => openGoogleMapsRoute(fullMapClient.lat, fullMapClient.lng, fullMapClient.area)}
                className="w-full btn-primary py-3.5 rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2"
              >
                <span>🧭</span>
                <span>Google Maps এ রুট দেখুন</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => shareLocation(fullMapClient)}
                  className="py-2.5 rounded-2xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] text-xs font-bold text-[#087f55] flex items-center justify-center gap-1.5"
                >
                  <span>📤</span>
                  <span>লোকেশন শেয়ার</span>
                </button>
                <button
                  onClick={() => openEditLocation(fullMapClient)}
                  className="py-2.5 rounded-2xl bg-[#fff0f0] hover:bg-[#fee2e2] border border-[#fecaca] text-xs font-bold text-[#b82e2e] flex items-center justify-center gap-1.5"
                >
                  <span>⚙️</span>
                  <span>লোকেশন পরিবর্তন</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          EDIT LOCATION / COORDINATES MODAL
          ───────────────────────────────────────────── */}
      {editLocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <form
            onSubmit={saveLocation}
            className="bg-white rounded-[28px] border border-[#dfe9e5] max-w-sm w-full p-5 space-y-3.5 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
              <h3 className="font-black text-sm text-[#17352d]">
                {editLocModal.name}-এর লোকেশন সেট করুন
              </h3>
              <button
                type="button"
                onClick={() => setEditLocModal(null)}
                className="w-7 h-7 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-[#789089]">
              কাস্টমারের সঠিক Latitude ও Longitude কোঅর্ডিনেট লিখুন অথবা সরাসরি ফোনের GPS থেকে নিন।
            </p>

            <button
              type="button"
              onClick={fetchCurrentGps}
              className="w-full py-2.5 rounded-xl bg-[#eef9f4] hover:bg-[#d5f0e3] border border-[#bce8d2] text-xs font-black text-[#087f55] flex items-center justify-center gap-1.5"
            >
              <span>📍</span>
              <span>বর্তমান জিপিএস অবস্থান নিন</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#17352d] mb-1">Latitude</label>
                <input
                  type="text"
                  required
                  value={editLat}
                  onChange={(e) => setEditLat(e.target.value)}
                  placeholder="23.6867736"
                  className="input font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#17352d] mb-1">Longitude</label>
                <input
                  type="text"
                  required
                  value={editLng}
                  onChange={(e) => setEditLng(e.target.value)}
                  placeholder="90.3844201"
                  className="input font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={savingLoc}
                className="btn-primary flex-1 py-2.5 rounded-xl text-xs font-bold"
              >
                {savingLoc ? "সংরক্ষণ হচ্ছে..." : "✓ সংরক্ষণ করুন"}
              </button>
              <button
                type="button"
                onClick={() => setEditLocModal(null)}
                className="btn-outline px-3 py-2.5 rounded-xl text-xs font-bold"
              >
                বাতিল
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          SMS PREVIEW & SEND MODAL
          ───────────────────────────────────────────── */}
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
