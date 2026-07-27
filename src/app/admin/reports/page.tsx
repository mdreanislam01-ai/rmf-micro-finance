"use client";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function ReportsPage() {
  const [range, setRange] = useState("month");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busyPdf, setBusyPdf] = useState(false);

  const load = (r: string) =>
    fetch(`/api/admin/reports?range=${r}`)
      .then((res) => res.json())
      .then((d) => (d.error ? setErr(d.error) : setData(d)))
      .catch((e) => setErr(e.message));
  useEffect(() => {
    load(range);
    /* eslint-disable-next-line */
  }, [range]);

  const t = (n: number) => { const s = "৳ " + Math.round(n || 0).toLocaleString(); return bnOn() ? toBn(s) : s; };
  const pct = (n: number) => (Math.round((n || 0) * 10) / 10).toFixed(1) + "%";

  function downloadCSV() {
    if (!data) return;
    const NL = String.fromCharCode(10);
    const esc = (v: any) => {
      const s = String(v == null ? "" : v).replace(/"/g, '""');
      return /[",\n]/.test(s) ? '"' + s + '"' : s;
    };
    const rows: string[] = [];
    rows.push("RMF Micro Finance — রিপোর্ট (" + data.range + ", " + data.since + " থেকে)");
    rows.push("");
    rows.push("Aging (বকেয়ার বয়স অনুযায়ী)");
    rows.push(["বাকেট", "পরিমাণ"].map(esc).join(","));
    Object.entries(data.aging?.buckets || {}).forEach(([k, v]) => rows.push([k + " দিন", v].map(esc).join(",")));
    rows.push(["মোট বকেয়া", data.aging?.totalOutstanding || 0].map(esc).join(","));
    rows.push("");
    rows.push("Portfolio at Risk (PAR)");
    rows.push(["PAR", pct(data.par?.par)].map(esc).join(","));
    rows.push(["PAR30", pct(data.par?.par30)].map(esc).join(","));
    rows.push(["PAR60", pct(data.par?.par60)].map(esc).join(","));
    rows.push(["PAR90", pct(data.par?.par90)].map(esc).join(","));
    rows.push("");
    rows.push("অফিসার পারফরম্যান্স");
    rows.push(["নাম", "আদায়", "এন্ট্রি", "টার্গেট", "অর্জন%"].map(esc).join(","));
    (data.officers || []).forEach((o: any) => rows.push([o.name, o.collected, o.entries, o.target, Math.round(o.achievement)].map(esc).join(",")));
    const blob = new Blob([String.fromCharCode(0xfeff) + rows.join(NL)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `report-${data.range}-${data.since}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function downloadPDF() {
    if (!data) return;
    setBusyPdf(true);
    try {
      const { default: html2canvas } = await import("html2canvas");
      const { jsPDF } = await import("jspdf");
      const cell = "border:1px solid #cbd5e1;padding:6px;";
      const th = cell + "background:#eef2ff;font-weight:bold;";
      const wrap = document.createElement("div");
      Object.assign(wrap.style, {
        position: "fixed", left: "-10000px", top: "0", width: "760px", background: "#fff",
        padding: "18px", color: "#111", fontFamily: "Noto Sans Bengali, Hind Siliguri, system-ui, sans-serif",
      });
      const agingRows = Object.entries(data.aging?.buckets || {})
        .map(([k, v]) => `<tr><td style="${cell}">${k} দিন</td><td style="${cell}text-align:right">${t(v as number)}</td></tr>`)
        .join("");
      const offRows = (data.officers || [])
        .map((o: any) => `<tr><td style="${cell}">${o.name}</td><td style="${cell}text-align:right">${t(o.collected)}</td><td style="${cell}text-align:right">${o.entries}</td><td style="${cell}text-align:right">${t(o.target)}</td><td style="${cell}text-align:right">${pct(o.achievement)}</td></tr>`)
        .join("");
      wrap.innerHTML =
        `<h2 style="margin:0 0 4px">RMF Micro Finance — রিপোর্ট</h2>` +
        `<div style="margin:0 0 12px;font-size:12px">সময়কাল: <b>${data.range}</b> • ${data.since} থেকে • ${data.days} দিন • দৈনিক টার্গেট ${t(data.dailyTarget)}</div>` +
        `<div style="display:flex;gap:10px;margin-bottom:12px">` +
        `<div style="flex:1;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center"><b>PAR</b><br><span style="color:#dc2626;font-size:18px">${pct(data.par?.par)}</span></div>` +
        `<div style="flex:1;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center"><b>PAR30</b><br><span style="font-size:18px">${pct(data.par?.par30)}</span></div>` +
        `<div style="flex:1;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center"><b>PAR60</b><br><span style="font-size:18px">${pct(data.par?.par60)}</span></div>` +
        `<div style="flex:1;border:1px solid #e2e8f0;border-radius:8px;padding:8px;text-align:center"><b>PAR90</b><br><span style="font-size:18px">${pct(data.par?.par90)}</span></div>` +
        `</div>` +
        `<h3 style="margin:6px 0 4px;font-size:13px">Aging (বকেয়ার বয়স)</h3>` +
        `<table style="border-collapse:collapse;width:100%;font-size:12px"><tr><th style="${th}">বাকেট</th><th style="${th}">পরিমাণ</th></tr>${agingRows}` +
        `<tr><td style="${cell}"><b>মোট বকেয়া</b></td><td style="${cell}text-align:right"><b>${t(data.aging?.totalOutstanding)}</b></td></tr></table>` +
        `<h3 style="margin:12px 0 4px;font-size:13px">অফিসার পারফরম্যান্স</h3>` +
        `<table style="border-collapse:collapse;width:100%;font-size:12px"><tr><th style="${th}">নাম</th><th style="${th}">আদায়</th><th style="${th}">এন্ট্রি</th><th style="${th}">টার্গেট</th><th style="${th}">অর্জন</th></tr>${offRows || `<tr><td colspan="5" style="${cell}text-align:center">ডাটা নেই</td></tr>`}</table>`;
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
      let heightLeft = ih;
      let position = 16;
      pdf.addImage(img, "PNG", 16, position, iw, ih);
      heightLeft -= usable;
      while (heightLeft > 0) {
        position = heightLeft - ih + 16;
        pdf.addPage();
        pdf.addImage(img, "PNG", 16, position, iw, ih);
        heightLeft -= usable;
      }
      pdf.save(`report-${data.range}-${data.since}.pdf`);
    } catch (e: any) {
      setErr("PDF তৈরি হয়নি: " + (e?.message || e));
    } finally {
      setBusyPdf(false);
    }
  }

  if (err) return <div className="card text-red-600">{err}</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-800">📊 Aging / PAR ও অফিসার রিপোর্ট</h1>
        <div className="flex gap-2">
          <button onClick={downloadCSV} className="btn-ghost text-sm" disabled={!data}>⬇️ CSV</button>
          <button onClick={downloadPDF} className="btn-ghost text-sm" disabled={!data || busyPdf}>📄 {busyPdf ? "তৈরি হচ্ছে..." : "PDF"}</button>
        </div>
      </div>

      <div className="flex gap-2">
        {(["today", "week", "month"] as const).map((r) => (
          <button key={r} onClick={() => setRange(r)} className={`rounded-xl px-4 py-2 text-sm font-semibold border ${range === r ? "bg-brand-700 text-white border-brand-700" : "bg-white text-slate-600 border-slate-300"}`}>
            {r === "today" ? "আজ" : r === "week" ? "এই সপ্তাহ" : "এই মাস"}
          </button>
        ))}
      </div>

      {!data ? (
        <div className="card text-slate-400">লোড হচ্ছে...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="card"><div className="text-xs font-bold text-slate-500">PAR (ঝুঁকিপূর্ণ পোর্টফোলিও)</div><div className="text-2xl font-extrabold text-red-600">{pct(data.par?.par)}</div></div>
            <div className="card"><div className="text-xs font-bold text-slate-500">মোট বকেয়া</div><div className="text-2xl font-extrabold text-red-600">{t(data.aging?.totalOutstanding)}</div></div>
            <div className="card"><div className="text-xs font-bold text-slate-500">সময়কালে আদায়</div><div className="text-2xl font-extrabold text-emerald-600">{t(data.summary?.collected)}</div></div>
            <div className="card"><div className="text-xs font-bold text-slate-500">সময়কালে লোন প্রদান</div><div className="text-2xl font-extrabold text-slate-800">{t(data.summary?.disbursed)}</div></div>
          </div>

          <div className="card">
            <h2 className="font-bold text-slate-800 mb-3">⏳ Aging (বকেয়ার বয়স অনুযায়ী)</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(data.aging?.buckets || {}).map(([k, v]) => (
                <div key={k} className="rounded-xl bg-red-50 border border-red-200 p-3 text-center">
                  <div className="text-xs font-bold text-red-600">{k} দিন</div>
                  <div className="text-lg font-extrabold text-red-700">{t(v as number)}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-2 text-center">PAR <b className="text-red-600">{pct(data.par?.par)}</b></div>
              <div className="rounded-lg bg-slate-50 p-2 text-center">PAR30 <b>{pct(data.par?.par30)}</b></div>
              <div className="rounded-lg bg-slate-50 p-2 text-center">PAR60 <b>{pct(data.par?.par60)}</b></div>
              <div className="rounded-lg bg-slate-50 p-2 text-center">PAR90 <b>{pct(data.par?.par90)}</b></div>
            </div>
          </div>

          <div className="card p-0 overflow-hidden">
            <div className="px-4 py-3 font-bold text-slate-800">👨‍💼 অফিসার পারফরম্যান্স</div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr><th className="th">নাম</th><th className="th">আদায়</th><th className="th">এন্ট্রি</th><th className="th">টার্গেট</th><th className="th">অর্জন</th></tr>
                </thead>
                <tbody>
                  {(data.officers || []).map((o: any) => (
                    <tr key={o.id || o.name} className="border-t border-slate-100">
                      <td className="td font-semibold">{o.name}</td>
                      <td className="td text-emerald-600 font-semibold">{t(o.collected)}</td>
                      <td className="td">{o.entries}</td>
                      <td className="td text-slate-500">{t(o.target)}</td>
                      <td className="td">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-brand-600" style={{ width: Math.min(100, o.achievement) + "%" }} /></div>
                          <span className={`font-bold ${o.achievement >= 100 ? "text-emerald-600" : o.achievement >= 60 ? "text-amber-600" : "text-red-600"}`}>{pct(o.achievement)}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(data.officers || []).length === 0 && <tr><td colSpan={5} className="td text-center text-slate-400 py-6">এই সময়কালে কোনো কালেকশন নেই</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
