"use client";
import { t } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";
import { RMF_LOGIN_REFERENCE_IMAGE } from "@/lib/rmfLoginReference";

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
  apiKey: "AIzaSyAXdGry3AzBGwoKrCJbvgr5bXOSAaHlbYs",
  authDomain: "rmf-micro-finance-34f06.firebaseapp.com",
  projectId: "rmf-micro-finance-34f06",
  storageBucket: "rmf-micro-finance-34f06.firebasestorage.app",
  messagingSenderId: "337330630883",
  appId: "1:337330630883:web:754fa0e1f7c6cf351cd5d6",
  measurementId: "G-FBL5R2PSVL",
};

export default function CustomerLoginClient({
  initialError,
  next,
}: {
  initialError?: string;
  next?: string;
}) {
  const router = useRouter();
  const [view, setView] = useState<"login" | "register" | "forgot" | "otp-login">("login");
  const [showPass, setShowPass] = useState(false);

  // 1. PIN Login State
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");

  // 2. Direct OTP Login State
  const [otpLoginCode, setOtpLoginCode] = useState("");
  const [otpLoginSent, setOtpLoginSent] = useState(false);
  const [otpConfirmationResult, setOtpConfirmationResult] =
    useState<ConfirmationResult | null>(null);

  // 3. Register State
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

  // 4. Forgot PIN State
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
        throw new Error(data.message || "ভুল মোবাইল নম্বর অথবা পাসওয়ার্ড/পিন");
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
  // 2. Direct SMS OTP Login
  // ─────────────────────────────────────────────
    const handleSendLoginOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const clean = getCleanMobile(mobile);
    if (clean.length < 13) {
      setStatusMsg({ text: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)", isError: true });
      return;
    }

    setLoading(true);

    try {
      // 1. Try SMS Gateway first
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, purpose: "LOGIN" }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setOtpLoginSent(true);
        setStatusMsg({
          text: "আপনার মোবাইলে ৬ সংখ্যার OTP কোড পাঠানো হয়েছে!",
          isError: false,
        });
        setLoading(false);
        return;
      }

      // 2. Fallback to Firebase Phone Auth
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
      setOtpConfirmationResult(result);
      setOtpLoginSent(true);
      setStatusMsg({
        text: "আপনার মোবাইলে ৬ সংখ্যার OTP কোড পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Login Error:", err);
      let errMsg = err?.message || "OTP পাঠানো সম্ভব হয়নি";
      if (
        err?.code === "auth/api-key-not-valid" ||
        err?.message?.includes("api-key-not-valid") ||
        err?.code === "auth/billing-not-enabled" ||
        err?.message?.includes("billing-not-enabled") ||
        err?.code === "auth/operation-not-allowed" ||
        err?.message?.includes("operation-not-allowed") ||
        err?.message?.includes("region enabled")
      ) {
        errMsg = "⚠️ SMS গেটওয়ে অথবা পিন দিয়ে লগইন করুন। আপনি নিচের '← পাসওয়ার্ড / পিন দিয়ে লগইন করুন' চেপে সরাসরি তাৎক্ষণিক লগইন করতে পারেন।";
      } else if (err?.code === "auth/invalid-phone-number") {
        errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      } else if (err?.code === "auth/too-many-requests") {
        errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      } else if (err?.code === "auth/quota-exceeded") {
        errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। পিন দিয়ে লগইন করুন।";
      }
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

    const handleVerifyLoginOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!otpLoginCode || otpLoginCode.trim().length < 4) {
      setStatusMsg({ text: "সঠিক OTP কোড লিখুন", isError: true });
      return;
    }

    setLoading(true);

    try {
      // 1. Try SMS Gateway verify endpoint
      const res = await fetch("/api/auth/otp/verify-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, code: otpLoginCode.trim() }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setStatusMsg({ text: `স্বাগতম ${data.name || "গ্রাহক"}! প্রবেশ করা হচ্ছে...`, isError: false });
        setTimeout(() => {
          router.push(next || "/customer");
          router.refresh();
        }, 500);
        return;
      }

      // 2. If Firebase confirmation result exists, verify Firebase
      if (otpConfirmationResult) {
        await otpConfirmationResult.confirm(otpLoginCode.trim());
        const fbRes = await fetch("/api/auth/customer/otp-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mobile }),
        });
        const fbData = await fbRes.json();
        if (!fbRes.ok) throw new Error(fbData.error || "লগইন ব্যর্থ হয়েছে");

        setStatusMsg({ text: "লগইন সফল হয়েছে!", isError: false });
        setTimeout(() => {
          router.push(next || "/customer");
          router.refresh();
        }, 500);
        return;
      }

      throw new Error(data.error || "ভুল OTP কোড! আবার চেষ্টা করুন।");
    } catch (err: any) {
      console.error(err);
      setStatusMsg({ text: err?.message || "ভুল OTP কোড! আবার চেষ্টা করুন।", isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 3. Registration - Step 1: Send SMS OTP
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
      // 1. Try SMS Gateway first
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: regMobile, purpose: "REGISTER" }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setRegOtpSent(true);
        setStatusMsg({
          text: "আপনার মোবাইল নম্বরে ৬ সংখ্যার OTP পাঠানো হয়েছে!",
          isError: false,
        });
        setLoading(false);
        return;
      }

      // 2. Fallback to Firebase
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
        text: "আপনার মোবাইল নম্বরে ৬ সংখ্যার OTP পাঠানো হয়েছে!",
        isError: false,
      });
    } catch (err: any) {
      console.error("SMS OTP Error:", err);
      let errMsg = err?.message || "OTP পাঠানো যায়নি";
      if (
        err?.code === "auth/billing-not-enabled" ||
        err?.message?.includes("billing-not-enabled") ||
        err?.code === "auth/operation-not-allowed" ||
        err?.message?.includes("region enabled") ||
        err?.message?.includes("auth/operation-not-allowed")
      ) {
        errMsg = "⚠️ SMS গেটওয়ে দিয়ে অথবা নিচের '⚡ সরাসরি পিন দিয়ে একাউন্ট খুলুন' বোতামে চাপ দিয়ে তাৎক্ষণিক একাউন্ট খুলুন!";
      } else if (err?.code === "auth/invalid-phone-number") {
        errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      } else if (err?.code === "auth/too-many-requests") {
        errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      } else if (err?.code === "auth/quota-exceeded") {
        errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। অফিসে যোগাযোগ করুন।";
      }
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 3. Registration - Step 2: Verify OTP & Create Account
  // ─────────────────────────────────────────────

  // ─────────────────────────────────────────────
  // Direct Register (Fallback when SMS region is restricted)
  // ─────────────────────────────────────────────
  const handleDirectRegister = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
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
      }, 800);
    } catch (err: any) {
      setStatusMsg({ text: err?.message || "একাউন্ট তৈরি ব্যর্থ হয়েছে", isError: true });
    } finally {
      setLoading(false);
    }
  };

    const handleVerifyRegOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!regOtpCode || regOtpCode.trim().length < 4) {
      setStatusMsg({ text: "সঠিক OTP কোড লিখুন", isError: true });
      return;
    }

    setLoading(true);

    try {
      // 1. Try SMS Gateway verify endpoint
      const res = await fetch("/api/auth/otp/verify-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regName.trim(),
          mobile: regMobile.trim(),
          code: regOtpCode.trim(),
          pin: regPin.trim(),
          email: regEmail.trim() || undefined,
          address: regAddress.trim() || undefined,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setStatusMsg({
          text: `স্বাগতম ${data.name || regName}! আপনার একাউন্ট সফলভাবে তৈরি হয়েছে...`,
          isError: false,
        });
        setTimeout(() => {
          router.push(next || "/customer");
          router.refresh();
        }, 1000);
        return;
      }

      // 2. Try Firebase confirm if available
      if (regConfirmationResult) {
        await regConfirmationResult.confirm(regOtpCode.trim());
        const fbRes = await fetch("/api/auth/customer/register", {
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
        const fbData = await fbRes.json();
        if (!fbRes.ok || !fbData.success) throw new Error(fbData.message || "একাউন্ট তৈরি করা যায়নি");

        setStatusMsg({
          text: `স্বাগতম ${fbData.name || regName}! আপনার একাউন্ট সফলভাবে তৈরি হয়েছে...`,
          isError: false,
        });
        setTimeout(() => {
          router.push(next || "/customer");
          router.refresh();
        }, 1000);
        return;
      }

      throw new Error(data.error || "ভুল OTP কোড! আবার চেষ্টা করুন।");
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
  // 4. Forgot PIN - Step 1: Send SMS OTP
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
      if (err?.code === "auth/billing-not-enabled" || err?.message?.includes("billing-not-enabled") || err?.code === "auth/operation-not-allowed" || err?.message?.includes("region enabled") || err?.message?.includes("auth/operation-not-allowed")) {
        errMsg = "⚠️ Firebase ফ্রি প্ল্যানে সরাসরি ক্যারিয়ার SMS-এ বিলিং সীমাবদ্ধতা থাকে। অনুগ্রহ করে নিচের '⚡ সরাসরি পিন দিয়ে একাউন্ট খুলুন' বোতামে চাপুন — কোনো OTP ছাড়াই তাৎক্ষণিক একাউন্ট চালু হয়ে যাবে!";
      } else if (err?.code === "auth/invalid-phone-number") {
        errMsg = "মোবাইল নম্বরটি সঠিক নয়";
      } else if (err?.code === "auth/too-many-requests") {
        errMsg = "অতিরিক্ত চেষ্টার কারণে সাময়িক ব্লক। কিছুক্ষণ পর চেষ্টা করুন।";
      } else if (err?.code === "auth/quota-exceeded") {
        errMsg = "আজকের ফ্রি এসএমএস কোটা শেষ। অফিসে যোগাযোগ করুন।";
      }
      setStatusMsg({ text: errMsg, isError: true });
    } finally {
      setLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // 4. Forgot PIN - Step 2: Verify & Reset PIN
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
      setStatusMsg({ text: "উভয় পিন একই হতে হবে", isError: true });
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
          mobile: forgotMobile.trim(),
          newPin: newPin.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "পিন রিসেট করা যায়নি");
      }

      setStatusMsg({
        text: "আপনার পিন সফলভাবে পরিবর্তন করা হয়েছে! লগইন করা হচ্ছে...",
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

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4fff9] via-[#e9f8f1] to-[#f4faf7] flex flex-col justify-between py-6 px-4">
      {/* Invisible reCAPTCHA container */}
      <div id="recaptcha-container" />

      {/* Top Bar matching Screen 3 Mockup */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between py-2">
        <Link
          href="/"
          className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b] hover:bg-[#e9f8f1] transition"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <span className="font-extrabold text-lg text-[#103c32]">{t("কাস্টমার লগইন")}</span>
        <LanguageToggle compact />
      </header>

      {/* Reference design — the image itself, with working hotspots over its buttons */}
      <div className="max-w-md w-full mx-auto relative rounded-[28px] overflow-hidden border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)]">
        <img src={RMF_LOGIN_REFERENCE_IMAGE} alt="RMF Micro Finance" className="w-full block" />
        <a href="#rmf-login-form" aria-label="কাস্টমার লগইন" title="কাস্টমার লগইন" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-full" style={{ left: "6.8%", top: "33.7%", width: "43.7%", height: "7.2%" }} />
        <a href="/apply" aria-label="আবেদন করুন" title="আবেদন করুন" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-full" style={{ left: "51.1%", top: "33.7%", width: "44.3%", height: "7.2%" }} />
        <a href="https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA" target="_blank" rel="noreferrer" aria-label="আমাদের অবস্থান" title="আমাদের অবস্থান" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "1.8%", top: "41.7%", width: "24.3%", height: "10.8%" }} />
        <a href="https://www.facebook.com/share/1DVYSmgi59/" target="_blank" rel="noreferrer" aria-label="ফেসবুক পেজ" title="ফেসবুক পেজ" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "26.2%", top: "41.7%", width: "23.7%", height: "10.8%" }} />
        <a href="https://wa.me/8801890047742" target="_blank" rel="noreferrer" aria-label="হোয়াটসঅ্যাপ" title="হোয়াটসঅ্যাপ" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "50.0%", top: "41.7%", width: "23.6%", height: "10.8%" }} />
        <a href="tel:+8801890047742" aria-label="সরাসরি কল করুন 01890047742" title="সরাসরি কল করুন 01890047742" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "73.7%", top: "41.7%", width: "24.8%", height: "10.8%" }} />
        <a href="https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA" target="_blank" rel="noreferrer" aria-label="View on Google Maps" title="View on Google Maps" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-full" style={{ left: "57.6%", top: "89.2%", width: "32.2%", height: "4.3%" }} />
      </div>

      {/* Main Card */}
      <div id="rmf-login-form" className="max-w-md w-full mx-auto bg-white rounded-[28px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-6 sm:p-8 my-auto">
        
        {/* Centered Brand & Title */}
        <div className="text-center mb-6">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[#087f5b] flex items-center justify-center text-white shadow-[0_6px_16px_rgba(8,127,91,.25)] mb-3">
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-black text-[#103c32]">RMF</h1>
          <div className="text-xs font-bold text-[#087f5b] uppercase tracking-wider mb-2">Micro Finance</div>
          <h2 className="text-xl font-extrabold text-[#103c32]">{t("কাস্টমার লগইন")}</h2>
          <p className="text-xs font-semibold text-[#70827d] mt-0.5">{t("আপনার তথ্য দেখতে লগইন করুন")}</p>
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
            VIEW 1: Standard PIN Login (Mockup Screen 3)
            ───────────────────────────────────────────── */}
        {view === "login" && (
          <form onSubmit={handlePinLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("মোবাইল নাম্বার")}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#70827d]">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <input
                  className="w-full rounded-xl border border-[#cfe0da] bg-white pl-11 pr-3.5 py-3 text-sm outline-none transition focus:border-[#087f5b] focus:ring-2 focus:ring-[#087f5b]/15 placeholder:text-slate-400 font-medium"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  required
                  autoComplete="username tel"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("পাসওয়ার্ড / পিন")}</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#70827d]">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  className="w-full rounded-xl border border-[#cfe0da] bg-white pl-11 pr-11 py-3 text-sm outline-none transition focus:border-[#087f5b] focus:ring-2 focus:ring-[#087f5b]/15 placeholder:text-slate-400 font-medium"
                  type={showPass ? "text" : "password"}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder={t("পাসওয়ার্ড লিখুন")}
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
              {loading ? t("লগইন হচ্ছে...") : t("লগইন")}
            </button>

            {/* Sub-actions */}
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setView("forgot");
                  setStatusMsg(null);
                }}
                className="text-xs font-bold text-[#087f5b] hover:underline"
              >
                {t("পাসওয়ার্ড ভুলে গেছেন?")}
              </button>

              <button
                type="button"
                onClick={() => {
                  setView("otp-login");
                  setStatusMsg(null);
                }}
                className="text-xs font-bold text-[#2d7ff9] hover:underline"
              >
                {t("📱 SMS OTP লগইন")}
              </button>
            </div>

            {/* Divider "অথবা" */}
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-[#dceae5]"></div>
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-white px-3 text-[#70827d] font-bold">{t("অথবা")}</span>
              </div>
            </div>

            {/* Register Card Button */}
            <button
              type="button"
              onClick={() => {
                setView("register");
                setStatusMsg(null);
              }}
              className="w-full rounded-xl border border-[#dceae5] hover:border-[#087f5b] bg-[#f4faf7] hover:bg-[#e9f8f1] p-3 text-center transition"
            >
              <div className="flex items-center justify-center gap-2 text-sm font-extrabold text-[#087f5b]">
                <span>👤</span>
                <span>{t("নিবন্ধন করুন")}</span>
              </div>
              <small className="block text-[11px] text-[#70827d] mt-0.5">{t("নতুন হলে এখানে রেজিস্ট্রেশন করুন")}</small>
            </button>
          </form>
        )}

        {/* ─────────────────────────────────────────────
            VIEW 2: SMS OTP Direct Login
            ───────────────────────────────────────────── */}
        {view === "otp-login" && (
          <div className="space-y-4">
            <div className="text-center pb-1">
              <h3 className="text-sm font-extrabold text-[#103c32]">
                {otpLoginSent ? t("OTP কোড যাচাই করুন") : t("মোবাইলে সরাসরি OTP দিয়ে লগইন")}
              </h3>
              <p className="text-xs text-[#70827d] mt-0.5">
                {otpLoginSent
                  ? `${mobile} ${t("নম্বরে পাঠানো ৬ সংখ্যার কোড লিখুন")}`
                  : "আপনার নিবন্ধিত মোবাইল নম্বর দিন"}
              </p>
            </div>

            {!otpLoginSent ? (
              <form onSubmit={handleSendLoginOTP} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("মোবাইল নাম্বার")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-3 text-sm outline-none transition focus:border-[#087f5b] focus:ring-2 focus:ring-[#087f5b]/15 placeholder:text-slate-400 font-medium"
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-sm shadow-md transition"
                >
                  {loading ? t("SMS পাঠানো হচ্ছে...") : t("📱 SMS OTP পাঠান")}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyLoginOTP} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("৬ সংখ্যার OTP কোড")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white py-3 text-center text-2xl tracking-[0.3em] font-extrabold outline-none focus:border-[#087f5b]"
                    type="number"
                    value={otpLoginCode}
                    onChange={(e) => setOtpLoginCode(e.target.value)}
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
                  {loading ? t("যাচাই হচ্ছে...") : t("✓ লগইন নিশ্চিত করুন")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpLoginSent(false);
                    setOtpLoginCode("");
                  }}
                  className="w-full text-center text-xs text-[#70827d] hover:text-[#087f5b]"
                >
                  {t("← নম্বর সংশোধন বা পুনরায় কোড পাঠান")}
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
                {t("← পাসওয়ার্ড / পিন দিয়ে লগইন করুন")}
              </button>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────
            VIEW 3: Register with SMS OTP
            ───────────────────────────────────────────── */}
        {view === "register" && (
          <div className="space-y-4">
            <div className="text-center pb-1">
              <h3 className="text-sm font-extrabold text-[#103c32]">
                {regOtpSent ? t("OTP যাচাই করে একাউন্ট নিশ্চিত করুন") : t("নতুন কাস্টমার নিবন্ধন")}
              </h3>
            </div>

            {!regOtpSent ? (
              <form onSubmit={handleSendRegOTP} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পূর্ণ নাম *")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                    placeholder={t("আপনার নাম লিখুন")}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("মোবাইল নম্বর *")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                    type="tel"
                    value={regMobile}
                    onChange={(e) => setRegMobile(e.target.value)}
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
                    placeholder="example@gmail.com"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পিন (৪-৬ সংখ্যা) *")}</label>
                    <input
                      className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b] text-center font-bold"
                      type="password"
                      value={regPin}
                      onChange={(e) => setRegPin(e.target.value)}
                      maxLength={6}
                      required
                      placeholder="••••"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#173b34] mb-1">{t("পিন নিশ্চিত *")}</label>
                    <input
                      className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b] text-center font-bold"
                      type="password"
                      value={regConfirmPin}
                      onChange={(e) => setRegConfirmPin(e.target.value)}
                      maxLength={6}
                      required
                      placeholder="••••"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("ঠিকানা (ঐচ্ছিক)")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#087f5b]"
                    type="text"
                    value={regAddress}
                    onChange={(e) => setRegAddress(e.target.value)}
                    placeholder={t("গ্রাম/এলাকা, থানা, জেলা")}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3 px-4 font-extrabold text-sm shadow-md transition mt-2 flex items-center justify-center gap-2"
                >
                  <span>📱</span>
                  <span>{loading ? t("SMS পাঠানো হচ্ছে...") : t("SMS OTP পাঠিয়ে একাউন্ট খুলুন")}</span>
                </button>

                <div className="relative my-2">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#dceae5]"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-2 text-[#70827d] font-bold">{t("অথবা দ্রুত রেজিস্ট্রেশন")}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleDirectRegister()}
                  disabled={loading}
                  className="w-full rounded-xl border-2 border-[#087f5b] hover:bg-[#eaf8f2] text-[#087f5b] py-3 px-4 font-extrabold text-sm transition flex items-center justify-center gap-2 shadow-xs"
                >
                  <span>⚡</span>
                  <span>{t("সরাসরি পিন দিয়ে একাউন্ট খুলুন (OTP ছাড়া)")}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyRegOTP} className="space-y-4">
                <div className="text-center">
                  <p className="text-xs text-[#70827d]">
                    <strong>{regMobile}</strong> {t("নম্বরে পাঠানো ৬ সংখ্যার OTP কোড লিখুন:")}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("৬ সংখ্যার OTP কোড")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white py-3 text-center text-2xl tracking-[0.3em] font-extrabold outline-none focus:border-[#087f5b]"
                    type="number"
                    value={regOtpCode}
                    onChange={(e) => setRegOtpCode(e.target.value)}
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
                  {loading ? t("যাচাই হচ্ছে...") : t("✓ ভেরিফাই করে একাউন্ট চালু করুন")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRegOtpSent(false);
                    setRegOtpCode("");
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
                {t("← একাউন্ট আছে? লগইন করুন")}
              </button>
            </div>
          </div>
        )}

        {/* ─────────────────────────────────────────────
            VIEW 4: Forgot PIN & Reset via SMS OTP
            ───────────────────────────────────────────── */}
        {view === "forgot" && (
          <div className="space-y-4">
            <div className="text-center pb-1">
              <h3 className="text-sm font-extrabold text-[#103c32]">
                {forgotOtpSent ? t("নতুন পিন সেট করুন") : t("মোবাইলে OTP কোড পাঠান")}
              </h3>
            </div>

            {!forgotOtpSent ? (
              <form onSubmit={handleSendForgotOTP} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1.5">{t("নিবন্ধিত মোবাইল নম্বর")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-3 text-sm outline-none focus:border-[#087f5b]"
                    type="tel"
                    value={forgotMobile}
                    onChange={(e) => setForgotMobile(e.target.value)}
                    required
                    placeholder="01XXXXXXXXX"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-sm shadow-md transition"
                >
                  {loading ? t("SMS পাঠানো হচ্ছে...") : t("📱 SMS OTP পাঠান")}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPin} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("৬ সংখ্যার OTP কোড")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white py-2.5 text-center text-xl tracking-[0.3em] font-extrabold outline-none focus:border-[#087f5b]"
                    type="number"
                    value={forgotOtpCode}
                    onChange={(e) => setForgotOtpCode(e.target.value)}
                    required
                    placeholder="••••••"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("নতুন পিন (৪–৬ সংখ্যা)")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white py-2.5 text-center text-xl tracking-[0.2em] font-extrabold outline-none focus:border-[#087f5b]"
                    type="password"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    maxLength={6}
                    required
                    placeholder="••••"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#173b34] mb-1">{t("নতুন পিন নিশ্চিত করুন")}</label>
                  <input
                    className="w-full rounded-xl border border-[#cfe0da] bg-white py-2.5 text-center text-xl tracking-[0.2em] font-extrabold outline-none focus:border-[#087f5b]"
                    type="password"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    maxLength={6}
                    required
                    placeholder="••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-extrabold text-sm shadow-md transition"
                >
                  {loading ? t("রিসেট হচ্ছে...") : t("✓ পিন রিসেট ও লগইন")}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgotOtpSent(false);
                    setForgotOtpCode("");
                  }}
                  className="w-full text-center text-xs text-[#70827d] hover:text-[#087f5b]"
                >
                  {t("← আবার কোড পাঠান")}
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

      {/* Contact strip — numbers, address, Facebook, Map */}
      <div className="max-w-md w-full mx-auto mt-4 bg-white rounded-[24px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-5">
        <h3 className="text-sm font-extrabold text-[#103c32] text-center mb-3">{t("যোগাযোগ")}</h3>
        <div className="flex flex-col gap-2.5 text-sm">
          <a href="tel:+8801890047742" className="flex items-center gap-2.5 font-bold text-[#173b34] hover:text-[#087f5b]">
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#e9f8f1] flex items-center justify-center text-[#087f5b]">📞</span>
            01890047742
          </a>
          <a href="tel:+8809649997742" className="flex items-center gap-2.5 font-bold text-[#173b34] hover:text-[#087f5b]">
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#e9f8f1] flex items-center justify-center text-[#087f5b]">📞</span>
            09649997742
          </a>
          <div className="flex items-start gap-2.5 font-bold text-[#173b34]">
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#e9f8f1] flex items-center justify-center text-[#087f5b]">📍</span>
            <span>বশির ভিলা শাপলা সড়ক বাধ ঘাট পটুয়াখালী</span>
          </div>
          <div className="flex gap-2 pt-1">
            <a href="https://www.facebook.com/share/1DVYSmgi59/" target="_blank" rel="noreferrer" className="flex-1 text-center rounded-xl bg-[#1877f2] text-white py-2.5 text-xs font-extrabold">Facebook পেজ</a>
            <a href="https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA" target="_blank" rel="noreferrer" className="flex-1 text-center rounded-xl bg-[#087f5b] text-white py-2.5 text-xs font-extrabold">Google Maps</a>
          </div>
        </div>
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
