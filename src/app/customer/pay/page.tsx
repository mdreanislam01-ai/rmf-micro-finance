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
      if (!res.ok || !d.paymentUrl) throw new Error(d.error || "পেমেন্ট শুরু হয়নি");
      window.location.href = d.paymentUrl; // SPV checkout (Send Money + Transaction ID)
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  const t = (n: number) => "৳ " + (n || 0).toLocaleString();
  if (!data) return <div className="card text-slate-400">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-slate-800">💳 অনলাইন পেমেন্ট</h1>

      <div className="grid grid-cols-2 gap-3">
        <div className="card"><div className="text-xs font-bold text-slate-500">লোন বকেয়া</div><div className="text-xl font-extrabold text-red-600">{t(data.totalDue)}</div></div>
        <div className="card"><div className="text-xs font-bold text-slate-500">সঞ্চয় ব্যালেন্স</div><div className="text-xl font-extrabold text-emerald-600">{t(data.savingBalance)}</div></div>
      </div>

      <form onSubmit={pay} className="card space-y-4">
        {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{err}</div>}

        <div>
          <label className="label">পেমেন্টের উদ্দেশ্য</label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setPurpose("LOAN_INSTALLMENT")}
              className={`rounded-xl border-2 p-3 text-sm font-bold ${purpose === "LOAN_INSTALLMENT" ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-200 text-slate-500"}`}>
              📄 লোনের কিস্তি
            </button>
            <button type="button" onClick={() => setPurpose("SAVING_DEPOSIT")}
              className={`rounded-xl border-2 p-3 text-sm font-bold ${purpose === "SAVING_DEPOSIT" ? "border-brand-600 bg-brand-50 text-brand-800" : "border-slate-200 text-slate-500"}`}>
              🏦 সঞ্চয়ে জমা
            </button>
          </div>
        </div>

        <div>
          <label className="label">পরিমাণ (৳)</label>
          <input className="input text-lg font-bold" type="number" required min={10} value={amount} onChange={(e) => setAmount(e.target.value)} />
          {purpose === "LOAN_INSTALLMENT" && data.totalDue > 0 && (
            <button type="button" className="text-xs text-brand-700 font-semibold mt-1 underline" onClick={() => setAmount(String(data.totalDue))}>
              সম্পূর্ণ বকেয়া ({t(data.totalDue)}) দিন
            </button>
          )}
        </div>

        <div className="rounded-xl bg-sky-50 border border-sky-200 text-sky-800 text-sm p-3 leading-relaxed">
          <b>পেমেন্ট যেভাবে হবে:</b> “পেমেন্ট করুন” চাপলে সুরক্ষিত checkout পেজে আমাদের <b>বিকাশ / নগদ / রকেট</b> নম্বর ও পরিমাণ দেখাবে। সেখানে আপনার অ্যাপ থেকে <b>Send Money</b> করে প্রাপ্ত <b>Transaction ID</b> টি দিলে পেমেন্ট অটোমেটিক যাচাই হয়ে যাবে এবং একাউন্টে আপডেট হবে।
        </div>

        <button className="btn-primary w-full text-base py-3.5" disabled={busy}>
          {busy ? "checkout-এ যাচ্ছি..." : `🔒 ${t(Number(amount) || 0)} পেমেন্ট করুন`}
        </button>
      </form>

      {info?.paymentQr && (info.paymentQr.bkash || info.paymentQr.nagad || info.paymentQr.whatsapp) && (
        <section>
          <h2 className="font-bold text-slate-700 mb-2">📲 QR স্ক্যান করে পেমেন্ট করুন</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {info.paymentQr.bkash && (
              <div className="card text-center">
                <div className="text-sm font-bold text-pink-600 mb-1">বিকাশ</div>
                <img src={info.paymentQr.bkash} alt="bKash QR" className="mx-auto max-h-44 rounded-lg bg-white p-1 border" />
              </div>
            )}
            {info.paymentQr.nagad && (
              <div className="card text-center">
                <div className="text-sm font-bold text-orange-600 mb-1">নগদ</div>
                <img src={info.paymentQr.nagad} alt="Nagad QR" className="mx-auto max-h-44 rounded-lg bg-white p-1 border" />
              </div>
            )}
            {info.paymentQr.whatsapp && (
              <div className="card text-center">
                <div className="text-sm font-bold text-green-600 mb-1">WhatsApp</div>
                <img src={info.paymentQr.whatsapp} alt="WhatsApp QR" className="mx-auto max-h-44 rounded-lg bg-white p-1 border" />
              </div>
            )}
          </div>
          {info.whatsapp && (
            <a href={waLink(info.whatsapp, `আসসালামু আলাইকুম, আমি ${data.profile?.name || ""}। আমি ৳${amount || 0} পেমেন্ট করতে চাই।`)} target="_blank" rel="noreferrer" className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-green-500 text-white py-3 font-bold hover:bg-green-600">
              💬 WhatsApp-এ পেমেন্ট জানান
            </a>
          )}
          <p className="text-xs text-slate-400 mt-2 text-center">QR স্ক্যান করে Send Money করার পর Transaction ID টি উপরের ফর্মে বা WhatsApp-এ জানান।</p>
        </section>
      )}

      {data.onlinePayments?.length > 0 && (
        <section>
          <h2 className="font-bold text-slate-700 mb-2">পেমেন্ট ইতিহাস</h2>
          <div className="card p-0">
            {data.onlinePayments.map((p: any) => (
              <div key={p.id} className="flex justify-between items-center px-4 py-3 border-b border-slate-100 last:border-0 text-sm">
                <div>
                  <b>{p.purpose === "LOAN_INSTALLMENT" ? "লোন কিস্তি" : "সঞ্চয় জমা"}</b>
                  <div className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <b>{t(p.amount)}</b>
                  <div className={`badge ${p.status === "SUCCESS" ? "bg-emerald-100 text-emerald-700" : p.status === "FAILED" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                    {p.status === "SUCCESS" ? "সফল" : p.status === "FAILED" ? "ব্যর্থ" : "অপেক্ষমাণ"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
