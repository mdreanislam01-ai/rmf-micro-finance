"use client";
import { t } from "@/lib/i18n";
import { useEffect, useState } from "react";

// Simple client-side hash for the lock PIN (app-lock convenience, not crypto).
function hashPin(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return "p" + h.toString(36);
}

/**
 * App lock (APK only). When enabled in Settings, the app shows a lock screen
 * on launch and tries the device biometric (fingerprint/face); a PIN is the
 * fallback. On the web this renders nothing (lock is device-only).
 */
export default function AppLock() {
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [bioState, setBioState] = useState<"" | "trying" | "unavailable">("");

  useEffect(() => {
    let native = false;
    try {
      // Capacitor global is present only in the native WebView
      native = !!(window as any).Capacitor?.isNativePlatform?.();
    } catch {
      native = false;
    }
    if (!native) return; // no lock on the web
    let enabled = false;
    try {
      enabled = localStorage.getItem("rmf_lock") === "1";
    } catch {
      enabled = false;
    }
    const unlocked = sessionStorage.getItem("rmf_unlocked") === "1";
    if (enabled && !unlocked) setLocked(true);
  }, []);

  function unlock() {
    sessionStorage.setItem("rmf_unlocked", "1");
    setLocked(false);
    setPin("");
    setErr("");
  }

  async function tryBiometric() {
    setErr("");
    setBioState("trying");
    try {
      const mod: any = await import("@aparajita/capacitor-biometric-auth");
      const BiometricAuth = mod.BiometricAuth;
      await BiometricAuth.authenticate({
        reason: t("RMF Micro Finance আনলক করুন"),
        cancelTitle: t("বাতিল"),
      });
      unlock();
    } catch (e: any) {
      const code = e?.code || e?.message || "";
      if (/biometrics are not available|no biometric|not enrolled|biometryNotEnrolled|biometryNotAvailable/i.test(String(code))) {
        setBioState("unavailable");
        setErr(t("বায়োমেট্রিক পাওয়া যায়নি — পিন দিয়ে আনলক করুন।"));
      } else if (/cancel/i.test(String(code))) {
        setErr(t("বাতিল করা হয়েছে।"));
      } else {
        setBioState("unavailable");
        setErr(t("পিন দিয়ে আনলক করুন।"));
      }
    } finally {
      setBioState("");
    }
  }

  function tryPin() {
    let stored = "";
    try {
      stored = localStorage.getItem("rmf_lock_pin") || "";
    } catch {
      stored = "";
    }
    if (stored && hashPin(pin) === stored) unlock();
    else setErr(t("ভুল পিন।"));
  }

  if (!locked) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/95 p-6">
      <div className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl">
        <div className="text-5xl mb-2">🔒</div>
        <h1 className="text-lg font-extrabold text-slate-800">{t("অ্যাপ লক করা আছে")}</h1>
        <p className="text-xs text-slate-500 mt-1">RMF Micro Finance</p>

        <button
          onClick={tryBiometric}
          disabled={bioState === "trying"}
          className="btn-primary w-full mt-5 py-3"
        >
          {bioState === "trying" ? t("যাচাই হচ্ছে...") : t("👆 বায়োমেট্রিক দিয়ে আনলক")}
        </button>

        <div className="my-4 text-xs text-slate-400">{t("অথবা পিন দিন")}</div>
        <div className="flex gap-2">
          <input
            type="password"
            inputMode="numeric"
            className="input text-center tracking-widest"
            placeholder="••••"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <button onClick={tryPin} className="btn-primary shrink-0">{t("আনলক")}</button>
        </div>
        {err && <div className="mt-3 text-sm text-red-600">{err}</div>}
      </div>
    </div>
  );
}
