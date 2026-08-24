"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/contact";

export default function PayPage() {
  const [data, setData] = useState<any>(null);
  const [purpose, setPurpose] = useState("LOAN_INSTALLMENT");
  const [amount, setAmount] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState<any>(null);

  useEffect(() => {
    fetch("/api/customer/me").then((r) => r.json()).then((d) => {
      setData(d);
      const active = d.loans?.find((l: any) => l.status === "ACTIVE");
      if (active) setAmount(String(Math.ceil(active.installmentAmount || d.totalDue)));
    });
    fetch("/api/public/about").then((r) => r.json()).then((d) => setInfo(d.about)).catch(() => {});
  }, []);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await fetch("/api/customer/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ purpose, amount: Number(amount) }),
      });
      const d = await res.json();
      if (!res.ok || !d.paymentUrl) throw new Error(d.error || "পেমেন্ট শুরু করা যায়নি");
      window.location.href = d.paymentUrl;
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  const t = (n: number) => "৳ " + (n || 0).toLocaleString();
  if (!data) return <div className="card text-slate-400 p-8 text-center">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pb-1">
        <Link
          href="/customer"
          className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
        >
          ←
        </Link>
        <h1 className="text-xl font-black text-[#103c32]">অনলাইন পেমেন্ট</h1>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-[#dceae5] p-3.5 shadow-sm">
          <div className="text-xs font-bold text-[#70827d]">লোন বকেয়া</div>
          <div className="text-xl font-black text-[#b82e2e] mt-1">{t(data.totalDue)}</div>
        </div>
        <div className="bg-white rounded-2xl border border-[#dceae5] p-3.5 shadow-sm">
          <div className="text-xs font-bold text-[#70827d]">সঞ্চয় ব্যালেন্স</div>
          <div className="text-xl font-black text-[#087f5b] mt-1">{t(data.savingBalance)}</div>
        </div>
      </div>

      <form onSubmit={pay} className="bg-white rounded-[24px] border border-[#dceae5] p-5 shadow-sm space-y-4">
        {err && (
          <div className="rounded-xl bg-[#fff0f0] border border-[#fecaca] text-[#b82e2e] text-xs font-bold p-3.5">
            ⚠️ {err}
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[#173b34] mb-1.5">পেমেন্টের উদ্দেশ্য</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPurpose("LOAN_INSTALLMENT")}
              className={`rounded-xl border-2 p-3 text-xs font-extrabold transition ${
                purpose === "LOAN_INSTALLMENT"
                  ? "border-[#087f5b] bg-[#e9f8f1] text-[#087f5b]"
                  : "border-[#dceae5] text-[#70827d] bg-[#f4faf7]"
              }`}
            >
              📄 লোনের কিস্তি
            </button>
            <button
              type="button"
              onClick={() => setPurpose("SAVING_DEPOSIT")}
              className={`rounded-xl border-2 p-3 text-xs font-extrabold transition ${
                purpose === "SAVING_DEPOSIT"
                  ? "border-[#087f5b] bg-[#e9f8f1] text-[#087f5b]"
                  : "border-[#dceae5] text-[#70827d] bg-[#f4faf7]"
              }`}
            >
              🏦 সঞ্চয়ে জমা
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#173b34] mb-1.5">পরিমাণ (৳)</label>
          <input
            className="w-full rounded-xl border border-[#cfe0da] bg-white px-3.5 py-3 text-lg font-black text-[#087f5b] outline-none focus:border-[#087f5b]"
            type="number"
            required
            min={10}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          {purpose === "LOAN_INSTALLMENT" && data.totalDue > 0 && (
            <button
              type="button"
              className="text-xs text-[#087f5b] font-bold mt-1.5 underline block"
              onClick={() => setAmount(String(data.totalDue))}
            >
              সম্পূর্ণ বকেয়া ({t(data.totalDue)}) দিন
            </button>
          )}
        </div>

        <div className="rounded-xl bg-[#e9f8f1] border border-[#bce8d2] text-[#087f5b] text-xs p-3.5 leading-relaxed font-medium">
          <b>পেমেন্ট নিয়মাবলী:</b> “পেমেন্ট করুন” চাপলে বিকাশ / নগদ / রকেটের মাধ্যমে সরাসরি পেমেন্ট সম্পন্ন করতে পারবেন এবং একাউন্টে স্বয়ংক্রিয়ভাবে জমা হয়ে যাবে।
        </div>

        <button
          className="w-full rounded-xl bg-[#087f5b] hover:bg-[#06684b] text-white py-3.5 px-4 font-black text-sm shadow-md transition disabled:opacity-50"
          disabled={busy}
        >
          {busy ? "checkout-এ যাচ্ছি..." : `🔒 ${t(Number(amount) || 0)} পেমেন্ট করুন`}
        </button>
      </form>
    </div>
  );
}
