"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [info, setInfo] = useState<any>({
    companyName: "RMF Micro Finance",
    title: "সহজ সেবা | নিরাপদ সংস্থা | উন্নত ভবিষ্যৎ",
    phone: "09649997742",
    email: "admin@rmfbd.online",
    address: "ঢাকা, বাংলাদেশ",
  });
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/session").then((r) => r.json()).then((d) => setSession(d.session)).catch(() => {});
    fetch("/api/public/about").then((r) => r.json()).then((d) => {
      if (d.about) setInfo(d.about);
    }).catch(() => {});
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ about: info }),
      });
      if (res.ok) setMsg("✅ সেটিংস সংরক্ষিত হয়েছে");
    } catch {
      setMsg("⚠️ সংরক্ষণ করা যায়নি");
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      {/* Header matching Screen 14 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">সেটিংস</h1>
            <p className="text-xs text-[#789089]">সিস্টেম কনফিগারেশন ও প্রোফাইল</p>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold">
          {msg}
        </div>
      )}

      {/* Settings Navigation Menu matching Screen 14 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]">
          <div className="flex items-center gap-3">
            <span className="text-xl">👤</span>
            <div>
              <strong className="block text-xs font-extrabold text-[#17352d]">প্রোফাইল সেটিংস</strong>
              <small className="text-[10px] text-[#789089]">{session?.name || "অ্যাডমিন"} ({session?.email || "admin@rmfbd.online"})</small>
            </div>
          </div>
          <span className="text-sm text-[#789089]">›</span>
        </div>

        <Link
          href="/admin/backup"
          className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:bg-[#eaf8f2] transition"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">💾</span>
            <div>
              <strong className="block text-xs font-extrabold text-[#17352d]">ডেটা ব্যাকআপ ও এক্সপোর্ট</strong>
              <small className="text-[10px] text-[#789089]">ডাটাবেজ ব্যাকআপ ও এক্সপোর্ট ফাইল</small>
            </div>
          </div>
          <span className="text-sm text-[#789089]">›</span>
        </Link>

        <Link
          href="/admin/audit"
          className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:bg-[#eaf8f2] transition"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">📜</span>
            <div>
              <strong className="block text-xs font-extrabold text-[#17352d]">অডিট ও অ্যাক্টিভিটি লগ</strong>
              <small className="text-[10px] text-[#789089]">ব্যবহারকারীদের কার্যক্রমের ইতিহাস</small>
            </div>
          </div>
          <span className="text-sm text-[#789089]">›</span>
        </Link>

        <button
          onClick={logout}
          className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#fff0f0] border border-[#ffd5d5] text-[#b82e2e] hover:bg-[#fee2e2] transition text-left"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">🚪</span>
            <div>
              <strong className="block text-xs font-extrabold">লগআউট</strong>
              <small className="text-[10px] text-[#913b3b]">বর্তমান সেশন বন্ধ করুন</small>
            </div>
          </div>
          <span className="text-sm">›</span>
        </button>
      </div>

      {/* Organization Info Form */}
      <form onSubmit={saveSettings} className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          প্রতিষ্ঠান তথ্য সম্পাদনা
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">প্রতিষ্ঠানের নাম</label>
            <input
              className="input"
              value={info.companyName || ""}
              onChange={(e) => setInfo({ ...info, companyName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">স্লোগান</label>
            <input
              className="input"
              value={info.title || ""}
              onChange={(e) => setInfo({ ...info, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">হটলাইন / ফোন</label>
            <input
              className="input"
              value={info.phone || ""}
              onChange={(e) => setInfo({ ...info, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">ইমেইল</label>
            <input
              className="input"
              value={info.email || ""}
              onChange={(e) => setInfo({ ...info, email: e.target.value })}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="btn-primary w-full py-3 rounded-xl text-xs font-bold mt-2"
        >
          {saving ? "সংরক্ষণ হচ্ছে..." : "✓ তথ্য সংরক্ষণ করুন"}
        </button>
      </form>
    </div>
  );
}
