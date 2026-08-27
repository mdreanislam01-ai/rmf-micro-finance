"use client";
import { t } from "@/lib/i18n";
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
  const [smsGateway, setSmsGateway] = useState({
    url: "https://api.sms-gate.app",
    user: "-W6I3O",
    pass: "xdnyrooivnzrk2",
    apiKey: "",
    enabled: "true",
  });
  const [testPhone, setTestPhone] = useState("01410047741");
  const [testMsg, setTestMsg] = useState("");
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/session").then((r) => r.json()).then((d) => setSession(d.session)).catch(() => {});
    fetch("/api/public/about").then((r) => r.json()).then((d) => {
      if (d.about) setInfo(d.about);
    }).catch(() => {});
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => {
      if (d.settings) {
        setSmsGateway({
          url: d.settings.sms_gateway_url || "https://api.sms-gate.app",
          user: d.settings.sms_gateway_user || "-W6I3O",
          pass: d.settings.sms_gateway_pass || "xdnyrooivnzrk2",
          apiKey: d.settings.sms_gateway_api_key || "",
          enabled: d.settings.sms_gateway_enabled || "true",
        });
      }
    }).catch(() => {});
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: info.companyName,
          about_title: info.title,
          company_phone: info.phone,
          company_email: info.email,
          company_address: info.address,
          sms_gateway_url: smsGateway.url,
          sms_gateway_user: smsGateway.user,
          sms_gateway_pass: smsGateway.pass,
          sms_gateway_api_key: smsGateway.apiKey,
          sms_gateway_enabled: smsGateway.enabled,
        }),
      });
      if (res.ok) setMsg(t("✅ সেটিংস সফলভাবে সংরক্ষিত হয়েছে"));
      else setMsg(t("⚠️ সংরক্ষণ করা যায়নি"));
    } catch {
      setMsg(t("⚠️ সংরক্ষণ করা যায়নি"));
    } finally {
      setSaving(false);
    }
  }

  async function handleTestSms(e: React.FormEvent) {
    e.preventDefault();
    setTesting(true);
    setTestMsg("");
    try {
      const res = await fetch("/api/admin/sms-gateway/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: testPhone }),
      });
      const data = await res.json();
      if (res.ok) {
        setTestMsg("✅ " + data.message);
      } else {
        setTestMsg("⚠️ " + (data.error || "SMS পাঠানো ব্যর্থ হয়েছে"));
      }
    } catch (e: any) {
      setTestMsg("⚠️ টেস্ট ব্যর্থ: " + e.message);
    } finally {
      setTesting(false);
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
            <h1 className="text-xl font-black text-[#17352d]">{t("সেটিংস")}</h1>
            <p className="text-xs text-[#789089]">{t("সিস্টেম কনফিগারেশন ও প্রোফাইল")}</p>
          </div>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold">
          {msg}
        </div>
      )}

      {/* Free Self-Hosted SMS Gateway Card */}
      <div className="bg-white rounded-3xl border border-[#bce8d2] p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-[#edf3f0]">
          <div className="w-10 h-10 rounded-2xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-xl font-bold">
            📱
          </div>
          <div>
            <h2 className="text-sm font-black text-[#17352d]">{t("ফ্রি Android SMS Gateway কনফিগারেশন")}</h2>
            <p className="text-[11px] text-[#087f55] font-semibold">
              {t("আপনার ফোনের সিম দিয়ে সরাসরি ১০০% ফ্রি SMS ও OTP পাঠানো")}
            </p>
          </div>
        </div>

        <form onSubmit={saveSettings} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">
              Gateway Server Address
            </label>
            <input
              type="text"
              value={smsGateway.url}
              onChange={(e) => setSmsGateway({ ...smsGateway, url: e.target.value })}
              placeholder="https://api.sms-gate.app"
              className="input font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">
                Cloud Username
              </label>
              <input
                type="text"
                value={smsGateway.user}
                onChange={(e) => setSmsGateway({ ...smsGateway, user: e.target.value })}
                placeholder="-W6I3O"
                className="input font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#17352d] mb-1">
                Cloud Password
              </label>
              <input
                type="text"
                value={smsGateway.pass}
                onChange={(e) => setSmsGateway({ ...smsGateway, pass: e.target.value })}
                placeholder="xdnyrooivnzrk2"
                className="input font-mono text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full py-2.5 rounded-xl text-xs font-bold"
          >
            {saving ? t("সংরক্ষণ হচ্ছে...") : t("✓ SMS Gateway সেটিংস সেভ করুন")}
          </button>
        </form>

        {/* Live Test SMS Tool */}
        <div className="pt-3 border-t border-[#edf3f0]">
          <h3 className="text-xs font-black text-[#17352d] mb-2">{t("গেটোয়ে সংযোগ পরীক্ষা (Test SMS)")}</h3>
          <form onSubmit={handleTestSms} className="flex gap-2">
            <input
              type="tel"
              value={testPhone}
              onChange={(e) => setTestPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              required
              className="input flex-1 text-xs font-bold"
            />
            <button
              type="submit"
              disabled={testing || !smsGateway.url}
              className="px-4 py-2 rounded-xl bg-[#17352d] hover:bg-[#0f241f] text-white text-xs font-bold disabled:opacity-50 transition"
            >
              {testing ? t("পাঠানো হচ্ছে...") : t("📨 টেস্ট পাঠান")}
            </button>
          </form>
          {testMsg && (
            <p className="text-xs font-bold mt-2 text-[#087f55] bg-[#eaf8f2] p-2.5 rounded-xl border border-[#bce8d2]">
              {testMsg}
            </p>
          )}
        </div>
      </div>

      {/* Settings Navigation Menu matching Screen 14 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-2">
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]">
          <div className="flex items-center gap-3">
            <span className="text-xl">👤</span>
            <div>
              <strong className="block text-xs font-extrabold text-[#17352d]">{t("প্রোফাইল সেটিংস")}</strong>
              <small className="text-[10px] text-[#789089]">
                {session?.name || "অ্যাডমিন"} ({session?.email || "admin@rmfbd.online"})
              </small>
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
              <strong className="block text-xs font-extrabold text-[#17352d]">{t("ডেটা ব্যাকআপ ও এক্সপোর্ট")}</strong>
              <small className="text-[10px] text-[#789089]">{t("ডাটাবেজ ব্যাকআপ ও এক্সপোর্ট ফাইল")}</small>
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
              <strong className="block text-xs font-extrabold text-[#17352d]">{t("অডিট ও অ্যাক্টিভিটি লগ")}</strong>
              <small className="text-[10px] text-[#789089]">{t("ব্যবহারকারীদের কার্যক্রমের ইতিহাস")}</small>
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
              <strong className="block text-xs font-extrabold">{t("লগআউট")}</strong>
              <small className="text-[10px] text-[#913b3b]">{t("বর্তমান সেশন বন্ধ করুন")}</small>
            </div>
          </div>
          <span className="text-sm">›</span>
        </button>
      </div>

      {/* Organization Info Form */}
      <form onSubmit={saveSettings} className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          {t("প্রতিষ্ঠান তথ্য সম্পাদনা")}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("প্রতিষ্ঠানের নাম")}</label>
            <input
              className="input"
              value={info.companyName || ""}
              onChange={(e) => setInfo({ ...info, companyName: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("স্লোগান")}</label>
            <input
              className="input"
              value={info.title || ""}
              onChange={(e) => setInfo({ ...info, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("হটলাইন / ফোন")}</label>
            <input
              className="input"
              value={info.phone || ""}
              onChange={(e) => setInfo({ ...info, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#17352d] mb-1">{t("ইমেইল")}</label>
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
          {saving ? t("সংরক্ষণ হচ্ছে...") : t("✓ তথ্য সংরক্ষণ করুন")}
        </button>
      </form>
    </div>
  );
}
