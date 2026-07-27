"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn, creditScore, scoreColor } from "@/lib/num";
import { generateReceiptPdf } from "@/lib/reportPdf";
import { waNum, waLink, telLink, fmtBD } from "@/lib/contact";
import { generateStatementPdf } from "@/lib/statementPdf";

function WaIcon({ className = "" }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.057 5.335 5.392 0 11.958 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>);
}
export default function CustomerDashboard() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [openSch, setOpenSch] = useState<string | null>(null);
  const [busyPdf, setBusyPdf] = useState(false);
  const [goal, setGoal] = useState<number>(0);
  useEffect(() => {
    try {
      setGoal(Number(localStorage.getItem("rmf_sav_goal")) || 0);
    } catch {
      /* ignore */
    }
  }, []);
  function setGoalAndSave(v: number) {
    setGoal(v);
    try {
      localStorage.setItem("rmf_sav_goal", String(v));
    } catch {
      /* ignore */
    }
  }

  useEffect(() => {
    fetch("/api/customer/me")
      .then((r) => r.json())
      .then((d) => (d.error ? setErr(d.error) : setData(d)))
      .catch((e) => setErr(e.message));
  }, []);

  const t = (n: number) => { const s = "৳ " + (n || 0).toLocaleString(); return bnOn() ? toBn(s) : s; };
  async function downloadStatement() {
    if (!data) return;
    setBusyPdf(true);
    setErr("");
    try {
      await generateStatementPdf(data);
    } catch (e: any) {
      setErr("স্টেটমেন্ট তৈরি হয়নি: " + (e?.message || e));
    } finally {
      setBusyPdf(false);
    }
  }

  if (err) return <div className="card text-red-600">{err}</div>;
  if (!data) return <div className="card text-slate-400">লোড হচ্ছে...</div>;

  const freqLabel: any = { DAILY: "দৈনিক", WEEKLY: "সাপ্তাহিক", MONTHLY: "মাসিক" };
  const savSeries = (() => { const asc = [...(data.savingTx || [])].reverse(); let b = 0; return asc.map((tx: any) => { b += tx.type === "DEPOSIT" ? tx.amount : -tx.amount; return { d: tx.createdAt, b: Math.max(0, b) }; }); })();
  const savMax = Math.max(1, ...savSeries.map((p: any) => p.b));
  const schedule = (l: any) => { const n = l.installmentCount || 0; const start = new Date(l.startDate); const step = l.frequency === "DAILY" ? 1 : l.frequency === "MONTHLY" ? 30 : 7; const paidCount = Math.min(n, Math.round((l.paid || 0) / (l.installmentAmount || 1))); return Array.from({ length: n }, (_, i) => { const dd = new Date(start); dd.setDate(dd.getDate() + i * step); return { no: i + 1, date: dd, done: i < paidCount }; }); };

  const todayMs = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); })();
  const nowMonth = new Date().getMonth();
  const nowYear = new Date().getFullYear();
  const calDays: Record<number, "due" | "paid"> = {};
  let overdueTotal = 0;
  (data.loans || []).forEach((l: any) => {
    if (l.status !== "ACTIVE") return;
    schedule(l).forEach((r: any) => {
      const d: Date = r.date;
      if (d.getMonth() === nowMonth && d.getFullYear() === nowYear) {
        const day = d.getDate();
        if (r.done) calDays[day] = calDays[day] || "paid";
        else calDays[day] = "due";
      }
      if (!r.done && d.getTime() < todayMs) overdueTotal++;
    });
  });
  const daysInMonth = new Date(nowYear, nowMonth + 1, 0).getDate();
  const regular = overdueTotal === 0;
  const goalPct = goal > 0 ? Math.min(100, (data.savingBalance / goal) * 100) : 0;
  const credit = creditScore(data.loans);

  async function custReceipt(l: any, p: any) {
    const paid = (l.payments || [])
      .filter((x: any) => new Date(x.paidAt).getTime() <= new Date(p.paidAt).getTime())
      .reduce((s: number, x: any) => s + (x.amount || 0), 0);
    await generateReceiptPdf({
      companyName: data.companyName,
      receiptNo: "RCP-" + String(p.id).slice(-6),
      date: p.paidAt,
      customerName: data.profile?.name || "",
      mobile: data.profile?.mobile || "",
      address: data.profile?.address || "",
      loanNo: "#" + String(l.id).slice(-6),
      purpose: l.purpose,
      amount: p.amount,
      method: p.method,
      note: p.note,
      paidAfter: paid,
      totalReceivable: l.totalReceivable,
      dueAfter: Math.max(0, l.totalReceivable - paid),
    });
  }

  const appLabel: Record<string, string> = { PENDING: "অপেক্ষমাণ", REVIEW: "যাচাইরত", APPROVED: "অনুমোদিত", REJECTED: "বাতিল" };
  const appCls: Record<string, string> = { PENDING: "bg-amber-100 text-amber-700", REVIEW: "bg-sky-100 text-sky-700", APPROVED: "bg-emerald-100 text-emerald-700", REJECTED: "bg-red-100 text-red-700" };

  return (
    <div className="space-y-5">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-800 to-brand-600 text-white p-5 shadow">
        <div className="relative z-10 flex items-center gap-3">
          <img src="/logo.png" alt="RMF" className="h-12 w-12 rounded-xl object-contain bg-white/10 p-1" />
          <div>
            <div className="text-sm text-brand-100">স্বাগতম,</div>
            <div className="text-2xl font-extrabold">{data.profile?.name}</div>
            <div className="text-sm text-brand-100 mt-1">📱 {data.profile?.mobile}</div>
            {credit && <span className="inline-block mt-1 rounded-full bg-white/20 px-2 py-0.5 text-xs font-bold text-white">⭐ ক্রেডিট স্কোর {credit.score}</span>}
          </div>
        </div>
        <svg className="pointer-events-none absolute -right-3 -bottom-3 h-28 w-28 text-white/10" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">
          <ellipse cx="50" cy="28" rx="30" ry="9" /><rect x="20" y="28" width="60" height="9" /><ellipse cx="50" cy="37" rx="30" ry="9" />
          <ellipse cx="50" cy="54" rx="30" ry="9" /><rect x="20" y="54" width="60" height="9" /><ellipse cx="50" cy="63" rx="30" ry="9" />
        </svg>
      </div>

      {data.supportWhatsapp && (
        <a href={waLink(data.supportWhatsapp, "আসসালামু আলাইকুম, RMF Micro Finance সাপোর্ট-এর সাথে কথা বলতে চাই।")} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl bg-green-500 text-white p-4 shadow hover:bg-green-600">
          <WaIcon className="h-8 w-8 shrink-0" />
          <div><div className="font-bold">WhatsApp সাপোর্ট</div><div className="text-sm text-green-50">প্রশ্ন বা সাহায্যের জন্য এক ক্লিকে মেসেজ করুন</div></div>
        </a>
      )}
      <button onClick={downloadStatement} disabled={busyPdf}
        className="w-full flex items-center justify-center gap-2 rounded-2xl bg-brand-700 text-white p-3.5 font-bold shadow hover:bg-brand-800 disabled:opacity-60 transition">
        📄 {busyPdf ? "স্টেটমেন্ট তৈরি হচ্ছে..." : "আমার স্টেটমেন্ট PDF ডাউনলোড"}
      </button>
      <div className={`rounded-2xl p-4 text-white shadow ${regular ? "bg-gradient-to-r from-emerald-600 to-emerald-500" : "bg-gradient-to-r from-red-600 to-orange-500"}`}>
        <div className="flex items-center gap-2 text-lg font-extrabold">{regular ? "✅ নিয়মিত পরিশোধকারী" : `⚠️ ${overdueTotal}টি কিস্তি বকেয়া`}</div>
        <div className="text-sm opacity-90 mt-0.5">{regular ? "দারুণ! এভাবেই চালিয়ে যান।" : "অনুগ্রহ করে যথাসময়ে পরিশোধ করুন।"}</div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-bold text-slate-800">🎯 সঞ্চয় লক্ষ্য</h2>
          <div className="flex items-center gap-1 text-xs">
            <input type="number" className="input py-1 text-xs w-24" placeholder="লক্ষ্য ৳" value={goal || ""} onChange={(e) => setGoalAndSave(Number(e.target.value) || 0)} />
          </div>
        </div>
        {goal > 0 ? (
          <>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-emerald-500" style={{ width: goalPct + "%" }} /></div>
            <div className="flex justify-between text-xs text-slate-500 mt-1"><span>{t(data.savingBalance)}</span><span>{Math.round(goalPct)}% • লক্ষ্য {t(goal)}</span></div>
          </>
        ) : <div className="text-xs text-slate-400">একটা লক্ষ্য সেট করুন — অগ্রগতি দেখাবে।</div>}
      </div>

      <div className="card">
        <h2 className="font-bold text-slate-800 mb-2">🗓 এই মাসের কিস্তি ক্যালেন্ডার</h2>
        <div className="grid grid-cols-7 gap-1 text-center">
          {["র","সো","ম","বু","বৃ","শু","শ"].map((d, i) => <div key={i} className="text-[10px] font-bold text-slate-400">{d}</div>)}
          {Array.from({ length: new Date(nowYear, nowMonth, 1).getDay() }).map((_, i) => <div key={"p" + i} />)}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const st = calDays[day];
            const isToday = day === new Date().getDate();
            return (
              <div key={day} className={`aspect-square grid place-items-center rounded-md text-xs font-semibold ${st === "due" ? "bg-red-100 text-red-700" : st === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-500"} ${isToday ? "ring-2 ring-brand-600" : ""}`}>{day}</div>
            );
          })}
        </div>
        <div className="flex gap-3 mt-2 text-[11px] text-slate-500"><span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-red-300" />বকেয়া/আসন্ন</span><span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-emerald-300" />পরিশোধিত</span></div>
      </div>

      {savSeries.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-2"><h2 className="font-bold text-slate-800">📈 সঞ্চয়ের গতি</h2><span className="text-xs text-slate-400">ব্যালেন্সের ধারা</span></div>
          <svg viewBox="0 0 300 90" className="w-full h-24" preserveAspectRatio="none">
            <defs><linearGradient id="savgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#059669" stopOpacity="0.35" /><stop offset="100%" stopColor="#059669" stopOpacity="0" /></linearGradient></defs>
            {(() => { const n = savSeries.length; const xs = (i: number) => n > 1 ? (i / (n - 1)) * 300 : 150; const ys = (b: number) => 85 - (b / savMax) * 75; const line = savSeries.map((p: any, i: number) => `${i === 0 ? "M" : "L"}${xs(i).toFixed(1)},${ys(p.b).toFixed(1)}`).join(" "); const area = line + ` L${xs(n - 1).toFixed(1)},85 L${xs(0).toFixed(1)},85 Z`; return (<><path d={area} fill="url(#savgrad)" /><path d={line} fill="none" stroke="#059669" strokeWidth="2" /></>); })()}
          </svg>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div className="card">
          <div className="text-xs font-bold text-slate-500">💰 আমার সঞ্চয়</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{t(data.savingBalance)}</div>
        </div>
        <div className="card">
          <div className="text-xs font-bold text-slate-500">⚠️ মোট বকেয়া</div>
          <div className="text-2xl font-extrabold text-red-600 mt-1">{t(data.totalDue)}</div>
        </div>
      </div>

      {data.totalDue > 0 && (
        <Link href="/customer/pay" className="block rounded-2xl bg-amber-50 border border-amber-200 p-4 text-amber-800 font-semibold text-sm">
          ⚡ আপনার {t(data.totalDue)} বকেয়া আছে — এখনই অনলাইনে পরিশোধ করুন →
        </Link>
      )}

      {/* Loans */}
      <section>
        <h2 className="font-bold text-slate-700 mb-2">📄 আমার লোন</h2>
        <div className="space-y-3">
          {(data.loans || []).map((l: any) => (
            <div key={l.id} className="card">
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold">লোন #{l.id.slice(-6)}</span>
                <span className={`badge ${l.status === "ACTIVE" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}>
                  {l.status === "ACTIVE" ? "সক্রিয়" : "পরিশোধিত"}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div><div className="text-xs text-slate-400">মূল লোন</div><b>{t(l.principal)}</b></div>
                <div><div className="text-xs text-slate-400">কিস্তি ({freqLabel[l.frequency]})</div><b>{t(l.installmentAmount)}</b></div>
                <div><div className="text-xs text-slate-400">বকেয়া</div><b className="text-red-600">{t(l.due)}</b></div>
              </div>
              <div className="h-2 rounded-full bg-slate-100 mt-3 overflow-hidden">
                <div className="h-full bg-brand-600" style={{ width: `${Math.min(100, (l.paid / l.totalReceivable) * 100)}%` }} />
              </div>
              <div className="text-xs text-slate-400 mt-1">{t(l.paid)} / {t(l.totalReceivable)} পরিশোধিত</div>
              {l.status === "ACTIVE" && (() => {
                const nx = schedule(l).find((r: any) => !r.done);
                if (!nx) return null;
                const today = new Date(); today.setHours(0, 0, 0, 0);
                const overdue = nx.date < today;
                return (
                  <div className={`mt-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${overdue ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"}`}>
                    🗓 পরবর্তী কিস্তি: {nx.date.toLocaleDateString()} {overdue && <span className="font-bold">(বিলম্বিত!)</span>}
                  </div>
                );
              })()}
              <button type="button" onClick={() => setOpenSch(openSch === l.id ? null : l.id)} className="mt-2 text-xs font-semibold text-brand-700 hover:underline">{openSch === l.id ? "শিডিউল লুকান ▲" : "রিপেমেন্ট শিডিউল দেখুন ▼"}</button>
              {openSch === l.id && (
                <div className="mt-2 max-h-48 overflow-auto rounded-lg border border-slate-200">
                  <table className="w-full text-xs"><thead className="bg-slate-50 sticky top-0"><tr><th className="th">কিস্তি</th><th className="th">সম্ভাব্য তারিখ</th><th className="th">পরিমাণ</th><th className="th">স্ট্যাটাস</th></tr></thead><tbody>
                    {schedule(l).map((r: any) => (<tr key={r.no} className="border-t border-slate-100"><td className="td">{r.no}</td><td className="td">{r.date.toLocaleDateString()}</td><td className="td">{t(l.installmentAmount)}</td><td className="td">{r.done ? <span className="badge bg-emerald-100 text-emerald-700">পরিশোধিত</span> : <span className="badge bg-slate-100 text-slate-500">বাকি</span>}</td></tr>))}
                  </tbody></table>
                </div>
              )}
              {(l.payments || []).length > 0 && (
                <div className="mt-2">
                  <div className="text-xs font-semibold text-slate-500 mb-1">🧾 রসিদ ডাউনলোড</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(l.payments || []).slice(-12).reverse().map((p: any) => (
                      <button key={p.id} onClick={() => custReceipt(l, p)} className="rounded-lg bg-slate-100 hover:bg-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700" title={new Date(p.paidAt).toLocaleString()}>
                        ৳{Math.round(p.amount)} • {new Date(p.paidAt).toLocaleDateString()}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          {(data.loans || []).length === 0 && <div className="card text-slate-400 text-sm">কোনো লোন নেই</div>}
        </div>
      </section>

      <section>
        <h2 className="font-bold text-slate-700 mb-2">📨 আমার ঋণ আবেদন</h2>
        {(data.applications || []).length === 0 ? (
          <div className="card text-sm text-slate-500">কোনো আবেদন নেই। প্রয়োজনে হোম পেজ থেকে আবেদন করুন।</div>
        ) : (
          <div className="space-y-2">
            {(data.applications || []).map((a: any) => (
              <div key={a.id} className="card flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800">৳{Math.round(a.amount).toLocaleString()} {a.purpose ? `• ${a.purpose}` : ""}</div>
                  <div className="text-xs text-slate-400">{new Date(a.createdAt).toLocaleDateString()}{a.note ? ` • ${a.note}` : ""}</div>
                </div>
                <span className={`badge shrink-0 ${appCls[a.status] || "bg-slate-200 text-slate-600"}`}>{appLabel[a.status] || a.status}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Notifications */}
      {(data.notifications || []).length > 0 && (
        <section>
          <h2 className="font-bold text-slate-700 mb-2">🔔 নোটিফিকেশন</h2>
          <div className="space-y-2">
            {(data.notifications || []).slice(0, 5).map((n: any) => (
              <div key={n.id} className="card py-3">
                <div className="font-semibold text-sm">{n.title}</div>
                <div className="text-sm text-slate-500">{n.body}</div>
                <div className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent transactions */}
      <section>
        <h2 className="font-bold text-slate-700 mb-2">🧾 সাম্প্রতিক লেনদেন</h2>
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <tbody>
              {(data.savingTx || []).slice(0, 8).map((tx: any) => (
                <tr key={tx.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-2.5">
                    <span className={`badge ${tx.type === "DEPOSIT" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>
                      {tx.type === "DEPOSIT" ? "সঞ্চয় জমা" : "সঞ্চয় উত্তোলন"}
                    </span>
                    <div className="text-xs text-slate-400 mt-0.5">{new Date(tx.createdAt).toLocaleDateString()} • {tx.method}</div>
                  </td>
                  <td className={`px-4 py-2.5 text-right font-bold ${tx.type === "DEPOSIT" ? "text-emerald-600" : "text-orange-600"}`}>
                    {tx.type === "DEPOSIT" ? "+" : "-"}{t(tx.amount)}
                  </td>
                </tr>
              ))}
              {(data.collections || []).slice(0, 8).map((c: any) => (
                <tr key={"c" + c.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-2.5">
                    <span className="badge bg-blue-100 text-blue-700">কালেকশন (কিস্তি{c.savingAmount > 0 ? " + সঞ্চয়" : ""})</span>
                    <div className="text-xs text-slate-400 mt-0.5">{new Date(c.date).toLocaleDateString()} • {c.method}</div>
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-blue-600">-{t(c.loanAmount + c.savingAmount)}</td>
                </tr>
              ))}
              {(data.savingTx || []).length === 0 && (data.collections || []).length === 0 && (
                <tr><td className="px-4 py-6 text-center text-slate-400">কোনো লেনদেন নেই</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
