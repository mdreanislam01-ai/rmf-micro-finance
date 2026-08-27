"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";

type State = "loading" | "success" | "failed" | "pending";

function Result() {
  const params = useSearchParams();
  const pid = params.get("pid");
  const [state, setState] = useState<State>("loading");
  const [msg, setMsg] = useState("");
  const tries = useRef(0);
  const timer = useRef<any>(null);

  async function check() {
    if (!pid) { setState("failed"); setMsg(t("পেমেন্ট তথ্য পাওয়া যায়নি।")); return; }
    try {
      const res = await fetch("/api/customer/pay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId: pid }),
      });
      const d = await res.json();
      if (res.ok && d.success) {
        setState("success");
        return;
      }
      if (res.ok && d.pending) {
        setState("pending");
        if (tries.current < 20) {
          tries.current += 1;
          timer.current = setTimeout(check, 3000);
        } else {
          setMsg(t("এখনো যাচাই চলছে। Send Money ও Transaction ID দেওয়া হয়ে থাকলে কিছুক্ষণ পর ‘আবার চেক করুন’ চাপুন, অথবা ড্যাশবোর্ডে পরে দেখুন।"));
        }
        return;
      }
      // error response (rejected/expired/cancelled/…)
      setState("failed");
      setMsg(d.error || "পেমেন্ট যাচাই ব্যর্থ।");
    } catch (e: any) {
      setState("failed");
      setMsg(e.message || "নেটওয়ার্ক সমস্যা।");
    }
  }

  useEffect(() => {
    check();
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pid]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="card text-center max-w-sm w-full">
        {state === "loading" && <>⏳<div className="font-bold mt-2">{t("পেমেন্ট যাচাই করা হচ্ছে...")}</div></>}
        {state === "pending" && (
          <>
            <div className="text-4xl animate-pulse">🔄</div>
            <div className="font-extrabold text-lg mt-2 text-amber-600">{t("যাচাই চলছে...")}</div>
            <p className="text-sm text-slate-500 mt-1">
              {msg || "Send Money করে Transaction ID দিয়ে থাকলে SPV কয়েক সেকেন্ডের মধ্যে নিশ্চিত করবে। এই পেজ খোলা রাখুন।"}
            </p>
            <button onClick={() => { tries.current = 0; setState("loading"); check(); }} className="btn-ghost mt-4">{t("আবার চেক করুন")}</button>
          </>
        )}
        {state === "success" && (
          <>
            <div className="text-5xl">✅</div>
            <div className="font-extrabold text-lg mt-2 text-emerald-700">{t("পেমেন্ট সফল!")}</div>
            <p className="text-sm text-slate-500 mt-1">{t("আপনার একাউন্ট স্বয়ংক্রিয়ভাবে আপডেট হয়েছে।")}</p>
            <Link href="/customer" className="btn-primary w-full mt-4">{t("ড্যাশবোর্ডে ফিরুন")}</Link>
          </>
        )}
        {state === "failed" && (
          <>
            <div className="text-5xl">❌</div>
            <div className="font-extrabold text-lg mt-2 text-red-600">{t("পেমেন্ট ব্যর্থ")}</div>
            <p className="text-sm text-slate-500 mt-1">{msg}</p>
            <div className="flex gap-2 mt-4">
              <Link href="/customer/pay" className="btn-primary flex-1">{t("আবার চেষ্টা করুন")}</Link>
              <button onClick={() => { tries.current = 0; setState("loading"); check(); }} className="btn-ghost flex-1">{t("পুনরায় যাচাই")}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PayResultPage() {
  return (
    <Suspense fallback={<div className="card text-center">{t("লোড হচ্ছে...")}</div>}>
      <Result />
    </Suspense>
  );
}
