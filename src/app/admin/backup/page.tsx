"use client";
import { useEffect, useState } from "react";

export default function BackupPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = () => {
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
    fetch("/api/admin/loans").then((r) => r.json()).then((d) => setLoans(d.loans || []));
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => setSettings(d.settings || {}));
  };
  useEffect(() => {
    load();
  }, []);

  function downloadJson() {
    const data = { exportedAt: new Date().toISOString(), app: "RMF Micro Finance", settings, customers, loans };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rmf-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMsg("✅ JSON ব্যাকআপ ডাউনলোড হয়েছে");
  }

  async function downloadExcel() {
    setErr("");
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();
      const custRows = customers.map((c: any) => ({
        নাম: c.name, মোবাইল: c.mobile, এনআইডি: c.nid || "", অভিভাবক: c.guardian || "", ঠিকানা: c.address || "",
        এলাকা: c.area || "", সক্রিয়লোন: c.activeLoans, বকেয়া: Math.round(c.totalDue || 0), সঞ্চয়: Math.round(c.savingBalance || 0),
        স্ট্যাটাস: c.isActive ? "সক্রিয়" : "নিষ্ক্রিয়",
      }));
      const loanRows = loans.map((l: any) => ({
        কাস্টমার: l.customer?.name || "", মোবাইল: l.customer?.mobile || "", মূললোন: l.principal,
        প্রাপ্য: l.totalReceivable, পরিশোধিত: Math.round(l.paid || 0), বকেয়া: Math.round(l.due || 0),
        কিস্তি: l.installmentAmount, কিস্তিসংখ্যা: l.installmentCount, স্ট্যাটাস: l.status,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(custRows), "Customers");
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(loanRows), "Loans");
      XLSX.writeFile(wb, `rmf-export-${new Date().toISOString().slice(0, 10)}.xlsx`);
      setMsg("✅ Excel এক্সপোর্ট হয়েছে");
    } catch (e: any) {
      setErr("Excel তৈরি হয়নি: " + (e?.message || e));
    }
  }

  async function restoreSettings(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr(""); setMsg("");
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const s = data.settings;
      if (!s || typeof s !== "object") throw new Error("ফাইলে settings পাওয়া যায়নি");
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setMsg("✅ সেটিংস রিস্টোর হয়েছে (কাস্টমার/লোন ডাটা সুরক্ষিত রাখার জন্য স্বয়ংক্রিয় রিস্টোর করা হয়নি)");
      load();
    } catch (ex: any) {
      setErr("রিস্টোর ব্যর্থ: " + (ex?.message || ex));
    }
    e.target.value = "";
  }

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-800">💾 ব্যাকআপ ও এক্সপোর্ট</h1>
      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      <div className="grid md:grid-cols-3 gap-3">
        <div className="card"><div className="text-xs font-bold text-slate-500">কাস্টমার</div><div className="text-2xl font-extrabold">{customers.length}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">লোন</div><div className="text-2xl font-extrabold">{loans.length}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">সেটিংস কী</div><div className="text-2xl font-extrabold">{Object.keys(settings).length}</div></div>
      </div>

      <div className="card space-y-3">
        <h2 className="font-bold">ডাউনলোড</h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={downloadJson} className="btn-primary text-sm">⬇️ পূর্ণ JSON ব্যাকআপ</button>
          <button onClick={downloadExcel} className="btn-ghost text-sm">📊 Excel (Customers + Loans)</button>
        </div>
        <p className="text-xs text-slate-400">JSON ফাইলে কাস্টমার + লোন + সেটিংস থাকে। নিরাপদ স্থানে সংরক্ষণ করুন।</p>
      </div>

      <div className="card space-y-3">
        <h2 className="font-bold">রিস্টোর (সেটিংস)</h2>
        <input type="file" accept="application/json,.json" onChange={restoreSettings} className="text-sm w-full" />
        <p className="text-xs text-slate-400">ব্যাকআপ JSON থেকে <b>সেটিংস</b> পুনরুদ্ধার হবে। কাস্টমার/লোনের আর্থিক ডাটা নিরাপত্তার জন্য স্বয়ংক্রিয় রিস্টোর করা হয় না — প্রয়োজনে ব্যাকআপ ফাইলটি সংরক্ষণ করে রাখুন।</p>
      </div>
    </div>
  );
}
