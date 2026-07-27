"use client";
import { useEffect, useState } from "react";
import { waLink, telLink } from "@/lib/contact";

export default function TodayPage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [remindInfo, setRemindInfo] = useState("");

  const load = () =>
    fetch("/api/admin/today")
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setData(d)))
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load();
    /* eslint-disable-next-line */
  }, []);

  // Auto-generate in-app due reminders once per day (no SMS).
  async function genReminders(auto = false) {
    try {
      const res = await fetch("/api/admin/reminders", { method: "POST" });
      const d = await res.json();
      if (res.ok) {
        if (!auto || d.created > 0) setRemindInfo(`🔔 ${d.created || 0} জনকে ইন-অ্যাপ রিমাইন্ডার পাঠানো হয়েছে`);
      }
    } catch {
      /* ignore */
    }
  }
  useEffect(() => {
    const today = new Date().toDateString();
    if (typeof window !== "undefined" && localStorage.getItem("rmf_last_remind") !== today) {
      genReminders(true).then(() => {
        try {
          localStorage.setItem("rmf_last_remind", today);
        } catch {
          /* ignore */
        }
      });
    }
    /* eslint-disable-next-line */
  }, []);

  const t = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();
  const remindMsg = (it: any) =>
    `আসসালামু আলাইকুম ${it.name}। RMF Micro Finance থেকে জানানো যাচ্ছে, আজ আপনার ${it.installmentAmount ? t(it.installmentAmount) + " কিস্তি" : "কিস্তি"} পরিশোধের তারিখ${it.overdueCount > 0 ? ` (বকেয়া ${it.overdueCount} কিস্তি)` : ""}। অনুগ্রহ করে পরিশোধ করার জন্য অনুরোধ করা হলো। ধন্যবাদ।`;

  function copyAll() {
    const text = (data?.items || [])
      .map((it: any) => `${it.name} (${it.mobile}): ${remindMsg(it)}`)
      .join("\n\n");
    try {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  function mapsLink(it: any) {
    if (it.lat != null && it.lng != null) return `https://www.google.com/maps?q=${it.lat},${it.lng}`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((it.area || "") + " " + (it.name || ""))}`;
  }

  async function downloadRouteSheet() {
    try {
      const { default: html2canvas } = await import("html2canvas");
      const { jsPDF } = await import("jspdf");
      const cell = "border:1px solid #cbd5e1;padding:5px 7px;";
      const th = cell + "background:#eef2ff;font-weight:bold;";
      const wrap = document.createElement("div");
      Object.assign(wrap.style, { position: "fixed", left: "-10000px", top: "0", width: "760px", background: "#fff", padding: "18px", color: "#111", fontFamily: "Noto Sans Bengali, Hind Siliguri, system-ui, sans-serif" });
      const groupsHtml = (data.groups || []).map((g: any) =>
        `<h3 style="margin:12px 0 4px;font-size:13px">📍 ${g.area} <span style="font-weight:normal;color:#64748b">(${g.count} জন • বকেয়া ${t(g.outstanding)})</span></h3>` +
        `<table style="border-collapse:collapse;width:100%;font-size:11px"><tr><th style="${th}">নাম</th><th style="${th}">মোবাইল</th><th style="${th}">বকেয়া</th><th style="${th}">বকেয়া কিস্তি</th></tr>` +
        g.items.map((it: any) => `<tr><td style="${cell}">${it.name}</td><td style="${cell}">${it.mobile}</td><td style="${cell}text-align:right">${t(it.outstanding)}</td><td style="${cell}text-align:center">${it.overdueCount || 1}</td></tr>`).join("") +
        `</table>`
      ).join("");
      wrap.innerHTML =
        `<h2 style="margin:0 0 4px">দৈনিক কালেকশন রুট-শিট</h2>` +
        `<div style="margin:0 0 8px;font-size:12px">তারিখ: <b>${data.date}</b> • মোট জন: <b>${data.count}</b> • আজকের কিস্তি: <b>${t(data.totalDueToday)}</b> • মোট বকেয়া: <b>${t(data.totalOutstanding)}</b></div>` +
        (groupsHtml || `<p style="color:#64748b">আজ কোনো বকেয়া নেই।</p>`);
      document.body.appendChild(wrap);
      const canvas = await html2canvas(wrap, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      document.body.removeChild(wrap);
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const iw = pw - 32;
      const ih = (canvas.height * iw) / canvas.width;
      const usable = ph - 32;
      let heightLeft = ih; let position = 16;
      pdf.addImage(img, "PNG", 16, position, iw, ih);
      heightLeft -= usable;
      while (heightLeft > 0) { position = heightLeft - ih + 16; pdf.addPage(); pdf.addImage(img, "PNG", 16, position, iw, ih); heightLeft -= usable; }
      pdf.save(`route-sheet-${data.date}.pdf`);
    } catch (e: any) {
      setErr("রুট-শিট তৈরি হয়নি: " + (e?.message || e));
    }
  }

  if (err) return <div className="card text-red-600">{err}</div>;
  if (!data) return <div className="card text-slate-400">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800">📍 আজকের বকেয়া ও রুট</h1>
          <p className="text-xs text-slate-400">তারিখ: {data.date} • শুধু WhatsApp/ইন-অ্যাপ রিমাইন্ডার (কোনো SMS নয়)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => genReminders(false)} className="btn-ghost text-sm">🔔 ইন-অ্যাপ রিমাইন্ডার পাঠান</button>
          <button onClick={copyAll} className="btn-ghost text-sm">
            {copied ? "✅ কপি হয়েছে" : "📋 সব WhatsApp মেসেজ কপি"}
          </button>
          <button onClick={downloadRouteSheet} className="btn-ghost text-sm">🖨️ রুট-শিট PDF</button>
        </div>
      </div>
      {remindInfo && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{remindInfo}</div>}

      <div className="grid grid-cols-3 gap-3">
        <div className="card"><div className="text-xs font-bold text-slate-500">আজ বকেয়া জন</div><div className="text-2xl font-extrabold text-red-600">{data.count}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">আজকের কিস্তি</div><div className="text-2xl font-extrabold text-slate-800">{t(data.totalDueToday)}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">মোট বকেয়া</div><div className="text-2xl font-extrabold text-red-600">{t(data.totalOutstanding)}</div></div>
      </div>

      {data.count === 0 && <div className="card text-emerald-700">🎉 আজ কোনো বকেয়া নেই!</div>}

      {(data.groups || []).map((g: any) => (
        <div key={g.area} className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-slate-800">📍 {g.area} <span className="text-xs font-normal text-slate-400">({g.count} জন • বকেয়া {t(g.outstanding)})</span></h2>
          </div>
          <div className="space-y-2">
            {g.items.map((it: any) => (
              <div key={it.loanId} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 p-3">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-800 truncate">{it.name}</div>
                  <div className="text-xs text-slate-500">{it.mobile} • বকেয়া <b className="text-red-600">{t(it.outstanding)}</b></div>
                  {it.overdueCount > 0 && <span className="badge bg-red-100 text-red-700 mt-1">{it.overdueCount} কিস্তি বকেয়া ({it.overdueDays} দিন)</span>}
                  {it.dueToday && it.overdueCount <= 1 && <span className="badge bg-amber-100 text-amber-700 mt-1">আজকের কিস্তি</span>}
                </div>
                <div className="flex gap-1.5">
                  <a href={telLink(it.mobile)} title="কল" className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200">📞</a>
                  <a href={waLink(it.mobile, remindMsg(it))} target="_blank" rel="noreferrer" title="WhatsApp রিমাইন্ডার" className="grid h-9 w-9 place-items-center rounded-full bg-green-500 text-white hover:bg-green-600">💬</a>
                  <a href={mapsLink(it)} target="_blank" rel="noreferrer" title="ম্যাপে দেখুন" className="grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200">🗺️</a>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
