"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BackupPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // Google Drive Modal State
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [folderId, setFolderId] = useState("");
  const [autoBackup, setAutoBackup] = useState("true");
  const [savingDrive, setSavingDrive] = useState(false);

  const load = () => {
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
    fetch("/api/admin/loans").then((r) => r.json()).then((d) => setLoans(d.loans || []));
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => {
      const s = d.settings || {};
      setSettings(s);
      setClientId(s.google_drive_client_id || "");
      setClientSecret(s.google_drive_client_secret || "");
      setFolderId(s.google_drive_folder_id || "");
      setAutoBackup(s.google_drive_auto_backup || "true");
    });
  };

  useEffect(() => {
    load();
  }, []);

  function generateBackupData() {
    return {
      exportedAt: new Date().toISOString(),
      app: "RMF Micro Finance",
      totalCustomers: customers.length,
      totalLoans: loans.length,
      settings,
      customers,
      loans,
    };
  }

  function downloadJson() {
    const data = generateBackupData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rmf-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setMsg("✅ পূর্ণ JSON ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে");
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
      setMsg("✅ Excel (Customers + Loans) এক্সপোর্ট সফল হয়েছে");
    } catch (e: any) {
      setErr("Excel তৈরি হয়নি: " + (e?.message || e));
    }
  }

  // Direct Save to Google Drive via Web Share API or Direct Download
  async function saveDirectToDrive() {
    const data = generateBackupData();
    const fileName = `RMF_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const file = new File([blob], fileName, { type: "application/json" });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: "RMF Micro Finance Backup",
          text: "Google Drive-এ ব্যাকআপ ফাইল সংরক্ষণ করুন",
          files: [file],
        });
        setMsg("✅ Google Drive ব্যাকআপ সম্পন্ন হয়েছে");
        setShowDriveModal(false);
        return;
      } catch {
        // User cancelled share
      }
    }

    // Fallback direct download
    downloadJson();
    setShowDriveModal(false);
  }

  // Save Google Cloud OAuth Settings
  async function saveDriveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSavingDrive(true);
    setErr("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          google_drive_client_id: clientId,
          google_drive_client_secret: clientSecret,
          google_drive_folder_id: folderId,
          google_drive_auto_backup: autoBackup,
        }),
      });
      if (!res.ok) throw new Error("সেটিংস সংরক্ষণ করা যায়নি");
      setMsg("✅ Google Drive ক্লাউড সেটিংস সফলভাবে সংরক্ষিত হয়েছে");
      setShowDriveModal(false);
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSavingDrive(false);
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
      setMsg("✅ সেটিংস রিস্টোর হয়েছে");
      load();
    } catch (ex: any) {
      setErr("রিস্টোর ব্যর্থ: " + (ex?.message || ex));
    }
    e.target.value = "";
  }

  return (
    <div className="space-y-4 pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/settings"
            className="w-10 h-10 rounded-2xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55] font-black text-lg shadow-xs hover:bg-[#f6faf8]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">ব্যাকআপ ও এক্সপোর্ট</h1>
            <p className="text-xs text-[#789089]">নিরাপদ ডাটা ব্যাকআপ ও ক্লাউড সিঙ্ক</p>
          </div>
        </div>
      </div>

      {msg && <div className="p-3.5 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2] text-xs font-bold text-[#087f55] animate-in fade-in">{msg}</div>}
      {err && <div className="p-3.5 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-xs font-bold text-[#b82e2e] animate-in fade-in">⚠️ {err}</div>}

      {/* 3 Summary Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-[#789089] block">কাস্টমার</span>
          <strong className="text-lg font-black text-[#17352d] block mt-0.5">{customers.length}</strong>
        </div>
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-[#789089] block">মোট লোন</span>
          <strong className="text-lg font-black text-[#087f55] block mt-0.5">{loans.length}</strong>
        </div>
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-[#789089] block">সেটিংস কী</span>
          <strong className="text-lg font-black text-[#17352d] block mt-0.5">{Object.keys(settings).length}</strong>
        </div>
      </div>

      {/* Google Drive Backup Card matching design */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3.5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#eaf8f2] text-[#087f55] text-xl flex items-center justify-center">
            ☁️
          </div>
          <div>
            <h2 className="text-sm font-black text-[#17352d]">Google Drive ব্যাকআপ</h2>
            <p className="text-[11px] text-[#789089]">আপনার কাস্টমার, লোন, কালেকশন ও সেটিংস নিরাপদে ক্লাউডে ব্যাকআপ করুন।</p>
          </div>
        </div>

        <button
          onClick={() => setShowDriveModal(true)}
          className="w-full btn-primary py-3 rounded-xl text-xs font-black shadow-sm flex items-center justify-center gap-2"
        >
          <span>☁️</span>
          <span>Google Drive ব্যাকআপ ও ক্লাউড সিঙ্ক</span>
        </button>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={downloadJson}
            className="py-2.5 px-3 rounded-xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] text-xs font-bold text-[#087f55] flex items-center justify-center gap-1.5"
          >
            <span>⬇️</span>
            <span>পূর্ণ JSON ব্যাকআপ</span>
          </button>
          <button
            onClick={downloadExcel}
            className="py-2.5 px-3 rounded-xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] text-xs font-bold text-[#17352d] flex items-center justify-center gap-1.5"
          >
            <span>📊</span>
            <span>Excel (Customers + Loans)</span>
          </button>
        </div>

        <div className="p-3 rounded-2xl bg-[#effaf6] border border-[#d4eee5] text-[11px] text-[#52736b] leading-relaxed">
          🔐 Google Drive স্বয়ংক্রিয় দৈনিক ব্যাকআপের মাধ্যমে আপনার সম্পূর্ণ আর্থিক ডাটাবেজ সুরক্ষিত থাকে।
        </div>
      </div>

      {/* Restore Card */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-black text-[#17352d]">রিস্টোর (সেটিংস ব্যাকআপ থেকে)</h2>
        <input
          type="file"
          accept="application/json,.json"
          onChange={restoreSettings}
          className="input text-xs"
        />
        <p className="text-[10px] text-[#789089]">
          ব্যাকআপ JSON থেকে সেটিংস পুনরুদ্ধার হবে। আর্থিক নিরাপত্তা বজায় রাখতে কাস্টমার ও লোন ডাটা সর্বদা এনক্রিপ্ট অবস্থায় সংরক্ষিত থাকে।
        </p>
      </div>

      {/* ─────────────────────────────────────────────
          GOOGLE DRIVE CLOUD MODAL
          ───────────────────────────────────────────── */}
      {showDriveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-[28px] border border-[#dfe9e5] max-w-md w-full p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-[#edf3f0]">
              <div className="flex items-center gap-2">
                <span className="text-2xl">☁️</span>
                <h3 className="font-black text-sm text-[#17352d]">
                  Google Drive ক্লাউড ব্যাকআপ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDriveModal(false)}
                className="w-7 h-7 rounded-full bg-[#f6faf8] text-[#789089] grid place-items-center text-xs font-bold"
              >
                ✕
              </button>
            </div>

            {/* Quick 1-Click Drive Save */}
            <div className="p-4 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2] space-y-2">
              <strong className="text-xs font-black text-[#087f55] block">
                ⚡ ১-ক্লিক মোবাইল Google Drive সেভ
              </strong>
              <p className="text-[11px] text-[#366858] leading-relaxed">
                কোনো জটিল সেটিংস ছাড়াই আপনার ফোনের গুগল ড্রাইভ অ্যাপে সরাসরি ব্যাকআপ ফাইল সংরক্ষণ করুন।
              </p>
              <button
                type="button"
                onClick={saveDirectToDrive}
                className="w-full btn-primary py-2.5 rounded-xl text-xs font-black shadow-xs flex items-center justify-center gap-2"
              >
                <span>💾</span>
                <span>এখনই Google Drive-এ সেভ করুন</span>
              </button>
            </div>

            {/* OAuth 2.0 Cloud Configuration */}
            <form onSubmit={saveDriveSettings} className="space-y-3 pt-1">
              <h4 className="text-xs font-black text-[#17352d]">
                ⚙️ স্বয়ংক্রিয় Google Drive API সংযোগ (ঐচ্ছিক)
              </h4>

              <div>
                <label className="block text-[11px] font-bold text-[#17352d] mb-1">
                  Google Client ID
                </label>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="xxxxx-xxxxx.apps.googleusercontent.com"
                  className="input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#17352d] mb-1">
                  Google Client Secret
                </label>
                <input
                  type="password"
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  placeholder="GOCSPX-xxxxxxxxxxxx"
                  className="input text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#17352d] mb-1">
                  Google Drive Folder ID
                </label>
                <input
                  type="text"
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  placeholder="যেমন: 1A2B3C4D5E6F..."
                  className="input text-xs font-mono"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={savingDrive}
                  className="btn-primary flex-1 py-2.5 rounded-xl text-xs font-bold"
                >
                  {savingDrive ? "সংরক্ষণ হচ্ছে..." : "✓ সেটিংস সংরক্ষণ করুন"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDriveModal(false)}
                  className="btn-outline px-4 py-2.5 rounded-xl text-xs font-bold"
                >
                  বাতিল
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
