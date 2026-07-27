"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { generateStatementPdf } from "@/lib/statementPdf";
import { generateReceiptPdf } from "@/lib/reportPdf";
import Agreement from "@/components/Agreement";
import { creditScore, scoreColor } from "@/lib/num";

export default function CustomerProfile() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState<"overview" | "loans" | "savings">("overview");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busyPdf, setBusyPdf] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<any>(null);

  const load = () => fetch(`/api/admin/customers/${id}`).then((r) => r.json()).then(setData);
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const t = (n: number) => "৳ " + (n || 0).toLocaleString();
  const c = data?.customer;
  const credit = creditScore(data?.loans || []);

  async function setPin(pin: string) {
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/customers/${id}/pin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else setMsg("✅ পিন আপডেট হয়েছে");
  }

  async function editProfile(fields: any) {
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/customers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg("✅ প্রোফাইল আপডেট হয়েছে"); load(); }
  }

  async function addSaving(type: "DEPOSIT" | "WITHDRAW", amount: number, note: string) {
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/savings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId: id, type, amount, note }),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg(`✅ সঞ্চয় ${type === "DEPOSIT" ? "জমা" : "উত্তোলন"} সফল`); load(); }
  }

  async function payLoan(loan: any, amount: number, note: string) {
    setErr(""); setMsg(""); setLastReceipt(null);
    const res = await fetch(`/api/admin/loans/${loan.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, note }),
    });
    const d = await res.json();
    if (!res.ok) { setErr(d.error); return; }
    const paidAfter = (loan.paid || 0) + amount;
    const totalReceivable = loan.totalReceivable || 0;
    setLastReceipt({
      receiptNo: "RCP-" + ((d.payment?.id || "").slice(-6) || Date.now().toString().slice(-6)),
      date: new Date().toISOString(),
      customerName: c?.name,
      mobile: c?.mobile,
      address: c?.address,
      loanNo: "#" + String(loan.id).slice(-6),
      purpose: loan.purpose,
      amount,
      method: "CASH",
      note,
      paidAfter,
      totalReceivable,
      dueAfter: Math.max(0, totalReceivable - paidAfter),
    });
    setMsg("✅ কিস্তি গ্রহণ করা হয়েছে");
    load();
  }

  async function downloadReceiptObj(receipt: any) {
    if (!receipt) return;
    setErr("");
    try {
      await generateReceiptPdf(receipt);
    } catch (e: any) {
      setErr("রসিদ তৈরি হয়নি: " + (e?.message || e));
    }
  }

  async function editLoan(loanId: string, fields: any) {
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/loans/${loanId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg("✅ লোন আপডেট হয়েছে"); load(); }
  }

  async function deleteLoan(loanId: string, label: string) {
    if (!confirm(`আপনি কি নিশ্চিত?\n\n${label} লোনটি এবং এর সকল কিস্তি রেকর্ড মুছে যাবে।\n(লোন প্রদানের ক্যাশ-আউট এন্ট্রি হিসাবের খাতিরে থেকে যাবে।)\n\nএই কাজটি আর ফেরানো যাবে না!`)) return;
    setErr(""); setMsg("");
    const res = await fetch(`/api/admin/loans/${loanId}`, { method: "DELETE" });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else { setMsg("🗑 লোন মুছে ফেলা হয়েছে"); load(); }
  }

  async function downloadStatement() {
    if (!data) return;
    setBusyPdf(true); setErr("");
    try {
      await generateStatementPdf({
        profile: data.customer,
        savingBalance: data.savingBalance,
        totalDue: data.totalDue,
        activeLoans: data.activeLoans,
        loans: data.loans,
        savingTx: data.savingTx,
        collections: data.collections,
        onlinePayments: data.onlinePayments,
      });
    } catch (e: any) { setErr("স্টেটমেন্ট তৈরি হয়নি: " + (e?.message || e)); }
    finally { setBusyPdf(false); }
  }

  if (!data) return <div className="card">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-extrabold text-slate-800">👤 {c?.name}</h1>
          {credit && <span className={`badge ${scoreColor(credit.score)}`}>⭐ স্কোর {credit.score}</span>}
        </div>
        <div className="flex gap-2">
          <button onClick={downloadStatement} disabled={busyPdf} className="btn-ghost text-sm disabled:opacity-60">
            📄 {busyPdf ? "তৈরি হচ্ছে..." : "স্টেটমেন্ট PDF"}
          </button>
          <Link href="/admin/customers" className="btn-ghost text-sm">← তালিকা</Link>
        </div>
      </div>

      {msg && (
        <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm flex items-center justify-between gap-3">
          <span>{msg}</span>
          {lastReceipt && (
            <button onClick={() => downloadReceiptObj(lastReceipt)} className="btn-ghost text-sm shrink-0 bg-white border border-emerald-300 text-emerald-700">
              🧾 রসিদ PDF
            </button>
          )}
        </div>
      )}
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      {/* Profile card */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card md:col-span-2">
          <h3 className="font-bold mb-3">প্রোফাইল তথ্য (এডিট করা যাবে)</h3>
          <ProfileEditor customer={c} onSave={editProfile} />
        </div>
        <div className="space-y-4">
          <div className="card">
            <div className="text-xs font-bold text-slate-500">সঞ্চয় ব্যালেন্স</div>
            <div className="text-2xl font-extrabold text-emerald-600">{t(data.savingBalance)}</div>
          </div>
          <div className="card">
            <div className="text-xs font-bold text-slate-500">মোট বকেয়া</div>
            <div className="text-2xl font-extrabold text-red-600">
              {t((data.loans || []).reduce((s: number, l: any) => s + l.due, 0))}
            </div>
          </div>
          <div className="card">
            <label className="label">🔑 পিন রিসেট (কাস্টমার লগইন পিন)</label>
            <PinResetter onSet={setPin} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {([["overview", "সংক্ষিপ্ত"], ["loans", "লোন ও কিস্তি"], ["savings", "সঞ্চয় লেনদেন"]] as const).map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)}
            className={`btn text-sm ${tab === k ? "bg-brand-700 text-white" : "bg-white text-slate-600 border border-slate-200"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="card">
          <p><b>মোবাইল:</b> {c?.mobile} | <b>এনআইডি:</b> {c?.nid || "—"} | <b>অভিভাবক:</b> {c?.guardian || "—"}</p>
          <p className="mt-1"><b>ঠিকানা:</b> {c?.address || "—"} | <b>দায়িত্বপ্রাপ্ত অফিসার:</b> {c?.officer?.name || "—"}</p>
          <p className="mt-1"><b>যোগদান:</b> {new Date(c?.createdAt).toLocaleDateString()}</p>
        </div>
      )}

      {tab === "loans" && (
        <div className="space-y-4">
          {(data.loans || []).map((l: any) => (
            <LoanCard key={l.id} loan={l} customer={c} onPay={payLoan} onEdit={editLoan} onDelete={deleteLoan} onReceipt={downloadReceiptObj} t={t} />
          ))}
          {(data.loans || []).map((l: any) => (
            <Agreement key={"agr" + l.id} loan={l} customer={c} />
          ))}
          {(data.loans || []).length === 0 && <div className="card text-slate-400">কোনো লোন নেই — <Link className="text-brand-700 font-semibold" href="/admin/loans">লোন দিন →</Link></div>}
        </div>
      )}

      {tab === "savings" && (
        <div className="space-y-4">
          <div className="card">
            <SavingForm onSubmit={addSaving} />
          </div>
          <div className="card p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr><th className="th">তারিখ</th><th className="th">ধরন</th><th className="th">পরিমাণ</th><th className="th">মাধ্যম</th><th className="th">নোট</th></tr>
                </thead>
                <tbody>
                  {(data.savingTx || []).map((tx: any) => (
                    <tr key={tx.id} className="border-t border-slate-100">
                      <td className="td">{new Date(tx.createdAt).toLocaleString()}</td>
                      <td className="td">
                        <span className={`badge ${tx.type === "DEPOSIT" ? "bg-emerald-100 text-emerald-700" : "bg-orange-100 text-orange-700"}`}>
                          {tx.type === "DEPOSIT" ? "জমা" : "উত্তোলন"}
                        </span>
                      </td>
                      <td className={`td font-bold ${tx.type === "DEPOSIT" ? "text-emerald-600" : "text-orange-600"}`}>
                        {tx.type === "DEPOSIT" ? "+" : "-"} {t(tx.amount)}
                      </td>
                      <td className="td">{tx.method}</td>
                      <td className="td max-w-[220px] truncate">{tx.note || "—"}</td>
                    </tr>
                  ))}
                  {(data.savingTx || []).length === 0 && <tr><td colSpan={5} className="td text-center py-6 text-slate-400">কোনো লেনদেন নেই</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProfileEditor({ customer, onSave }: any) {
  const [f, setF] = useState({
    name: customer?.name || "", mobile: customer?.mobile || "", address: customer?.address || "",
    nid: customer?.nid || "", guardian: customer?.guardian || "",
  });
  const [active, setActive] = useState(customer?.isActive ?? true);
  return (
    <div className="grid md:grid-cols-2 gap-3">
      <div><label className="label">নাম</label><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
      <div><label className="label">মোবাইল</label><input className="input" value={f.mobile} onChange={(e) => setF({ ...f, mobile: e.target.value })} /></div>
      <div><label className="label">অভিভাবক</label><input className="input" value={f.guardian} onChange={(e) => setF({ ...f, guardian: e.target.value })} /></div>
      <div><label className="label">এনআইডি</label><input className="input" value={f.nid} onChange={(e) => setF({ ...f, nid: e.target.value })} /></div>
      <div className="md:col-span-2"><label className="label">ঠিকানা</label><input className="input" value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></div>
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> একাউন্ট সক্রিয়
      </label>
      <div className="md:col-span-2">
        <button className="btn-primary" onClick={() => onSave({ ...f, isActive: active })}>💾 আপডেট করুন</button>
      </div>
    </div>
  );
}

function PinResetter({ onSet }: any) {
  const [pin, setPin] = useState("");
  return (
    <div className="flex gap-2">
      <input className="input" placeholder="নতুন পিন" value={pin} onChange={(e) => setPin(e.target.value)} />
      <button className="btn-primary shrink-0" onClick={() => { if (pin) { onSet(pin); setPin(""); } }}>সেট</button>
    </div>
  );
}

function LoanCard({ loan, customer, onPay, onEdit, onDelete, onReceipt, t }: any) {
  const [amount, setAmount] = useState(String(loan.installmentAmount));
  const [note, setNote] = useState("");
  const [editing, setEditing] = useState(false);
  const [showHist, setShowHist] = useState(false);

  const paysDesc: any[] = loan.payments || [];
  const runById: Record<string, number> = (() => {
    const asc = [...paysDesc].reverse();
    let run = 0;
    const map: Record<string, number> = {};
    asc.forEach((p: any) => { run += p.amount; map[p.id] = run; });
    return map;
  })();
  function receiptFor(p: any) {
    const paidAfter = runById[p.id] ?? p.amount;
    return {
      receiptNo: "RCP-" + String(p.id).slice(-6),
      date: p.paidAt,
      customerName: customer?.name,
      mobile: customer?.mobile,
      address: customer?.address,
      loanNo: "#" + String(loan.id).slice(-6),
      purpose: loan.purpose,
      amount: p.amount,
      method: p.method,
      note: p.note,
      paidAfter,
      totalReceivable: loan.totalReceivable,
      dueAfter: Math.max(0, (loan.totalReceivable || 0) - paidAfter),
    };
  }
  const [ef, setEf] = useState({
    principal: String(loan.principal ?? ""),
    serviceChargePct: String(loan.serviceChargePct ?? ""),
    installmentCount: String(loan.installmentCount ?? ""),
    frequency: loan.frequency || "WEEKLY",
    purpose: loan.purpose || "",
    penalty: String(loan.penalty ?? 0),
    waiver: String(loan.waiver ?? 0),
  });
  const freqLabel: any = { DAILY: "দৈনিক", WEEKLY: "সাপ্তাহিক", MONTHLY: "মাসিক" };

  function saveEdit() {
    onEdit(loan.id, {
      principal: Number(ef.principal),
      serviceChargePct: Number(ef.serviceChargePct),
      installmentCount: Number(ef.installmentCount),
      frequency: ef.frequency,
      purpose: ef.purpose,
      penalty: Number(ef.penalty) || 0,
      waiver: Number(ef.waiver) || 0,
    });
    setEditing(false);
  }
  function restructure() {
    if (!confirm("এই লোনটি রিস্ট্রাকচার (পুনঃনির্ধারণ) হিসেবে চিহ্নিত করবেন? বর্তমান কিস্তি/পরিমাণ যা আছে তাই সংরক্ষিত থাকবে।")) return;
    onEdit(loan.id, {
      principal: Number(ef.principal),
      serviceChargePct: Number(ef.serviceChargePct),
      installmentCount: Number(ef.installmentCount),
      frequency: ef.frequency,
      purpose: ef.purpose,
      penalty: Number(ef.penalty) || 0,
      waiver: Number(ef.waiver) || 0,
      restructuredAt: new Date().toISOString(),
    });
    setEditing(false);
  }

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <span className="font-bold">লোন #{loan.id.slice(-6)}</span>{" "}
          <span className={`badge ${loan.status === "ACTIVE" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"}`}>
            {loan.status === "ACTIVE" ? "সক্রিয়" : "পরিশোধিত"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">{freqLabel[loan.frequency] || loan.frequency} কিস্তি</span>
          <button onClick={() => setEditing((v) => !v)} title="সম্পাদনা"
            className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-amber-700 hover:bg-amber-200">✏️</button>
          <button onClick={() => onDelete(loan.id, `#${loan.id.slice(-6)}`)} title="মুছুন"
            className="grid h-8 w-8 place-items-center rounded-lg bg-red-100 text-red-700 hover:bg-red-200">🗑</button>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm mb-3">
        <div><div className="text-slate-400 text-xs">মূল লোন</div><b>{t(loan.principal)}</b></div>
        <div><div className="text-slate-400 text-xs">মোট প্রাপ্য</div><b>{t(loan.totalReceivable)}</b></div>
        <div><div className="text-slate-400 text-xs">কিস্তি</div><b>{t(loan.installmentAmount)} × {loan.installmentCount}</b></div>
        <div><div className="text-slate-400 text-xs">পরিশোধিত</div><b className="text-emerald-600">{t(loan.paid)}</b></div>
        <div><div className="text-slate-400 text-xs">বকেয়া</div><b className="text-red-600">{t(loan.due)}</b></div>
      </div>
      {loan.purpose && <div className="text-xs text-slate-400 mb-2">🎯 উদ্দেশ্য: {loan.purpose}</div>}
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-4">
        <div className="h-full bg-brand-600" style={{ width: `${Math.min(100, (loan.paid / loan.totalReceivable) * 100)}%` }} />
      </div>

      {editing ? (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
          <div className="font-bold text-sm text-amber-800">✏️ লোন সম্পাদনা</div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div><label className="label">মূল লোন (৳)</label>
              <input className="input" type="number" value={ef.principal} onChange={(e) => setEf({ ...ef, principal: e.target.value })} /></div>
            <div><label className="label">সার্ভিস চার্জ (%)</label>
              <input className="input" type="number" step="0.5" value={ef.serviceChargePct} onChange={(e) => setEf({ ...ef, serviceChargePct: e.target.value })} /></div>
            <div><label className="label">কিস্তি সংখ্যা</label>
              <input className="input" type="number" value={ef.installmentCount} onChange={(e) => setEf({ ...ef, installmentCount: e.target.value })} /></div>
            <div><label className="label">কিস্তির ধরন</label>
              <select className="input" value={ef.frequency} onChange={(e) => setEf({ ...ef, frequency: e.target.value })}>
                <option value="DAILY">দৈনিক</option>
                <option value="WEEKLY">সাপ্তাহিক</option>
                <option value="MONTHLY">মাসিক</option>
              </select></div>
            <div className="col-span-2 md:col-span-4"><label className="label">উদ্দেশ্য</label>
              <input className="input" value={ef.purpose} onChange={(e) => setEf({ ...ef, purpose: e.target.value })} /></div>
            <div><label className="label">জরিমানা / দেরি ভাড়া (৳)</label>
              <input className="input" type="number" value={ef.penalty} onChange={(e) => setEf({ ...ef, penalty: e.target.value })} /></div>
            <div><label className="label">মওকুফ / ছাড় (৳)</label>
              <input className="input" type="number" value={ef.waiver} onChange={(e) => setEf({ ...ef, waiver: e.target.value })} /></div>
          </div>
          {loan.restructuredAt && <div className="text-xs text-amber-700">🔁 রিস্ট্রাকচার করা হয়েছে: {new Date(loan.restructuredAt).toLocaleString()}</div>}
          <p className="text-xs text-amber-700">সংরক্ষণ করলে কিস্তি ও মোট প্রাপ্য স্বয়ংক্রিয়ভাবে পুনরায় হিসাব হবে।</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={saveEdit}>💾 সংরক্ষণ</button>
            <button className="rounded-xl border border-amber-300 bg-amber-100 text-amber-800 px-4 py-2 text-sm font-semibold hover:bg-amber-200" onClick={restructure}>🔁 রিস্ট্রাকচার</button>
            <button className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50" onClick={() => setEditing(false)}>বাতিল</button>
          </div>
        </div>
      ) : loan.status === "ACTIVE" ? (
        <div className="flex flex-wrap gap-2 items-end">
          <div><label className="label">কিস্তির টাকা</label>
            <input className="input w-36" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          <div className="flex-1 min-w-[160px]"><label className="label">নোট</label>
            <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="যেমন: ৫ম কিস্তি" /></div>
          <button className="btn-primary" onClick={() => onPay(loan, Number(amount), note)}>✅ কিস্তি নিন</button>
        </div>
      ) : null}

      {paysDesc.length > 0 && (
        <div className="mt-3">
          <button type="button" onClick={() => setShowHist((v) => !v)} className="text-xs font-semibold text-brand-700 hover:underline">
            {showHist ? "পেমেন্ট ইতিহাস লুকান ▲" : `📜 পেমেন্ট ইতিহাস (${paysDesc.length}) ▼`}
          </button>
          {showHist && (
            <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs">
                <thead className="bg-slate-50">
                  <tr><th className="th">তারিখ</th><th className="th">পরিমাণ</th><th className="th">মাধ্যম</th><th className="th">নোট</th><th className="th">রসিদ</th></tr>
                </thead>
                <tbody>
                  {paysDesc.map((p: any) => (
                    <tr key={p.id} className="border-t border-slate-100">
                      <td className="td">{new Date(p.paidAt).toLocaleString()}</td>
                      <td className="td font-bold text-emerald-600">{t(p.amount)}</td>
                      <td className="td">{p.method === "CASH" ? "নগদ" : p.method === "ONLINE" ? "অনলাইন" : p.method}</td>
                      <td className="td max-w-[160px] truncate">{p.note || "—"}</td>
                      <td className="td">
                        <button onClick={() => onReceipt(receiptFor(p))} title="রসিদ ডাউনলোড" className="rounded-lg bg-slate-100 hover:bg-slate-200 px-2 py-1 text-xs font-semibold text-slate-700">🧾</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SavingForm({ onSubmit }: any) {
  const [type, setType] = useState("DEPOSIT");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  return (
    <div className="flex flex-wrap gap-2 items-end">
      <div>
        <label className="label">ধরন</label>
        <select className="input w-32" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="DEPOSIT">জমা</option>
          <option value="WITHDRAW">উত্তোলন</option>
        </select>
      </div>
      <div><label className="label">পরিমাণ (৳)</label>
        <input className="input w-36" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
      <div className="flex-1 min-w-[160px]"><label className="label">নোট</label>
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} /></div>
      <button className="btn-primary" onClick={() => { if (Number(amount) > 0) { onSubmit(type, Number(amount), note); setAmount(""); setNote(""); } }}>
        💾 এন্ট্রি করুন
      </button>
    </div>
  );
}
