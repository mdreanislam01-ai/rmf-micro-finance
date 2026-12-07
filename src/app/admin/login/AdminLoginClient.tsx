"use client";
import { t } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { RecaptchaVerifier, ConfirmationResult } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAXdGry3AzBGwoKrCJbvgr5bXOSAaHlbYs",
  authDomain: "rmf-micro-finance-34f06.firebaseapp.com",
  projectId: "rmf-micro-finance-34f06",
  storageBucket: "rmf-micro-finance-34f06.firebasestorage.app",
  messagingSenderId: "337330630883",
  appId: "1:337330630883:web:754fa0e1f7c6cf351cd5d6",
  measurementId: "G-FBL5R2PSVL",
};

// Firebase is loaded lazily, only when officer OTP registration is used,
// so the admin login form stays light on slow connections.
let firebasePromise: Promise<{
  auth: any;
  RecaptchaVerifier: any;
  signInWithPhoneNumber: any;
}> | null = null;

function loadFirebase() {
  if (!firebasePromise) {
    firebasePromise = (async () => {
      const appMod = await import("firebase/app");
      const authMod = await import("firebase/auth");
      const app = !appMod.getApps().length
        ? appMod.initializeApp(firebaseConfig)
        : appMod.getApp();
      return {
        auth: authMod.getAuth(app),
        RecaptchaVerifier: authMod.RecaptchaVerifier,
        signInWithPhoneNumber: authMod.signInWithPhoneNumber,
      };
    })();
  }
  return firebasePromise;
}

export default function AdminLoginClient({
  initialError,
  next,
}: {
  initialError?: string;
  next?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedRole = searchParams?.get("role") || "admin";

  const [view, setView] = useState<"login" | "register">("login");
  const [showPass, setShowPass] = useState(false);

  // 1. Login State
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  // 2. Officer Registration State
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] =
    useState<ConfirmationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    text: string;
    isError: boolean;
  } | null>(initialError ? { text: initialError, isError: true } : null);

  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  const getCleanMobile = (num: string) => {
    let clean = num.trim().replace(/[^\d+]/g, "");
    if (!clean.startsWith("+880")) {
      if (clean.startsWith("01")) clean = "+88" + clean;
      else if (clean.startsWith("1")) clean = "+880" + clean;
      else if (clean.startsWith("880")) clean = "+" + clean;
      else clean = "+880" + clean;
    }
    return clean;
  };

  // ─────────────────────────────────────────────
  // 1. Handle Admin / Officer Login
  // ─────────────────────────────────────────────
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || data.error || "ভুল ইমেইল/ফোন অথবা পাসওয়ার্ড");
      }

      router.push(next || "/admin");
      router.refresh();
    } catch (err: any) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 2. Handle Officer Register - Send OTP
  // ─────────────────────────────────────────────
  const handleSendRegisterOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!name.trim()) {
      setStatusMsg({ text: "অনুগ্রহ করে আপনার নাম দিন", isError: true });
      return;
    }

    const clean = getCleanMobile(phone);
    if (clean.length < 13) {
      setStatusMsg({ text: "সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন", isError: true });
      return;
    }

    if (!regPassword || regPassword.length < 6) {
      setStatusMsg({ text: "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে", isError: true });
      return;
    }

    if (regPassword !== confirmPassword) {
      setStatusMsg({ text: "উভয় পাসওয়ার্ড একই হতে হবে", isError: true });
      return;
    }

    setLoading(true);

    try {
      const { auth, RecaptchaVerifier, signInWithPhoneNumber } =
        await loadFirebase();

      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          "admin-recaptcha-container",
          { size: "invisible", callback: () => {} }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        clean,
        recaptchaVerifierRef.current
      );
      setConfirmationResult(result);
      setOtpSent(true);
      setStatusMsg({
        text: "আপনার মোবাইল নম্বরে ৬ সংখ্যার OTP কোড পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Error:", err);
      let errMsg = err?.message || "OTP পাঠানো সম্ভব হয়নি";
      if (err?.code === "auth/billing-not-enabled" || err?.message?.includes("billing-not-enabled") || err?.code === "auth/operation-not-allowed" || err?.message?.includes("region enabled") || err?.message?.includes("auth/operation-not-allowed")) {
        errMsg = "⚠️ Firebase ফ্রি প্ল্যানে আন্তর্জাতিক ক্যারিয়ার SMS-এ বিলিং সীমাবদ্ধতা থাকে। আপনি সরাসরি ইমেইল ও পাসওয়ার্ড দিয়ে অ্যাডমিন/অফিসার লগইন করতে পারেন।";
      } else if (err?.code === "auth/invalid-phone-number") {
        errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      } else if (err?.code === "auth/too-many-requests") {
        errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      } else if (err?.code === "auth/quota-exceeded") {
        errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। সরাসরি অ্যাডমিনের সাথে যোগাযোগ করুন।";
      }
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 3. Handle Officer Register - Verify OTP & Create
  // ─────────────────────────────────────────────
  const handleVerifyRegisterOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!otpCode || otpCode.trim().length < 6) {
      setStatusMsg({ text: "৬ সংখ্যার OTP কোড লিখুন", isError: true });
      return;
    }

    if (!confirmationResult) {
      setStatusMsg({ text: "আগে OTP কোড পাঠান", isError: true });
      return;
    }

    setLoading(true);

    try {
      await confirmationResult.confirm(otpCode.trim());

      const res = await fetch("/api/auth/officer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: regEmail.trim() || undefined,
          phone: phone.trim(),
          password: regPassword.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "রেজিস্ট্রেশন সম্পন্ন করা যায়নি");
      }

      setStatusMsg({
        text: "রেজিস্ট্রেশন সফল হয়েছে! অ্যাডমিন অনুমোদনের পর লগইন করতে পারবেন।",
        isError: false,
      });

      setTimeout(() => {
        setView("login");
        setOtpSent(false);
        setOtpCode("");
      }, 2000);
    } catch (err: any) {
      console.error(err);
      setStatusMsg({
        text: err?.message || "ভুল OTP কোড! আবার চেষ্টা করুন।",
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const getRoleTitle = () => {
    if (requestedRole === "field") return t("কালেকশন অফিসার লগইন");
    if (requestedRole === "manager") return t("ম্যানেজার লগইন");
    return t("অ্যাডমিন লগইন");
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4fff9] via-[#e9f8f1] to-[#f4faf7] flex flex-col justify-between py-6 px-4">
      {/* Invisible reCAPTCHA container */}
      <div id="admin-recaptcha-container" />

      {/* Top Bar */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between py-2">
        <Link
          href="/"
          className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b] hover:bg-[#e9f8f1] transition"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <span className="font-extrabold text-lg text-[#103c32]">{getRoleTitle()}</span>
        <LanguageToggle compact />
      </header>

      {/* Main Card */}
      <div className="max-w-md w-full mx-auto bg-white rounded-[28px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-6 sm:p-8 my-auto">
        
        {/* Brand & Role Tag */}
        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#087f5b] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(8,127,91,.25)] mb-3">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black text-[#103c32]">RMF Micro Finance</h1>
          <div className="inline-flex items-center gap-1.5 bg-[#e9f8f1] text-[#087f5b] text-xs font-bold px-3 py-1 rounded-full mt-1">
            <span>🔐</span>
            <span>{getRoleTitle()}</span>
          </div>
        </div>

        {/* Status Alerts */}
        {statusMsg && (
          <div
            className={`p-3.5 rounded-xl text-xs font-bold mb-4 flex items-center gap-2 ${
              statusMsg.isError
                ? "bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e]"
                : "bg-[#e9f8f1] border border-[#bce8d2] text-[#087f5b]"
            }`}
          >
            <span>{statusMsg.isError ? "⚠️" : "✅"}</span>
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* ─────────────────────────────────────────────
            VIEW 1: Standard Staff Login
            ───────────────────────────────────────────── */}
        {view === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("ইমেইল অথবা মোবাইল নম্বর")}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#70827d]">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input
                  className="w-full rounded-xl border border-[#cfe0da] bg-white pl-11 pr-3.5 py-3 text-sm outline-none transition focus:border-[#087f5b] focus:ring-2 focus:ring-[#087f5b]/15 placeholder:text-slate-400 font-medium"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t("admin@gmail.com অথবা 01XXXXXXXXX")}
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("পাসওয়ার্ড")}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#70827d]">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  className="w-full rounded-xl border border-[#cfe0da] bg-white pl-11 pr-11 py-3 text-sm outline-none transition focus:border-[#087f5b] focus:ring-2 focus:ring-[#087f5b]/15 placeholder:text-slate-400 font-medium"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("আপনার পাসওয়ার্ড লিখুন")}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#70827d] hover:text-[#173b34]"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-base shadow-[0_4px_16px_rgba(8,127,91,.25)] transition duration-150 disabled:opacity-50"
            >
              {loading ? t("লগইন হচ্ছে...") : t("লগইন করুন")}
            </button>

            {/* Sub-actions */}
            <div className="pt-2 text-center border-t border-[#edf3f0]">
              <button
                type="button"
                onClick={() => {
                  setView("register");
                  setStatusMsg(null);
                }}
                className="text-xs font-bold text-[#087f5b] hover:underline"
              >
                {t("নতুন অফিসার? রেজিস্ট্রেশনের জন্য আবেদন করুন →")}
              </button>
            </div>
          </form>
        )}

        {/* ─────────────────────────────────────────────
            VIEW 2: Officer Register with SMS OTP
            ───────────────────────────────────────────── */}
        {view === "register" && (
          <div className="space-y-4">
            <div className="text-center pb-1">
              <h3 className="text-sm font-extrabold text-[#103c32]">
                {otpSent ? t("OTP যাচাই করুন") : t("নতুন কালেকশন অফিসার রেজিস্ট্রেশন")}
              </h3>
            </div>

            {!otpSent ? (
              <form onSubmit={handleSendRegisterOTP} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পূর্ণ নাম *")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder={t("আপনার নাম")}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("মোবাইল নম্বর *")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    placeholder="01XXXXXXXXX"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("ইমেইল (ঐচ্ছিক)")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="officer@gmail.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পাসওয়ার্ড *")}</label>
                    <input
                      className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                      placeholder="••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পাসওয়ার্ড নিশ্চিত *")}</label>
                    <input
                      className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      placeholder="••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-sm shadow-md transition mt-2"
                >
                  {loading ? t("SMS পাঠানো হচ্ছে...") : t("📱 SMS OTP পাঠিয়ে আবেদন করুন")}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyRegisterOTP} className="space-y-4">
                <div className="text-center">
                  <p className="text-xs text-[#70827d]">
                    <strong>{phone}</strong> {t("নম্বরে পাঠানো ৬ সংখ্যার OTP কোড লিখুন:")}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("৬ সংখ্যার OTP কোড")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white py-3 text-center text-2xl tracking-[0.3em] font-extrabold outline-none focus:border-[#087f5b]"
                    type="number"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="••••••"
                    required
                    autoFocus
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-sm shadow-md transition"
                >
                  {loading ? t("যাচাই হচ্ছে...") : t("✓ আবেদন নিশ্চিত করুন")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpSent(false);
                    setOtpCode("");
                  }}
                  className="w-full text-center text-xs text-[#70827d] hover:text-[#087f5b]"
                >
                  {t("← সংশোধন বা পুনরায় কোড পাঠান")}
                </button>
              </form>
            )}

            <div className="pt-2 text-center border-t border-[#edf3f0]">
              <button
                type="button"
                onClick={() => {
                  setView("login");
                  setStatusMsg(null);
                }}
                className="text-xs font-bold text-[#087f5b] hover:underline"
              >
                {t("← লগইন পেজে ফিরে যান")}
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Trust Badge at the bottom */}
      <div className="max-w-md w-full mx-auto text-center mt-4">
        <div className="inline-flex items-center gap-2 text-xs font-bold text-[#087f5b] bg-[#e9f8f1] px-4 py-2 rounded-full border border-[#bce8d2]">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span>{t("নিরাপদ, বিশ্বাসযোগ্য, আপনার পাশে")}</span>
        </div>
      </div>
    </main>
  );
}
