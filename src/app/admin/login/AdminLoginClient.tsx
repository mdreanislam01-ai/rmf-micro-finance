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

export default function AdminLoginClient({
  initialError,
  next,
}: {
  initialError?: string;
  next?: string;
}) {
  const router = useRouter();
  const [view, setView] = useState<"login" | "register">("login");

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

  useEffect(() => {
    try {
      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      const auth = getAuth(app);

      if (!recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current = new RecaptchaVerifier(
          auth,
          "admin-recaptcha-container",
          { size: "invisible", callback: () => {} }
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

  // 1. Handle Login (Email / Mobile / Staff ID + Password)
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: identifier, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
      }

      router.push(next || "/admin");
      router.refresh();
    } catch (err: any) {
      setStatusMsg({ text: err.message, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Officer Registration - Send SMS OTP
  const handleSendOfficerOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!name.trim()) {
      setStatusMsg({ text: "আপনার পূর্ণ নাম লিখুন", isError: true });
      return;
    }

    if (!regEmail.trim() || !regEmail.includes("@")) {
      setStatusMsg({ text: "সঠিক জিমেইল / ইমেইল লিখুন", isError: true });
      return;
    }

    const clean = getCleanMobile(phone);
    if (clean.length < 13) {
      setStatusMsg({ text: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন", isError: true });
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
      const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
      const auth = getAuth(app);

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
        text: "আপনার মোবাইল নম্বরে ৬ ডিজিটের OTP পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Error:", err);
      let errMsg = err?.message || "OTP পাঠানো যায়নি";
      if (err?.code === "auth/invalid-phone-number") errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      else if (err?.code === "auth/too-many-requests") errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      else if (err?.code === "auth/quota-exceeded") errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ।";
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // 3. Handle Officer Registration - Verify OTP & Create Officer
  const handleVerifyOfficerOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!otpCode || otpCode.trim().length < 6) {
      setStatusMsg({ text: "৬ ডিজিটের OTP কোড লিখুন", isError: true });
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
          email: regEmail.trim().toLowerCase(),
          phone: phone.trim(),
          password: regPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "অফিসার একাউন্ট তৈরি করা যায়নি");
      }

      setStatusMsg({
        text: "✅ আবেদন জমা হয়েছে! আপনার একাউন্টটি এডমিনের অনুমোদনের অপেক্ষায় রয়েছে (Pending Approval)। এডমিন অনুমোদন দিলে আপনি লগইন করতে পারবেন।",
        isError: false,
      });

      setTimeout(() => {
        setView("login");
        setIdentifier(regEmail.trim());
        setPassword("");
        setOtpSent(false);
      }, 3500);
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
          <h1 className="text-2xl font-extrabold">এডমিন ও অফিসার পোর্টাল</h1>
          <p className="text-brand-100 text-sm">
            {view === "login" ? "RMF Micro Finance" : "মাঠ কর্মকর্তা (Officer) রেজিস্ট্রেশন"}
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-7 space-y-4">
          {/* Alert Box */}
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

          {/* Hidden reCAPTCHA for Admin/Officer */}
          <div id="admin-recaptcha-container"></div>

          {/* ─────────────────────────────────────────────
              VIEW 1: Admin / Officer Login
              ───────────────────────────────────────────── */}
          {view === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="label">জিমেইল / মোবাইল / অফিসার আইডি</label>
                <input
                  className="input"
                  name="email"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  autoComplete="username"
                  placeholder="admin@gmail.com বা 01700000000"
                />
              </div>

              <div>
                <label className="label">পাসওয়ার্ড</label>
                <input
                  className="input"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
              </div>

              <button
                className="btn-primary w-full"
                type="submit"
                disabled={loading}
              >
                {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
              </button>

              {/* Create Officer Account Link at the Bottom (Matching Customer Portal style) */}
              <div className="pt-2 text-center border-t border-slate-100">
                <p className="text-xs text-slate-600 mb-1.5">নতুন মাঠ কর্মকর্তা (Officer)?</p>
                <button
                  type="button"
                  onClick={() => {
                    setView("register");
                    setStatusMsg(null);
                    setOtpSent(false);
                  }}
                  className="w-full py-2.5 rounded-xl border-2 border-brand-700 text-brand-700 hover:bg-brand-50 text-xs font-bold transition"
                >
                  📝 নতুন অফিসার একাউন্ট খুলুন (রেজিস্টার)
                </button>
              </div>

              <div className="flex justify-center text-sm pt-1">
                <Link
                  href="/"
                  className="text-slate-500 hover:text-brand-700 text-xs font-semibold"
                >
                  ← হোম পেজে ফিরে যান
                </Link>
              </div>
            </form>
          ) : (
            /* ─────────────────────────────────────────────
                VIEW 2: Officer Registration with SMS OTP
                ───────────────────────────────────────────── */
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendOfficerOTP} className="space-y-3">
                  <div>
                    <label className="label">অফিসারের পূর্ণ নাম *</label>
                    <input
                      className="input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="আপনার নাম লিখুন"
                    />
                  </div>

                  <div>
                    <label className="label">জিমেইল / ইমেইল *</label>
                    <input
                      className="input"
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
                      placeholder="officer@gmail.com"
                    />
                  </div>

                  <div>
                    <label className="label">মোবাইল নম্বর (OTP এর জন্য) *</label>
                    <input
                      className="input"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      inputMode="numeric"
                      required
                      placeholder="01700000000"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="label">পাসওয়ার্ড *</label>
                      <input
                        className="input font-bold"
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="label">নিশ্চিত করুন *</label>
                      <input
                        className="input font-bold"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <p className="text-[11px] text-amber-800 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                    ℹ️ রেজিস্ট্রেশনের পর এডমিন অনুমোদন প্রদান করলে আপনি এই আইডি দিয়ে লগইন করতে পারবেন।
                  </p>

                  <button
                    className="btn-primary w-full"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "SMS পাঠানো হচ্ছে..." : "📱 SMS OTP পাঠিয়ে আবেদন করুন"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOfficerOTP} className="space-y-4">
                  <div className="text-center">
                    <p className="text-xs text-slate-600">
                      <strong>{phone}</strong> নম্বরে পাঠানো ৬ সংখ্যার OTP কোডটি লিখুন:
                    </p>
                  </div>

                  <div>
                    <label className="label">৬ সংখ্যার OTP কোড</label>
                    <input
                      className="input text-center text-2xl tracking-[0.4em] font-bold"
                      type="number"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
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
                    {loading ? "যাচাই হচ্ছে..." : "✓ ভেরিফাই ও আবেদন জমা দিন"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpCode("");
                    }}
                    className="w-full text-center text-xs text-slate-500 hover:text-brand-700 py-1"
                  >
                    ← তথ্য পরিবর্তন বা পুনরায় OTP পাঠান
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
        </div>

        <p className="text-center text-white/70 text-[11px] mt-3">
          SSL সুরক্ষিত • শুধুমাত্র অনুমোদিত কর্মী ও এডমিনদের জন্য
        </p>
      </div>
    </main>
  );
}
