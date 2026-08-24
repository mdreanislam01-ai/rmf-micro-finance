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
  const [tab, setTab] = useState<"otp" | "pin">("otp");
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [otpCode, setOtpCode] = useState("");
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

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    let clean = mobile.trim().replace(/[^\d+]/g, "");
    if (!clean) {
      setStatusMsg({ text: "মোবাইল নম্বর লিখুন", isError: true });
      return;
    }

    if (!clean.startsWith("+880")) {
      if (clean.startsWith("01")) clean = "+88" + clean;
      else if (clean.startsWith("1")) clean = "+880" + clean;
      else if (clean.startsWith("880")) clean = "+" + clean;
      else clean = "+880" + clean;
    }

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
          {
            size: "invisible",
            callback: () => {},
          }
        );
      }

      const result = await signInWithPhoneNumber(
        auth,
        clean,
        recaptchaVerifierRef.current
      );
      setConfirmationResult(result);
      setStatusMsg({
        text: "আপনার মোবাইল নম্বরে ৬ ডিজিটের OTP পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Error:", err);
      let errMsg = err?.message || "OTP পাঠানো যায়নি";
      if (err?.code === "auth/invalid-phone-number") {
        errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      } else if (err?.code === "auth/too-many-requests") {
        errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      } else if (err?.code === "auth/quota-exceeded") {
        errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। পিন নম্বর দিয়ে লগইন করুন।";
      }
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.trim().length < 6) {
      setStatusMsg({ text: "৬ ডিজিটের OTP কোড লিখুন", isError: true });
      return;
    }

    if (!confirmationResult) {
      setStatusMsg({ text: "আগে OTP কোড পাঠান", isError: true });
      return;
    }

    setLoading(true);
    setStatusMsg(null);

    try {
      await confirmationResult.confirm(otpCode.trim());

      // Confirm with server API to establish session cookie
      const res = await fetch("/api/auth/customer/otp-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "সার্ভার লগইন ব্যর্থ হয়েছে");
      }

      setStatusMsg({
        text: `স্বাগতম ${data.name || ""}! ড্যাশবোর্ডে প্রবেশ করানো হচ্ছে...`,
        isError: false,
      });

      setTimeout(() => {
        router.push(next || "/customer");
        router.refresh();
      }, 800);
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
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-6">
      <div className="w-full max-w-sm">
        <div className="text-center text-white mb-8">
          <img
            src="/logo.png"
            alt="RMF Micro Finance"
            className="mx-auto mb-4 h-20 w-20 rounded-2xl object-contain shadow-lg"
          />
          <h1 className="text-2xl font-extrabold">কাস্টমার পোর্টাল</h1>
          <p className="text-brand-100 text-sm">RMF Micro Finance</p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-7 space-y-4">
          {/* Tab Selector */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setTab("otp");
                setStatusMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                tab === "otp"
                  ? "bg-brand-700 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              📱 SMS OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("pin");
                setStatusMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                tab === "pin"
                  ? "bg-brand-700 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              🔑 পিন নম্বর
            </button>
          </div>

          {/* Alert Message */}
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

          {/* 1. OTP Login View */}
          {tab === "otp" ? (
            <div>
              {!confirmationResult ? (
                <form onSubmit={handleSendOTP} className="space-y-4">
                  <div>
                    <label className="label">মোবাইল নম্বর</label>
                    <input
                      className="input"
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      inputMode="numeric"
                      required
                      autoComplete="tel"
                      placeholder="01712345678"
                    />
                  </div>

                  <div id="recaptcha-container"></div>

                  <button
                    className="btn-primary w-full"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? "SMS পাঠানো হচ্ছে..." : "ফ্রি OTP পাঠান"}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOTP} className="space-y-4">
                  <div>
                    <label className="label">
                      মোবাইলে পাঠানো ৬ সংখ্যার কোড
                    </label>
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
                    {loading ? "যাচাই হচ্ছে..." : "OTP যাচাই করে লগইন"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationResult(null);
                      setOtpCode("");
                    }}
                    className="w-full text-center text-xs text-slate-500 hover:text-brand-700 py-1"
                  >
                    ← অন্য নম্বরে আবার পাঠান
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* 2. Standard PIN Login View */
            <form action="/api/auth/customer/login" method="POST" onSubmit={async (e) => {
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
            }} className="space-y-4">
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
                <label className="label">পিন নম্বর</label>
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
              <button className="btn-primary w-full" type="submit" disabled={loading}>
                {loading ? "লগইন হচ্ছে..." : "লগইন করুন"}
              </button>
            </form>
          )}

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

          <p className="text-xs text-slate-400 text-center">
            মোবাইল নম্বর ও পিন পেতে অফিসে যোগাযোগ করুন
          </p>
        </div>

        <p className="text-center text-white/70 text-[11px] mt-3">
          SSL সুরক্ষিত • Firebase SMS OTP দ্বারা ভেরিফাইড
        </p>
      </div>
    </main>
  );
}
