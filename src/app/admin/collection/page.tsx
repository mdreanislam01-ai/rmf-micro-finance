"use client";
import { useEffect, useState } from "react";
import { enqueue, getAll, remove, setCache, getCache } from "@/lib/offlineQueue";

/** দৈনিক কালেকশন — এন্ট্রি + এডিট + ডিলিট + PDF ডাউনলোড */
export default function CollectionPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [total, setTotal] = useState(0);
  const [form, setForm] = useState({ customerId: "", loanAmount: "", savingAmount: "", method: "CASH", note: "", photoUrl: "", lat: "", lng: "" });
  const [edit, setEdit] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busyPdf, setBusyPdf] = useState(false);
  const [pending, setPending] = useState(0);

  async function refreshPending() {
    try {
      const all = await getAll();
      setPending(all.length);
    } catch {
      /* ignore */
    }
  }
  async function syncQueue() {
    const all = await getAll();
    let done = 0;
    for (const item of all) {
      try {
        const res = await fetch("/api/admin/collections", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customerId: item.customerId,
            loanAmount: item.loanAmount,
            savingAmount: item.savingAmount,
            method: item.method,
            note: item.note,
          }),
        });
        if (res.ok) {
          await remove(item.id);
          done++;
        } else {
          break; // stop on server error, retry later
        }
      } catch {
        break; // still offline
      }
    }
    await refreshPending();
    if (done > 0) {
      setMsg(`✅ ${done}টি অফলাইন কালেকশন সিঙ্ক হয়েছে`);
      loadCollections();
    }
  }
  useEffect(() => {
    refreshPending();
    const on = () => syncQueue();
    window.addEventListener("online", on);
    return () => window.removeEventListener("online", on);
    /* eslint-disable-next-line */
  }, []);

  const loadCustomers = () =>
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => {
        const list = d.customers || [];
        setCustomers(list);
        setCache("customers", list);
      })
      .catch(async () => {
        const list = await getCache<any[]>("customers");
        setCustomers(list || []);
      });
  const loadCollections = () =>
    fetch("/api/admin/collections?date=" + date).then((r) => r.json()).then((d) => {
      setCollections(d.collections || []);
      setTotal(d.total || 0);
    });

  useEffect(() => { loadCustomers(); }, []);
  useEffect(() => { loadCollections(); setEdit(null); /* eslint-disable-next-line */ }, [date]);

  const t = (n: number) => "৳ " + (Number(n) || 0).toLocaleString();

  function grabLocation() {
    if (!navigator.geolocation) { setErr("এই ডিভাইসে লোকেশন সাপোর্ট নেই।"); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => setForm((f) => ({ ...f, lat: String(p.coords.latitude), lng: String(p.coords.longitude) })),
      () => setErr("লোকেশন পাওয়া যায়নি।"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }
  function onProofPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 600;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        cv.getContext("2d")!.drawImage(img, 0, 0, w, h);
        setForm((f) => ({ ...f, photoUrl: cv.toDataURL("image/jpeg", 0.7) }));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const [bulk, setBulk] = useState(false);
  const [rows, setRows] = useState<any[]>([{ customerId: "", loanAmount: "", savingAmount: "", note: "" }]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMsg, setBulkMsg] = useState("");

  async function submitPayload(payload: any): Promise<{ ok: boolean; queued: boolean; name?: string; error?: string }> {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      await enqueue(payload);
      await refreshPending();
      return { ok: true, queued: true };
    }
    let res: Response;
    try {
      res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      await enqueue(payload);
      await refreshPending();
      return { ok: true, queued: true };
    }
    const d = await res.json();
    if (!res.ok) return { ok: false, queued: false, error: d.error };
    return { ok: true, queued: false, name: d.collection?.customer?.name };
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const payload = {
      customerId: form.customerId,
      loanAmount: Number(form.loanAmount) || 0,
      savingAmount: Number(form.savingAmount) || 0,
      method: form.method,
      note: form.note,
      photoUrl: form.photoUrl || null,
      lat: form.lat ? Number(form.lat) : null,
      lng: form.lng ? Number(form.lng) : null,
    };
    const reset = () => setForm({ customerId: "", loanAmount: "", savingAmount: "", method: "CASH", note: "", photoUrl: "", lat: "", lng: "" });
    const r = await submitPayload(payload);
    if (r.queued) { setMsg("📴 অফলাইনে সংরক্ষিত — নেটওয়ার্ক এলে সিঙ্ক হবে"); reset(); }
    else if (!r.ok) setErr(r.error || "সংরক্ষণ ব্যর্থ");
    else { setMsg(`✅ কালেকশন সফল — ${r.name} থেকে মোট ${t((Number(form.loanAmount) || 0) + (Number(form.savingAmount) || 0))}`); reset(); loadCollections(); }
  }

  function setRow(i: number, patch: any) { setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, ...patch } : r))); }
  async function submitBulk(e: React.FormEvent) {
    e.preventDefault();
    setBulkBusy(true); setBulkMsg(""); setErr("");
    let ok = 0, queued = 0, fails = 0;
    for (const r of rows) {
      if (!r.customerId || ((Number(r.loanAmount) || 0) <= 0 && (Number(r.savingAmount) || 0) <= 0)) continue;
      const res = await submitPayload({
        customerId: r.customerId,
        loanAmount: Number(r.loanAmount) || 0,
        savingAmount: Number(r.savingAmount) || 0,
        method: "CASH",
        note: r.note || "",
        photoUrl: null, lat: null, lng: null,
      });
      if (res.queued) queued++;
      else if (res.ok) ok++;
      else fails++;
    }
    setBulkBusy(false);
    setBulkMsg(`✅ সফল ${ok} • 📴 কিউ ${queued}${fails ? ` • ❌ ব্যর্থ ${fails}` : ""}`);
    if (ok > 0) { loadCollections(); setRows([{ customerId: "", loanAmount: "", savingAmount: "", note: "" }]); }
  }

  function startEdit(c: any) {
    setEdit({ id: c.id, loanAmount: String(c.loanAmount), savingAmount: String(c.savingAmount), method: c.method || "CASH", note: c.note || "" });
    setErr(""); setMsg("");
  }

  async function saveEdit() {
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/collections/${edit.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        loanAmount: Number(edit.loanAmount) || 0,
        savingAmount: Number(edit.savingAmount) || 0,
        method: edit.method,
        note: edit.note,
      }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg("✅ কালেকশন আপডেট হয়েছে (লোন/সঞ্চয় ব্যালেন্স স্বয়ংক্রিয়ভাবে সমন্বিত)"); setEdit(null); loadCollections(); }
  }

  async function del(id: string) {
    if (!confirm("এই কালেকশন এন্ট্রি মুছে ফেলবেন? (লোন কিস্তি ও সঞ্চয় ব্যালেন্স উল্টে যাবে)")) return;
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/collections/${id}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg("✅ এন্ট্রি মুছে ফেলা হয়েছে"); setEdit(null); loadCollections(); }
  }

  async function downloadPDF() {
    setBusyPdf(true);
    try {
      const { default: html2canvas } = await import("html2canvas");
      const { jsPDF } = await import("jspdf");
      const wrap = document.createElement("div");
      Object.assign(wrap.style, {
        position: "fixed", left: "-10000px", top: "0", width: "820px",
        background: "#fff", padding: "18px", color: "#111",
        fontFamily: "Noto Sans Bengali, Hind Siliguri, system-ui, sans-serif",
      });
      const cell = "border:1px solid #bbb;padding:6px;";
      const rows = collections
        .map(
          (c) =>
            `<tr><td style="${cell}">${new Date(c.date).toLocaleString()}</td>` +
            `<td style="${cell}">${c.customer?.name || ""}<br><small style="color:#555">${c.customer?.mobile || ""}</small></td>` +
            `<td style="${cell}text-align:right">${t(c.loanAmount)}</td>` +
            `<td style="${cell}text-align:right">${t(c.savingAmount)}</td>` +
            `<td style="${cell}text-align:right;font-weight:bold">${t(c.loanAmount + c.savingAmount)}</td>` +
            `<td style="${cell}">${c.method || ""}</td>` +
            `<td style="${cell}">${c.staff?.name || "-"}</td>` +
            `<td style="${cell}">${c.note || ""}</td></tr>`
        )
        .join("");
      wrap.innerHTML =
        `<h2 style="margin:0 0 2px;font-size:18px">দৈনিক কালেকশন রিপোর্ট</h2>` +
        `<div style="margin:0 0 10px;font-size:12px">তারিখ: <b>${date}</b> &nbsp;|&nbsp; মোট: <b>${t(total)}</b> &nbsp;|&nbsp; এন্ট্রি: <b>${collections.length}</b></div>` +
        `<table style="border-collapse:collapse;width:100%;font-size:11px"><thead><tr style="background:#eef2ff">` +
        `<th style="${cell}">সময়</th><th style="${cell}">কাস্টমার</th><th style="${cell}">লোন কিস্তি</th>` +
        `<th style="${cell}">সঞ্চয়</th><th style="${cell}">মোট</th><th style="${cell}">মাধ্যম</th>` +
        `<th style="${cell}">অফিসার</th><th style="${cell}">নোট</th></tr></thead><tbody>` +
        (rows || `<tr><td colspan="8" style="${cell}text-align:center">কোনো এন্ট্রি নেই</td></tr>`) +
        `</tbody></table>`;
      document.body.appendChild(wrap);
      const canvas = await html2canvas(wrap, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      document.body.removeChild(wrap);
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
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
      pdf.save(`daily-collection-${date}.pdf`);
    } catch (e: any) {
      setErr("PDF তৈরি হয়নি: " + (e?.message || e));
    } finally {
      setBusyPdf(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-800">🧾 দৈনিক কালেকশন</h1>
        <div className="flex items-center gap-2">
          {typeof navigator !== "undefined" && !navigator.onLine && (
            <span className="badge bg-amber-100 text-amber-700">📴 অফলাইন</span>
          )}
          {pending > 0 && (
            <button onClick={syncQueue} className="btn-ghost text-sm" title="অফলাইনে সংরক্ষিত কালেকশন সিঙ্ক করুন">
              🔄 সিঙ্ক ({pending})
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={() => setBulk(false)} className={`rounded-xl px-4 py-2 text-sm font-semibold border ${!bulk ? "bg-brand-700 text-white border-brand-700" : "bg-white text-slate-600 border-slate-300"}`}>একক এন্ট্রি</button>
        <button type="button" onClick={() => setBulk(true)} className={`rounded-xl px-4 py-2 text-sm font-semibold border ${bulk ? "bg-brand-700 text-white border-brand-700" : "bg-white text-slate-600 border-slate-300"}`}>📦 বাল্ক এন্ট্রি</button>
      </div>

      {!bulk && (
      <form onSubmit={submit} className="card space-y-4">
        <h2 className="font-bold">নতুন কালেকশন এন্ট্রি</h2>
        {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{err}</div>}
        {msg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-3">{msg}</div>}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="label">কাস্টমার *</label>
            <select className="input" required value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })}>
              <option value="">— নির্বাচন করুন —</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.mobile}) {c.totalDue > 0 ? `— বকেয়া ${t(c.totalDue)}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div><label className="label">লোনের কিস্তি (৳)</label>
            <input className="input" type="number" value={form.loanAmount} onChange={(e) => setForm({ ...form, loanAmount: e.target.value })} placeholder="0" /></div>
          <div><label className="label">সঞ্চয় জমা (৳)</label>
            <input className="input" type="number" value={form.savingAmount} onChange={(e) => setForm({ ...form, savingAmount: e.target.value })} placeholder="0" /></div>
          <div><label className="label">মাধ্যম</label>
            <select className="input" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
              <option value="CASH">নগদ</option><option value="BKASH">বিকাশ</option><option value="NAGAD">নগদ</option><option value="BANK">ব্যাংক</option><option value="ONLINE">অনলাইন</option>
            </select></div>
          <div className="lg:col-span-2"><label className="label">নোট</label>
            <input className="input" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} /></div>
          <div><label className="label">📍 লোকেশন (প্রমাণ)</label>
            <div className="flex gap-2">
              <input className="input" readOnly value={form.lat && form.lng ? `${Number(form.lat).toFixed(5)}, ${Number(form.lng).toFixed(5)}` : ""} placeholder="লোকেশন নিন" />
              <button type="button" onClick={grabLocation} className="btn-ghost shrink-0">📍</button>
            </div></div>
          <div><label className="label">📷 প্রমাণ ছবি (ঐচ্ছিক)</label>
            {form.photoUrl && <img src={form.photoUrl} alt="" className="mb-1 h-14 w-14 rounded-lg object-cover border" />}
            <input type="file" accept="image/*" capture="environment" onChange={onProofPhoto} className="text-xs w-full" /></div>
        </div>
        <button className="btn-primary">✅ কালেকশন এন্ট্রি করুন</button>
      </form>
      )}

      {bulk && (
        <form onSubmit={submitBulk} className="card space-y-3">
          <h2 className="font-bold">📦 বাল্ক কালেকশন (একসাথে অনেক এন্ট্রি)</h2>
          {bulkMsg && <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-2">{bulkMsg}</div>}
          <div className="space-y-2">
            {rows.map((r, i) => (
              <div key={i} className="grid grid-cols-12 gap-2 items-end">
                <div className="col-span-12 sm:col-span-4"><select className="input" value={r.customerId} onChange={(e) => setRow(i, { customerId: e.target.value })}><option value="">— কাস্টমার —</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.mobile})</option>)}</select></div>
                <div className="col-span-4 sm:col-span-2"><input className="input" type="number" placeholder="লোন" value={r.loanAmount} onChange={(e) => setRow(i, { loanAmount: e.target.value })} /></div>
                <div className="col-span-4 sm:col-span-2"><input className="input" type="number" placeholder="সঞ্চয়" value={r.savingAmount} onChange={(e) => setRow(i, { savingAmount: e.target.value })} /></div>
                <div className="col-span-3 sm:col-span-3"><input className="input" placeholder="নোট" value={r.note} onChange={(e) => setRow(i, { note: e.target.value })} /></div>
                <div className="col-span-1"><button type="button" onClick={() => setRows((rs) => rs.filter((_, idx) => idx !== i))} className="btn-ghost w-full" title="সরাও">✕</button></div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRows((rs) => [...rs, { customerId: "", loanAmount: "", savingAmount: "", note: "" }])} className="btn-ghost text-sm">+ আরও সারি</button>
            <button className="btn-primary" disabled={bulkBusy}>{bulkBusy ? "সংরক্ষণ হচ্ছে..." : `✅ ${rows.length}টি এন্ট্রি সংরক্ষণ`}</button>
          </div>
          <p className="text-xs text-slate-400">অফলাইনে থাকলে সব এন্ট্রি কিউ-তে যাবে, নেট এলে সিঙ্ক হবে।</p>
        </form>
      )}

      {edit && (
        <div className="card border-amber-300 bg-amber-50 space-y-3">
          <h3 className="font-bold">✏️ কালেকশন এডিট</h3>
          <div className="grid md:grid-cols-4 gap-3">
            <div><label className="label">লোনের কিস্তি (৳)</label>
              <input className="input" type="number" value={edit.loanAmount} onChange={(e) => setEdit({ ...edit, loanAmount: e.target.value })} /></div>
            <div><label className="label">সঞ্চয় জমা (৳)</label>
              <input className="input" type="number" value={edit.savingAmount} onChange={(e) => setEdit({ ...edit, savingAmount: e.target.value })} /></div>
            <div><label className="label">মাধ্যম</label>
              <select className="input" value={edit.method} onChange={(e) => setEdit({ ...edit, method: e.target.value })}>
                <option value="CASH">নগদ</option><option value="BKASH">বিকাশ</option><option value="NAGAD">নগদ</option><option value="BANK">ব্যাংক</option><option value="ONLINE">অনলাইন</option>
              </select></div>
            <div><label className="label">নোট</label>
              <input className="input" value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} /></div>
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" onClick={saveEdit}>💾 সংরক্ষণ</button>
            <button className="btn-ghost" onClick={() => setEdit(null)}>বাতিল</button>
            <button className="btn-danger" onClick={() => del(edit.id)}>🗑 এই এন্ট্রি মুছুন</button>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-bold">কালেকশন রিপোর্ট</h2>
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" className="input w-44" value={date} onChange={(e) => setDate(e.target.value)} />
            <span className="badge bg-brand-100 text-brand-800">মোট: {t(total)}</span>
            <button className="btn-ghost" onClick={downloadPDF} disabled={busyPdf}>📄 {busyPdf ? "তৈরি হচ্ছে..." : "PDF ডাউনলোড"}</button>
            <button type="button" className="btn-ghost" onClick={() => { const NL=String.fromCharCode(10); const esc=(v:any)=>{const s=String(v==null?"":v).replace(/"/g,'""');return /[",]/.test(s)?('"'+s+'"'):s;}; const cols:[string,(r:any)=>string][]=[["সময়",(r)=>new Date(r.date).toLocaleString()],["কাস্টমার",(r)=>r.customer?.name||""],["মোবাইল",(r)=>r.customer?.mobile||""],["লোন কিস্তি",(r)=>String(r.loanAmount)],["সঞ্চয়",(r)=>String(r.savingAmount)],["মোট",(r)=>String(r.loanAmount+r.savingAmount)],["মাধ্যম",(r)=>r.method||""],["অফিসার",(r)=>r.staff?.name||""],["নোট",(r)=>r.note||""]]; const head=cols.map(c=>esc(c[0])).join(","); const body=collections.map(r=>cols.map(c=>esc(c[1](r))).join(",")).join(NL); const blob=new Blob([String.fromCharCode(0xfeff)+head+NL+body],{type:"text/csv;charset=utf-8;"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=`collection-${date}.csv`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url); }}>⬇️ CSV</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th">সময়</th><th className="th">কাস্টমার</th><th className="th">লোন কিস্তি</th><th className="th">সঞ্চয়</th><th className="th">মোট</th><th className="th">মাধ্যম</th><th className="th">অফিসার</th><th className="th">অ্যাকশন</th></tr></thead>
            <tbody>
              {collections.map((c) => (
                <tr key={c.id} className={`border-t border-slate-100 hover:bg-slate-50 ${edit?.id === c.id ? "bg-amber-50" : ""}`}>
                  <td className="td">{new Date(c.date).toLocaleTimeString()}</td>
                  <td className="td font-semibold">{c.customer?.name}<div className="text-xs text-slate-400">{c.customer?.mobile}</div>
                    {(c.photoUrl || c.lat != null) && (
                      <div className="flex items-center gap-1 mt-1">
                        {c.photoUrl && <a href={c.photoUrl} target="_blank" rel="noreferrer"><img src={c.photoUrl} alt="" className="h-8 w-8 rounded object-cover border" /></a>}
                        {c.lat != null && c.lng != null && <a href={`https://www.google.com/maps?q=${c.lat},${c.lng}`} target="_blank" rel="noreferrer" className="text-[10px] text-brand-700 font-semibold">🗺️ ম্যাপ</a>}
                      </div>
                    )}
                  </td>
                  <td className="td text-blue-600">{t(c.loanAmount)}</td>
                  <td className="td text-emerald-600">{t(c.savingAmount)}</td>
                  <td className="td font-bold">{t(c.loanAmount + c.savingAmount)}</td>
                  <td className="td">{c.method}</td>
                  <td className="td">{c.staff?.name || "—"}</td>
                  <td className="td"><button onClick={() => startEdit(c)} className="text-brand-700 font-semibold hover:underline text-sm">✏️ এডিট</button></td>
                </tr>
              ))}
              {collections.length === 0 && <tr><td colSpan={8} className="td text-center py-8 text-slate-400">এই দিনে কোনো কালেকশন নেই</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
