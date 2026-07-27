"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";
import { waLink, telLink } from "@/lib/contact";
import { generateMonthlyReportPdf } from "@/lib/reportPdf";

function WaIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.057 5.335 5.392 0 11.958 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
    </svg>
  );
}

function Stat({ icon, label, value, sub, href }: any) {
  const inner = (
    <div className="card hover:shadow-md transition">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-500">{label}</span>
        <span className="text-xl">{icon}</span>
      </div>
      <div className="mt-2 text-2xl font-extrabold text-slate-800">{value}</div>
      {sub && <div className="mt-1 text-xs text-slate-400">{sub}</div>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");
  const [busyReport, setBusyReport] = useState(false);
  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch((e) => setError(e.message));
    fetch("/api/admin/audit?limit=8")
      .then((r) => r.json())
      .then((d) => setRecent(d.logs || []))
      .catch(() => {});
  }, []);

  const s = data?.summary;
  const t = (n: number) => { const s = "৳ " + (n || 0).toLocaleString(); return bnOn() ? toBn(s) : s; };
  const last7 = data?.last7 || [];
  const dueList = data?.dueList || [];
  const paidAll = dueList.reduce((a: number, d: any) => a + (d.paid || 0), 0);
  const dueAll = dueList.reduce((a: number, d: any) => a + (d.due || 0), 0);
  const target = Number(data?.dailyTarget) || 0;
  const today = s?.todayCollection || 0;
  const maxBar = Math.max(1, ...last7.map((x: any) => (x.loan || 0) + (x.saving || 0)));

  const m = data?.monthly;
  async function downloadMonthlyPdf() {
    if (!m) return;
    setBusyReport(true);
    try {
      await generateMonthlyReportPdf(m);
    } catch (e: any) {
      setError("রিপোর্ট তৈরি হয়নি: " + (e?.message || e));
    } finally {
      setBusyReport(false);
    }
  }
  function downloadMonthlyCSV() {
    if (!m) return;
    const NL = String.fromCharCode(10);
    const esc = (v: any) => { const s = String(v == null ? "" : v).replace(/"/g, '""'); return /[",]/.test(s) ? '"' + s + '"' : s; };
    const head = ["তারিখ", "লোন কিস্তি", "সঞ্চয়", "মোট"].join(",");
    const body = (m.daily || []).map((d: any) => [d.date, d.loan, d.saving, d.loan + d.saving].map(esc).join(",")).join(NL);
    const summary = ["", "মোট আদায়," + m.totalCollection, "লোন প্রদান," + m.disbursed, "খরচ," + m.expenses, "সঞ্চয় জমা," + m.savingsDeposit, "সঞ্চয় উত্তোলন," + m.savingsWithdraw, "নতুন কাস্টমার," + m.newCustomers].join(NL);
    const blob = new Blob([String.fromCharCode(0xfeff) + head + NL + body + NL + summary], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `monthly-report-${m.monthLabel}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-800 to-brand-600 text-white p-5 shadow">
        <div className="relative z-10 flex items-center gap-4">
          <img src="/logo.png" alt="RMF" className="h-14 w-14 rounded-xl object-contain bg-white/10 p-1" />
          <div>
            <h1 className="text-2xl font-extrabold">ড্যাশবোর্ড</h1>
            <p className="text-sm text-brand-100">RMF Micro Finance • লোন ও সঞ্চয় ব্যবস্থাপনা</p>
          </div>
        </div>
        <svg className="pointer-events-none absolute right-0 top-0 h-full w-44 text-white/10" viewBox="0 0 200 100" fill="none" aria-hidden="true">
          <path d="M0 82 L40 60 L80 70 L120 38 L160 50 L200 18" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="120" cy="38" r="6" fill="currentColor" /><circle cx="160" cy="50" r="6" fill="currentColor" /><circle cx="200" cy="18" r="6" fill="currentColor" />
          <rect x="22" y="70" width="14" height="22" rx="2" fill="currentColor" /><rect x="52" y="58" width="14" height="34" rx="2" fill="currentColor" /><rect x="82" y="46" width="14" height="46" rx="2" fill="currentColor" />
        </svg>
      </div>
      {error && <div className="card text-red-600">{error}</div>}
      {!data && !error && <div className="card text-slate-400">লোড হচ্ছে...</div>}

      {s && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Stat icon="👥" label="মোট কাস্টমার" value={s.totalCustomers} />
            <Stat icon="💰" label="মোট লোন প্রদান" value={t(s.totalDisbursed)} sub={`${s.totalLoans}টি সক্রিয় লোন`} />
            <Stat icon="🏦" label="মোট সঞ্চয়" value={t(s.totalSavings)} />
            <Stat icon="🧾" label="আজকের কালেকশন" value={t(s.todayCollection)} sub={`${data?.recentCollections ?? 0}টি এন্ট্রি`} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="card lg:col-span-2">
              <div className="flex items-center justify-between mb-3"><h2 className="font-bold text-slate-800">📈 গত  দিনের কালেকশন</h2><span className="text-xs text-slate-400">লোন + সঞ্চয়</span></div>
              <div className="flex items-end gap-2 h-40">
                {last7.map((x: any, i: number) => { const total = (x.loan || 0) + (x.saving || 0); const hPct = (total / maxBar) * 100; const lPct = total ? ((x.loan || 0) / total) * 100 : 0; return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full text-[10px] text-center text-slate-500 truncate">{total > 0 ? "৳" + Math.round(total).toLocaleString() : ""}</div>
                    <div className="w-full rounded-t-md overflow-hidden bg-slate-100 flex flex-col justify-end" style={{ height: Math.max(6, hPct) + "%" }}>
                      <div className="w-full bg-blue-500" style={{ height: lPct + "%" }} />
                      <div className="w-full bg-emerald-500" style={{ height: (100 - lPct) + "%" }} />
                    </div>
                    <div className="text-[10px] text-slate-400">{(x.date || "").slice(5)}</div>
                  </div>
                ); })}
                {last7.length === 0 && <div className="w-full text-center text-slate-400 text-sm py-10">কোনো ডাটা নেই</div>}
              </div>
              <div className="flex gap-3 mt-2 text-[11px] text-slate-500"><span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-blue-500" />লোন কিস্তি</span><span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-emerald-500" />সঞ্চয়</span></div>
            </div>
            <div className="card">
              <h2 className="font-bold text-slate-800 mb-3">🎯 আজকের টার্গেট</h2>
              {target > 0 ? (<>
                <div className="relative h-3 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-brand-600" style={{ width: Math.min(100, (today / target) * 100) + "%" }} /></div>
                <div className="flex justify-between text-xs mt-1 text-slate-500"><span>{t(today)}</span><span>/ {t(target)}</span></div>
                <div className="text-2xl font-extrabold mt-2 text-slate-800">{Math.round((today / target) * 100)}%</div>
              </>) : <div className="text-sm text-slate-400">টার্গেট সেট করা নেই (সেটিংস → দৈনিক টার্গেট)</div>}
              <div className="mt-4"><div className="text-xs font-bold text-slate-500 mb-1">আদায় vs বকেয়া (সক্রিয় লোন)</div>
                <div className="flex h-3 rounded-full overflow-hidden bg-slate-100"><div className="bg-emerald-500" style={{ width: (paidAll + dueAll ? (paidAll / (paidAll + dueAll)) * 100 : 0) + "%" }} /><div className="bg-red-400" style={{ width: (paidAll + dueAll ? (dueAll / (paidAll + dueAll)) * 100 : 0) + "%" }} /></div>
                <div className="flex justify-between text-[11px] mt-1 text-slate-500"><span className="text-emerald-600">আদায় {t(paidAll)}</span><span className="text-red-500">বকেয়া {t(dueAll)}</span></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Link href="/admin/due">
              <div className="card bg-red-50 border-red-200 hover:shadow-md transition">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-red-600">মোট বকেয়া (Due)</span>
                  <span className="text-xl">⚠️</span>
                </div>
                <div className="mt-2 text-2xl font-extrabold text-red-700">{t(s.totalDue)}</div>
                <div className="mt-1 text-xs text-red-500">
                  {s.dueCustomers} জন কাস্টমারের বকেয়া আছে → বিস্তারিত দেখুন
                </div>
              </div>
            </Link>
            <Stat icon="💸" label="মোট খরচ" value={t(s.totalExpenses)} href="/admin/payments" />
            <Stat icon="🔔" label="নোটিফিকেশন" value="পাঠান" href="/admin/notifications" sub="বকেয়া / টার্গেট অ্যালার্ট" />
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-slate-800">🚨 টপ ডিফল্টার (কাস্টমার-ভিত্তিক বকেয়া)</h2>
              <Link href="/admin/due" className="text-sm font-semibold text-brand-700 hover:underline">
                বিস্তারিত বকেয়া →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="th">#</th>
                    <th className="th">কাস্টমার</th>
                    <th className="th">সক্রিয় লোন</th>
                    <th className="th">পরিশোধিত</th>
                    <th className="th">বকেয়া</th>
                    <th className="th">যোগাযোগ</th>
                  </tr>
                </thead>
                <tbody>
                  {(data.topDefaulters || []).map((d: any, i: number) => (
                    <tr key={d.customerId} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="td">
                        <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${i < 3 ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-500"}`}>{i + 1}</span>
                      </td>
                      <td className="td font-semibold">
                        <Link href={`/admin/customers/${d.customerId}`} className="hover:text-brand-700">{d.customerName}</Link>
                        <div className="text-xs text-slate-400 font-normal">{d.mobile}</div>
                      </td>
                      <td className="td">{d.activeLoans}টি</td>
                      <td className="td text-emerald-600">{t(d.totalPaid)}</td>
                      <td className="td font-bold text-red-600">{t(d.totalDue)}</td>
                      <td className="td">
                        <div className="flex gap-1.5">
                          <a href={telLink(d.mobile)} title="কল করুন" className="grid h-7 w-7 place-items-center rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200">📞</a>
                          <a href={waLink(d.mobile, `আসসালামু আলাইকুম জনাব ${d.customerName}। RMF Micro Finance থেকে জানানো যাচ্ছে, আপনার বকেয়া কিস্তির পরিমাণ ${t(d.totalDue)}। অনুগ্রহ করে যথাসময়ে পরিশোধ করার জন্য অনুরোধ করা হলো। ধন্যবাদ।`)} target="_blank" rel="noreferrer" title="WhatsApp রিমাইন্ডার (বকেয়া টাকাসহ)" className="grid h-7 w-7 place-items-center rounded-full bg-green-500 text-white hover:bg-green-600"><WaIcon className="h-4 w-4" /></a>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(data.topDefaulters || []).length === 0 && (
                    <tr>
                      <td colSpan={6} className="td text-center text-slate-400 py-6">
                        🎉 কোনো বকেয়া নেই!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {m && (
            <div className="card">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="font-bold text-slate-800">📅 মাসিক রিপোর্ট — {m.monthLabel}</h2>
                <div className="flex gap-2">
                  <button onClick={downloadMonthlyCSV} className="btn-ghost text-sm">⬇️ CSV</button>
                  <button onClick={downloadMonthlyPdf} disabled={busyReport} className="btn-ghost text-sm disabled:opacity-60">
                    📄 {busyReport ? "তৈরি হচ্ছে..." : "PDF"}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3"><div className="text-xs font-bold text-emerald-700">💵 মোট আদায়</div><div className="text-lg font-extrabold text-emerald-700">{t(m.totalCollection)}</div></div>
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-3"><div className="text-xs font-bold text-blue-700">💰 লোন প্রদান</div><div className="text-lg font-extrabold text-blue-700">{t(m.disbursed)}</div></div>
                <div className="rounded-xl bg-red-50 border border-red-200 p-3"><div className="text-xs font-bold text-red-600">💸 খরচ</div><div className="text-lg font-extrabold text-red-600">{t(m.expenses)}</div></div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3"><div className="text-xs font-bold text-slate-500">🏦 সঞ্চয় জমা</div><div className="text-lg font-extrabold text-slate-700">{t(m.savingsDeposit)}</div></div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3"><div className="text-xs font-bold text-slate-500">📤 সঞ্চয় উত্তোলন</div><div className="text-lg font-extrabold text-slate-700">{t(m.savingsWithdraw)}</div></div>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3"><div className="text-xs font-bold text-slate-500">👥 নতুন কাস্টমার</div><div className="text-lg font-extrabold text-slate-700">{m.newCustomers} জন</div></div>
              </div>
              <div className="mt-3 text-xs text-slate-500">লোন কিস্তি আদায় <b>{t(m.collectionLoan)}</b> + সঞ্চয় আদায় <b>{t(m.collectionSaving)}</b> • মোট {m.collectionCount}টি এন্ট্রি</div>
            </div>
          )}
        </>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-slate-800">📜 সাম্প্রতিক কার্যক্রম</h2>
          <Link href="/admin/audit" className="text-sm font-semibold text-brand-700 hover:underline">সব দেখুন →</Link>
        </div>
        {recent.length === 0 ? (
          <div className="text-sm text-slate-400">কোনো কার্যক্রম নেই</div>
        ) : (
          <div className="space-y-2">
            {recent.map((l: any) => {
              const lbl: Record<string, string> = { LOAN_CREATE: "লোন প্রদান", LOAN_EDIT: "লোন সম্পাদনা", LOAN_DELETE: "লোন মুছে", PAYMENT_CREATE: "কিস্তি", COLLECTION_CREATE: "কালেকশন", LOGIN: "লগইন" };
              return (
                <div key={l.id} className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2">
                  <span className="badge bg-brand-100 text-brand-700 shrink-0">{lbl[l.action] || l.action}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-700 truncate">{l.actor || "সিস্টেম"}</div>
                    <div className="text-xs text-slate-400 truncate">{l.detail || "—"}</div>
                  </div>
                  <div className="text-[10px] text-slate-400 shrink-0">{new Date(l.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
