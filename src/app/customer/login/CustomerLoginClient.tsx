"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAsM_Qb4XYC3eo-TfL-6R_RstGNF1xFff4",
  authDomain: "rmf-micro-finance.firebaseapp.com",
  projectId: "rmf-micro-finance",
  storageBucket: "rmf-micro-finance.firebasestorage.app",
  messagingSenderId: "406015685781",
  appId: "1:406015685781:web:303e0c5febf2fd858979c",
  measurementId: "G-QN5DB51RT1",
};

export default function CustomerLoginClient({
  initialError,
  next,
}: {
  initialError?: string;
  next?: string;
}) {
  const router = useRouter();
  const [view, setView] = useState<"login" | "register" | "forgot">("login");

  // 1. Login State
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");

  // 2. Register State
  const [regName, setRegName] = useState("");
  const [regMobile, setRegMobile] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPin, setRegPin] = useState("");
  const [regConfirmPin, setRegConfirmPin] = useState("");
  const [regAddress, setRegAddress] = useState("");
  const [regOtpCode, setRegOtpCode] = useState("");
  const [regOtpSent, setRegOtpSent] = useState(false);
  const [regConfirmationResult, setRegConfirmationResult] =
    useState<ConfirmationResult | null>(null);

  // 3. Forgot PIN State
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotOtpCode, setForgotOtpCode] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotConfirmationResult, setForgotConfirmationResult] =
    useState<ConfirmationResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    text: string;
    isError: boolean;
  } | null>(initialError ? { text: initialError, isError: true } : null);

  const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);

  useEffect(() => {
    try {
      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      const auth = getAuth(app);

      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          {
            size: "invisible",
            callback: () => {},
          }
        );
      }
    } catch (e) {
      console.error("Firebase init error:", e);
    }
  }, []);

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
  // 1. Standard PIN Login
  // ─────────────────────────────────────────────
  const handlePinLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/auth/customer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, pin }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "ভুল মোবাইল নম্বর অথবা পিন");
      }

      router.push(next || "/customer");
      router.refresh();
    } catch (err: any) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 2. Registration - Step 1: Send SMS OTP
  // ─────────────────────────────────────────────
  const handleSendRegOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!regName.trim()) {
      setStatusMsg({ text: "অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন", isError: true });
      return;
    }

    const clean = getCleanMobile(regMobile);
    if (clean.length < 13) {
      setStatusMsg({ text: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন", isError: true });
      return;
    }

    if (!regPin || regPin.length < 4) {
      setStatusMsg({ text: "পিন কমপক্ষে ৪ সংখ্যার হতে হবে", isError: true });
      return;
    }

    if (regPin !== regConfirmPin) {
      setStatusMsg({ text: "উভয় পিন নম্বর একই হতে হবে", isError: true });
      return;
    }

    setLoading(true);

    try {
      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      const auth = getAuth(app);

      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible", callback: () => {} }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        clean,
        recaptchaVerifierRef.current
      );
      setRegConfirmationResult(result);
      setRegOtpSent(true);
      setStatusMsg({
        text: "আপনার মোবাইল নম্বরে ৬ ডিজিটের OTP পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Error:", err);
      let errMsg = err?.message || "OTP পাঠানো যায়নি";
      if (err?.code === "auth/invalid-phone-number") errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      else if (err?.code === "auth/too-many-requests") errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      else if (err?.code === "auth/quota-exceeded") errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। অফিসে যোগাযোগ করুন।";
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 2. Registration - Step 2: Verify OTP & Create Account
  // ─────────────────────────────────────────────
  const handleVerifyRegOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!regOtpCode || regOtpCode.trim().length < 6) {
      setStatusMsg({ text: "৬ ডিজিটের OTP কোড লিখুন", isError: true });
      return;
    }

    if (!regConfirmationResult) {
      setStatusMsg({ text: "আগে OTP কোড পাঠান", isError: true });
      return;
    }

    setLoading(true);

    try {
      // Verify OTP with Firebase
      await regConfirmationResult.confirm(regOtpCode.trim());

      // Create Customer Account in Database
      const res = await fetch("/api/auth/customer/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          mobile: regMobile.trim(),
          email: regEmail.trim() || undefined,
          pin: regPin.trim(),
          address: regAddress.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "একাউন্ট তৈরি করা যায়নি");
      }

      setStatusMsg({
        text: `স্বাগতম ${data.name || regName}! আপনার একাউন্ট সফলভাবে তৈরি হয়েছে...`,
        isError: false,
      });

      setTimeout(() => {
        router.push(next || "/customer");
        router.refresh();
      }, 1000);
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

  // ─────────────────────────────────────────────
  // 3. Forgot PIN - Step 1: Send SMS OTP
  // ─────────────────────────────────────────────
  const handleSendForgotOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const clean = getCleanMobile(forgotMobile);
    if (clean.length < 13) {
      setStatusMsg({ text: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন", isError: true });
      return;
    }

    setLoading(true);

    try {
      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      const auth = getAuth(app);

      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible", callback: () => {} }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        clean,
        recaptchaVerifierRef.current
      );
      setForgotConfirmationResult(result);
      setForgotOtpSent(true);
      setStatusMsg({
        text: "আপনার মোবাইলে ৬ ডিজিটের OTP পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Error:", err);
      let errMsg = err?.message || "OTP পাঠানো যায়নি";
      if (err?.code === "auth/invalid-phone-number") errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      else if (err?.code === "auth/too-many-requests") errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      else if (err?.code === "auth/quota-exceeded") errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। অফিসে যোগাযোগ করুন।";
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 3. Forgot PIN - Step 2: Verify & Reset PIN
  // ─────────────────────────────────────────────
  const handleResetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!forgotOtpCode || forgotOtpCode.trim().length < 6) {
      setStatusMsg({ text: "৬ ডিজিটের OTP কোড লিখুন", isError: true });
      return;
    }

    if (!newPin || newPin.length < 4) {
      setStatusMsg({ text: "নতুন পিন কমপক্ষে ৪ সংখ্যার হতে হবে", isError: true });
      return;
    }

    if (newPin !== confirmPin) {
      setStatusMsg({ text: "উভয় পিন নম্বর একই হতে হবে", isError: true });
      return;
    }

    if (!forgotConfirmationResult) {
      setStatusMsg({ text: "আগে OTP কোড পাঠান", isError: true });
      return;
    }

    setLoading(true);

    try {
      await forgotConfirmationResult.confirm(forgotOtpCode.trim());

      const res = await fetch("/api/auth/customer/reset-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mobile: forgotMobile,
          newPin: newPin.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "পিন রিসেট ব্যর্থ হয়েছে");
      }

      setStatusMsg({
        text: `পিন সফলভাবে পরিবর্তন হয়েছে! ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে...`,
        isError: false,
      });

      setTimeout(() => {
        router.push(next || "/customer");
        router.refresh();
      }, 1000);
    } catch (err: any) {
      console.error(err);
      setStatusMsg({
        text: err?.message || "ভুল OTP কোড! পুনরায় চেষ্টা করুন।",
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-4 sm:p-6">
      <div className="w-full max-w-sm">
        <div className="text-center text-white mb-6">
          <img
            src="/logo.png"
            alt="RMF Micro Finance"
            className="mx-auto mb-3 h-16 w-16 rounded-2xl object-contain shadow-lg"
          />
          <h1 className="text-2xl font-extrabold">কাস্টমার পোর্টাল</h1>
          <p className="text-brand-100 text-sm">
            {view === "login"
              ? "RMF Micro Finance"
              : view === "register"
              ? "নতুন কাস্টমার রেজিস্ট্রেশন"
              : "পিন রিসেট (Forgot PIN)"}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-7 space-y-4">
          {/* Status Alert Message */}
          {statusMsg && (
            <div
              className={`rounded-xl text-xs px-4 py-3 font-semibold ${
                statusMsg.isError
                  ? "bg-red-50 border border-red-200 text-red-700"
                  : "bg-emerald-50 border border-emerald-200 text-emerald-800"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          {/* Hidden reCAPTCHA container */}
          <div id="recaptcha-container"></div>

          {/* ─────────────────────────────────────────────
              VIEW 1: Standard Mobile + PIN Login
              ───────────────────────────────────────────── */}
          {view === "login" && (
            <form onSubmit={handlePinLogin} className="space-y-4">
              <div>
                <label className="label">মোবাইল নম্বর</label>
                <input
                  className="input"
                  name="mobile"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  inputMode="numeric"
                  required
                  autoComplete="tel"
                  placeholder="01712345678"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="label">পিন নম্বর</label>
                  <button
                    type="button"
                    onClick={() => {
                      setView("forgot");
                      setForgotMobile(mobile || "");
                      setStatusMsg(null);
                      setForgotOtpSent(false);
                      setForgotOtpCode("");
                      setNewPin("");
                      setConfirmPin("");
                    }}
                    className="text-xs font-bold text-brand-700 hover:text-brand-900 transition hover:underline"
                  >
                    পিন ভুলে গেছেন?
                  </button>
                </div>
                <input
                  className="input text-center text-2xl tracking-[0.5em] font-bold"
                  name="pin"
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  inputMode="numeric"
                  maxLength={6}
                  required
                  placeholder="••••"
                />
              </div>

              <button
                className="btn-primary w-full"
                type="submit"
                disabled={loading}
              >
                {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
              </button>

              {/* Create Account Link */}
              <div className="pt-2 text-center border-t border-slate-100">
                <p className="text-xs text-slate-600 mb-1.5">নতুন কাস্টমার?</p>
                <button
                  type="button"
                  onClick={() => {
                    setView("register");
                    setStatusMsg(null);
                    setRegOtpSent(false);
                  }}
                  className="w-full py-2.5 rounded-xl border-2 border-brand-700 text-brand-700 hover:bg-brand-50 text-xs font-bold transition"
                >
                  📝 নতুন একাউন্ট খুলুন (রেজিস্টার)
                </button>
              </div>

              <div className="flex justify-between text-sm pt-2">
                <Link
                  href="/customer/about"
                  className="text-slate-500 hover:text-brand-700"
                >
                  আমাদের সম্পর্কে
                </Link>
                <Link href="/" className="text-slate-500 hover:text-brand-700">
                  ← হোম
                </Link>
              </div>
            </form>
          )}

          {/* ─────────────────────────────────────────────
              VIEW 2: Customer Registration with OTP
              ───────────────────────────────────────────── */}
          {view === "register" && (
            <div className="space-y-4">
              {!regOtpSent ? (
                <form onSubmit={handleSendRegOTP} className="space-y-3">
                  <div>
                    <label className="label">পূর্ণ নাম *</label>
                    <input
                      className="input"
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                      placeholder="আপনার নাম লিখুন"
                    />
                  </div>

                  <div>
                    <label className="label">মোবাইল নম্বর *</label>
                    <input
                      className="input"
                      type="tel"
                      value={regMobile}
                      onChange={(e) => setRegMobile(e.target.value)}
                      inputMode="numeric"
                      required
                      autoComplete="tel"
                      placeholder="01700000000"
                    />
                  </div>

                  <div>
                    <label className="label">জিমেইল / ইমেইল (ঐচ্ছিক)</label>
                    <input
                      className="input"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="label">পিন (৪-৬ সংখ্যা) *</label>
                      <input
                        className="input text-center font-bold tracking-widest"
                        type="password"
                        value={regPin}
                        onChange={(e) => setRegPin(e.target.value)}
                        inputMode="numeric"
                        maxLength={6}
                        required
                        placeholder="••••"
                      />
                    </div>
                    <div>
                      <label className="label">পিন নিশ্চিত *</label>
                      <input
                        className="input text-center font-bold tracking-widest"
                        type="password"
                        value={regConfirmPin}
                        onChange={(e) => setRegConfirmPin(e.target.value)}
                        inputMode="numeric"
                        maxLength={6}
                        required
                        placeholder="••••"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="label">ঠিকানা (ঐচ্ছিক)</label>
                    <input
                      className="input"
                      type="text"
                      value={regAddress}
                      onChange={(e) => setRegAddress(e.target.value)}
                      placeholder="গ্রাম/এলাকা, থানা, জেলা"
                    />
                  </div>

                  <button
                    className="btn-primary w-full mt-2"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "SMS পাঠানো হচ্ছে..." : "📱 SMS OTP পাঠিয়ে একাউন্ট খুলুন"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyRegOTP} className="space-y-4">
                  <div className="text-center">
                    <p className="text-xs text-slate-600">
                      <strong>{regMobile}</strong> নম্বরে পাঠানো ৬ সংখ্যার OTP কোডটি লিখুন:
                    </p>
                  </div>

                  <div>
                    <label className="label">৬ সংখ্যার OTP কোড</label>
                    <input
                      className="input text-center text-2xl tracking-[0.4em] font-bold"
                      type="number"
                      value={regOtpCode}
                      onChange={(e) => setRegOtpCode(e.target.value)}
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="••••••"
                      autoFocus
                    />
                  </div>

                  <button
                    className="btn-primary w-full"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "যাচাই হচ্ছে..." : "✓ ভেরিফাই করে একাউন্ট চালু করুন"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRegOtpSent(false);
                      setRegOtpCode("");
                    }}
                    className="w-full text-center text-xs text-slate-500 hover:text-brand-700 py-1"
                  >
                    ← তথ্য সংশোধন বা পুনরায় কোড পাঠান
                  </button>
                </form>
              )}

              <div className="pt-2 text-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setView("login");
                    setStatusMsg(null);
                  }}
                  className="text-xs font-bold text-slate-600 hover:text-brand-700"
                >
                  ← আগে থেকেই একাউন্ট আছে? লগইন করুন
                </button>
              </div>
            </div>
          )}

          {/* ─────────────────────────────────────────────
              VIEW 3: Forgot PIN & Reset via SMS OTP
              ───────────────────────────────────────────── */}
          {view === "forgot" && (
            <div className="space-y-4">
              <div className="text-center pb-1">
                <h2 className="text-sm font-bold text-slate-800">
                  {forgotOtpSent ? "নতুন পিন সেট করুন" : "মোবাইলে OTP কোড পাঠান"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {forgotOtpSent
                    ? "কোড ও নতুন পিন দিয়ে সাবমিট করুন"
                    : "আপনার একাউন্টের মোবাইল নম্বরটি লিখুন"}
                </p>
              </div>

              {!forgotOtpSent ? (
                <form onSubmit={handleSendForgotOTP} className="space-y-4">
                  <div>
                    <label className="label">নিবন্ধিত মোবাইল নম্বর</label>
                    <input
                      className="input"
                      type="tel"
                      value={forgotMobile}
                      onChange={(e) => setForgotMobile(e.target.value)}
                      inputMode="numeric"
                      required
                      autoComplete="tel"
                      placeholder="01712345678"
                    />
                  </div>

                  <button
                    className="btn-primary w-full"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "SMS পাঠানো হচ্ছে..." : "📱 SMS OTP পাঠান"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPin} className="space-y-3">
                  <div>
                    <label className="label">মোবাইলে পাওয়া ৬ সংখ্যার OTP</label>
                    <input
                      className="input text-center text-xl tracking-[0.4em] font-bold"
                      type="number"
                      value={forgotOtpCode}
                      onChange={(e) => setForgotOtpCode(e.target.value)}
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="••••••"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="label">নতুন পিন (৪–৬ সংখ্যা)</label>
                    <input
                      className="input text-center text-xl tracking-[0.3em] font-bold"
                      type="password"
                      value={newPin}
                      onChange={(e) => setNewPin(e.target.value)}
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="••••"
                    />
                  </div>

                  <div>
                    <label className="label">নতুন পিন নিশ্চিত করুন</label>
                    <input
                      className="input text-center text-xl tracking-[0.3em] font-bold"
                      type="password"
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value)}
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="••••"
                    />
                  </div>

                  <button
                    className="btn-primary w-full"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "রিসেট করা হচ্ছে..." : "✓ পিন রিসেট ও লগইন"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForgotOtpSent(false);
                      setForgotOtpCode("");
                    }}
                    className="w-full text-center text-xs text-slate-500 hover:text-brand-700 py-1"
                  >
                    ← আবার কোড পাঠান
                  </button>
                </form>
              )}

              <div className="pt-2 text-center border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setView("login");
                    setStatusMsg(null);
                  }}
                  className="text-xs font-bold text-slate-600 hover:text-brand-700"
                >
                  ← লগইন পেজে ফিরে যান
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-white/70 text-[11px] mt-3">
          SSL সুরক্ষিত • Firebase SMS OTP দ্বারা সংরক্ষিত
        </p>
      </div>
    </main>
  );
}
