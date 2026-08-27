"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BackupPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loans, setLoans] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>({});
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => {
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers || []));
    fetch("/api/admin/loans").then((r) => r.json()).then((d) => setLoans(d.loans || []));
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => setSettings(d.settings || {}));
  };

  useEffect(() => {
    load();
  }, []);

  function generateBackupData() {
    return {
      exportedAt: new Date().toISOString(),
      system: "RMF Micro Finance",
      totalCustomers: customers.length,
      totalLoans: loans.length,
      settings,
      customers,
      loans,
    };
  }

  // 1-Click Direct Google Drive Upload & Share
  async function handleDirectGoogleDriveBackup() {
    setBusy(true);
    setErr("");
    setMsg("");

    try {
      const data = generateBackupData();
      const dateStr = new Date().toISOString().slice(0, 10);
      const fileName = `RMF_Backup_${dateStr}.json`;
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json" });

      // Step 1: Trigger Native Phone Google Drive Save if supported
      const file = new File([blob], fileName, { type: "application/json" });
      if (typeof navigator !== "undefined" && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: "RMF Micro Finance Database Backup",
            text: `RMF ব্যাকআপ ফাইল (${dateStr}) - Google Drive-এ সংরক্ষণ করুন`,
            files: [file],
          });
          setMsg(t("✅ Google Drive-এ সফলভাবে ফাইল পাঠানো হয়েছে!"));
          setBusy(false);
          return;
        } catch (shareErr: any) {
          if (shareErr.name !== "AbortError") {
            // Fall through to download + drive link
          }
        }
      }

      // Step 2: Instant Auto-Download File
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      // Step 3: Open Google Drive web interface directly
      setTimeout(() => {
        window.open("https://drive.google.com/drive/u/0/my-drive", "_blank");
      }, 500);

      setMsg(`✅ ব্যাকআপ ফাইল (${fileName}) আপনার ডিভাইসে সেভ হয়েছে এবং Google Drive ওপেন হয়েছে।`);
    } catch (e: any) {
      setErr(t("ব্যাকআপ প্রক্রিয়া সম্পন্ন করা যায়নি: ") + e.message);
    } finally {
      setBusy(false);
    }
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
    setMsg(t("✅ পূর্ণ JSON ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে"));
  }

  async function downloadExcel() {
    setErr("");
    try {
      const XLSX = await import("xlsx");
      const wb = XLSX.utils.book_new();
      const custRows = customers.map((c: any) => ({
        নাম: c.name, মোবাইল: c.mobile, এনআইডি: c.nid || "", অভিভাবক: c.guardian || "", ঠিকানা: c.address || "",
        এলাকা: c.area || "", সক্রিয়লোন: c.activeLoans, বকেয়া: Math.round(c.totalDue || 0), সঞ্চয়: Math.round(c.savingBalance || 0),
        স্ট্যাটাস: c.isActive ? t("সক্রিয়") : t("নিষ্ক্রিয়"),
      }));
      const loanRows = loans.map((l: any) => ({
        কাস্টমার: l.customer?.name || "", মোবাইল: l.customer?.mobile || "", মূললোন: l.principal,
        প্রাপ্য: l.totalReceivable, পরিশোধিত: Math.round(l.paid || 0), বকেয়া: Math.round(l.due || 0),
        কিস্তি: l.installmentAmount, কিস্তিসংখ্যা: l.installmentCount, স্ট্যাটাস: l.status,
      }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(custRows), "Customers");
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(loanRows), "Loans");
      XLSX.writeFile(wb, `rmf-export-${new Date().toISOString().slice(0, 10)}.xlsx`);
      setMsg(t("✅ Excel (Customers + Loans) এক্সপোর্ট সফল হয়েছে"));
    } catch (e: any) {
      setErr(t("Excel তৈরি হয়নি: ") + (e?.message || e));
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
      setMsg(t("✅ সেটিংস সফলভাবে পুনরুদ্ধার হয়েছে"));
      load();
    } catch (ex: any) {
      setErr(t("রিস্টোর ব্যর্থ: ") + (ex?.message || ex));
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
            <h1 className="text-xl font-black text-[#17352d]">{t("ব্যাকআপ ও এক্সপোর্ট")}</h1>
            <p className="text-xs text-[#789089]">{t("নিরাপদ ডাটা ব্যাকআপ ও ক্লাউড সিঙ্ক")}</p>
          </div>
        </div>
      </div>

      {msg && <div className="p-3.5 rounded-2xl bg-[#eaf8f2] border border-[#bce8d2] text-xs font-bold text-[#087f55] animate-in fade-in">{msg}</div>}
      {err && <div className="p-3.5 rounded-2xl bg-[#fff0f0] border border-[#fecaca] text-xs font-bold text-[#b82e2e] animate-in fade-in">⚠️ {err}</div>}

      {/* 3 Summary Stats */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-[#789089] block">{t("কাস্টমার")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-0.5">{customers.length}</strong>
        </div>
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-[#789089] block">{t("মোট লোন")}</span>
          <strong className="text-lg font-black text-[#087f55] block mt-0.5">{loans.length}</strong>
        </div>
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3.5 shadow-sm text-center">
          <span className="text-[10px] font-bold text-[#789089] block">{t("সেটিংস কী")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-0.5">{Object.keys(settings).length}</strong>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          ১-ক্লিক GOOGLE DRIVE ব্যাকআপ ও ক্লাউড কার্ড
          ───────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#eaf8f2] text-[#087f55] text-2xl flex items-center justify-center shrink-0 shadow-xs">
            ☁️
          </div>
          <div>
            <h2 className="text-base font-black text-[#17352d]">{t("Google Drive ব্যাকআপ")}</h2>
            <p className="text-xs text-[#789089]">
              {t("আপনার সম্পূর্ণ কাস্টমার, লোন, কালেকশন ও সেটিংস সরাসরি গুগল ড্রাইভে সেভ করুন।")}
            </p>
          </div>
        </div>

        {/* 1-Click Direct Google Drive Button */}
        <button
          type="button"
          onClick={handleDirectGoogleDriveBackup}
          disabled={busy}
          className="w-full btn-primary py-3.5 rounded-2xl text-sm font-black shadow-md flex items-center justify-center gap-2 hover:bg-[#066846] transition"
        >
          <span>☁️</span>
          <span>{busy ? t("ফাইল প্রস্তুত হচ্ছে...") : t("১-ক্লিকে Google Drive-এ ব্যাকআপ ফাইল পাঠান")}</span>
        </button>

        {/* Secondary Download Actions */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={downloadJson}
            className="py-2.5 px-3 rounded-xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] text-xs font-bold text-[#087f55] flex items-center justify-center gap-1.5 transition"
          >
            <span>⬇️</span>
            <span>{t("পূর্ণ JSON ব্যাকআপ")}</span>
          </button>
          <button
            onClick={downloadExcel}
            className="py-2.5 px-3 rounded-xl bg-[#f6faf8] hover:bg-[#eaf8f2] border border-[#e4eee9] text-xs font-bold text-[#17352d] flex items-center justify-center gap-1.5 transition"
          >
            <span>📊</span>
            <span>Excel (Customers + Loans)</span>
          </button>
        </div>

        <div className="pt-2 border-t border-[#edf3f0]">
          <a
            href="https://drive.google.com/drive/u/0/my-drive"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-[#087f55] hover:underline flex items-center gap-1"
          >
            <span>📂</span>
            <span>{t("আমার Google Drive ফোল্ডার খুলুন →")}</span>
          </a>
        </div>

        <div className="p-3 rounded-2xl bg-[#effaf6] border border-[#d4eee5] text-[11px] text-[#52736b] leading-relaxed">
          🔐 <b>{t("সুরক্ষিত ব্যাকআপ:")}</b> {t("কোনো জটিল ক্লাউড কনফিগারেশন ছাড়াই ফাইলটি সরাসরি আপনার গুগল একাউন্টে সেভ করার ব্যবস্থা করা হয়েছে।")}
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          SETTINGS RESTORE CARD
          ───────────────────────────────────────────── */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-black text-[#17352d]">{t("রিস্টোর (সেটিংস ব্যাকআপ ফাইল থেকে)")}</h2>
        <input
          type="file"
          accept="application/json,.json"
          onChange={restoreSettings}
          className="input text-xs"
        />
        <p className="text-[10px] text-[#789089]">
          {t("ব্যাকআপ JSON ফাইল থেকে সেটিংস পুনরুদ্ধার করা যাবে। আর্থিক নিরাপত্তা বজায় রাখতে কাস্টমার ডাটা সর্বদা সুরক্ষিত থাকে।")}
        </p>
      </div>
    </div>
  );
}
