"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CustomerPickerModal from "@/components/CustomerPickerModal";

const PAGE_SIZE = 8;

const METHOD_BN: Record<string, string> = {
  CASH: "নগদ",
  BKASH: "বিকাশ",
  NAGAD: "নগদ",
  ROCKET: "রকেট",
  ONLINE: "অনলাইন",
  BANK: "ব্যাংক",
};

function taka(n: number) {
  return "৳ " + Math.round(n || 0).toLocaleString("en-BD");
}

function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function banglaLongDate(d = new Date()) {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(d);
  } catch {
    return "২৬ আগস্ট, ২০২৬";
  }
}

function banglaShortDate(d = new Date()) {
  try {
    return new Intl.DateTimeFormat("bn-BD", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  } catch {
    return "২৬/০৮/২০২৬";
  }
}

function safeTime(val: any) {
  if (!val) return "—";
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "—";
  }
}

function installmentLabel(index: number) {
  const n = index + 1;
  if (n === 1) return "১ম";
  if (n === 2) return "২য়";
  if (n === 3) return "৩য়";
  if (n === 4) return "৪র্থ";
  if (n === 5) return "৫ম";
  if (n === 6) return "৬ষ্ঠ";
  return `${n} নং`;
}

function methodLabel(method?: string) {
  if (!method) return "নগদ";
  return METHOD_BN[method.toUpperCase()] || method;
}

export default function CollectionPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const [banglaDate, setBanglaDate] = useState("২৬ আগস্ট, ২০২৬");
  const [shortDate, setShortDate] = useState("২৬/০৮/২০২৬");

  const [form, setForm] = useState({
    customerId: "",
    type: "LOAN",
    amount: "500",
    date: todayISO(),
    method: "CASH",
    note: "",
  });

  const load = () => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []))
      .catch(() => {});
    fetch(`/api/admin/collections?date=${todayISO()}`)
      .then((r) => r.json())
      .then((d) => setCollections(Array.isArray(d.collections) ? d.collections : []))
      .catch(() => setCollections([]));
  };

  useEffect(() => {
    setBanglaDate(banglaLongDate());
    setShortDate(banglaShortDate());
    load();
  }, []);

  const rows = useMemo(() => {
    const counts: Record<string, number> = {};
    return [...collections]
      .sort((a, b) => new Date(a.date || a.createdAt || 0).getTime() - new Date(b.date || b.createdAt || 0).getTime())
      .map((c) => {
        const cid = c.customerId || c.customer?.id || c.id;
        counts[cid] = (counts[cid] || 0) + 1;
        const loan = Number(c.loanAmount) || (c.type === "LOAN" ? Number(c.amount) || 0 : 0);
        const saving = Number(c.savingAmount) || (c.type === "SAVINGS" ? Number(c.amount) || 0 : 0);
        const paid = loan + saving || Number(c.amount) || 0;
        const due = Number(c.customer?.totalDue) || paid;
        return {
          ...c,
          loan,
          saving,
          paid,
          due,
          remaining: Math.max(0, due - paid),
          installmentNo: counts[cid],
        };
      });
  }, [collections]);

  const totalLoanColl = useMemo(() => rows.reduce((s, c) => s + c.loan, 0), [rows]);
  const totalSavColl = useMemo(() => rows.reduce((s, c) => s + c.saving, 0), [rows]);
  const totalAll = totalLoanColl + totalSavColl;
  const uniqueCustomers = useMemo(() => new Set(rows.map((c) => c.customerId || c.customer?.id || c.id)).size, [rows]);

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === form.customerId),
    [customers, form.customerId]
  );

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  async function submitCollection(e: React.FormEvent) {
    e.preventDefault();
    if (!form.customerId) {
      setErr("অনুগ্রহ করে একজন গ্রাহক নির্বাচন করুন");
      return;
    }
    const amt = Number(form.amount) || 0;
    if (amt <= 0) {
      setErr("সঠিক টাকার পরিমাণ লিখুন");
      return;
    }

    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const payload = {
        customerId: form.customerId,
        loanAmount: form.type === "LOAN" ? amt : 0,
        savingAmount: form.type === "SAVINGS" ? amt : 0,
        method: form.method || "CASH",
        date: form.date,
        note: form.note || (form.type === "LOAN" ? "দৈনিক কিস্তি কালেকশন" : "সঞ্চয় জমা"),
      };

      const res = await fetch("/api/admin/collections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "কালেকশন এন্ট্রি করা যায়নি");
      setMsg("✅ কালেকশন সফলভাবে সংরক্ষণ করা হয়েছে");
      setShowModal(false);
      setForm({
        customerId: "",
        type: "LOAN",
        amount: "500",
        date: todayISO(),
        method: "CASH",
        note: "",
      });
      load();
    } catch (e: any) {
      setErr(e.message || "সংরক্ষণ ব্যর্থ হয়েছে");
    } finally {
      setBusy(false);
    }
  }

  function handlePrint() {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  }

  const pager = (target: number, label: string) => (
    <button
      type="button"
      onClick={() => setPage(target)}
      disabled={target < 1 || target > pageCount}
      className="min-w-9 h-9 px-2 rounded-lg border border-[#dce8e4] bg-white text-sm font-bold text-[#23463f] disabled:opacity-40"
    >
      {label}
    </button>
  );

  return (
    <div className="collection-page mx-auto max-w-5xl space-y-3.5 pb-8">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 10mm; }
          .collection-page { max-width: none !important; padding: 0 !important; }
          .no-print { display: none !important; }
          .print-hero { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      {/* Top bar — compact on phone */}
      <header className="no-print flex items-center gap-2 rounded-[18px] border border-[#dce8e4] bg-white p-2.5 shadow-[0_7px_24px_rgba(18,61,51,.07)] sm:gap-3 sm:p-3.5">
        <Link
          href="/admin"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] border border-[#dce8e4] bg-white text-2xl font-black text-[#07866b]"
          aria-label="পেছনে"
        >
          ←
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[18px] font-black leading-tight text-[#18352f] sm:text-[22px]">দৈনিক কালেকশন</h1>
          <p className="truncate text-[11px] text-[#75847f]">তারিখ: {banglaDate}</p>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="flex h-11 shrink-0 items-center gap-1 rounded-xl border border-[#dce8e4] bg-white px-2.5 text-[12px] font-extrabold text-[#23463f] sm:px-3.5"
        >
          🖨️<span className="hidden sm:inline">A4 PDF প্রিন্ট</span>
        </button>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="flex h-11 shrink-0 items-center rounded-xl bg-[#07866b] px-2.5 text-[12px] font-extrabold text-white shadow-sm sm:px-3.5"
        >
          ＋ <span className="ml-0.5">নতুন</span>
        </button>
      </header>

      {msg && (
        <div className="no-print rounded-xl border border-[#bce8d2] bg-[#eaf8f2] p-3 text-xs font-bold text-[#087f55]">{msg}</div>
      )}
      {err && (
        <div className="no-print rounded-xl border border-[#fecaca] bg-[#fff0f0] p-3 text-xs font-bold text-[#b82e2e]">⚠️ {err}</div>
      )}

      {/* Navy report hero */}
      <section className="print-hero overflow-hidden rounded-[22px] bg-gradient-to-br from-[#082f5f] to-[#0c417b] p-4 text-white shadow-[0_12px_30px_rgba(8,47,95,.16)] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
          <img
            src="/banner.jpg"
            alt="RMF Micro Finance"
            className="h-[86px] w-full rounded-[14px] object-cover object-left sm:h-[120px] sm:w-[240px] sm:shrink-0"
          />
          <div className="min-w-0">
            <h2 className="m-0 text-[20px] font-black leading-tight sm:text-[26px]">দৈনিক কালেকশন রিপোর্ট</h2>
            <p className="mt-1 text-[13px] opacity-95">RMF Micro Finance</p>
            <p className="mt-0.5 text-[12px] opacity-90">📅 তারিখ: {shortDate}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3.5">
          <article className="flex min-h-[80px] items-center gap-2.5 rounded-[15px] border border-white/15 bg-white/10 p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white/15 text-lg font-black text-[#6be19a]">৳</div>
            <div>
              <span className="block text-[11px] opacity-90">মোট আদায়</span>
              <strong className="mt-0.5 block text-[16px] font-black sm:text-[20px]">{taka(totalAll)}</strong>
            </div>
          </article>
          <article className="flex min-h-[80px] items-center gap-2.5 rounded-[15px] border border-white/15 bg-white/10 p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white/15 text-lg font-black text-[#56b8ff]">▤</div>
            <div>
              <span className="block text-[11px] opacity-90">কিস্তি আদায়</span>
              <strong className="mt-0.5 block text-[16px] font-black sm:text-[20px]">{taka(totalLoanColl)}</strong>
            </div>
          </article>
          <article className="flex min-h-[80px] items-center gap-2.5 rounded-[15px] border border-white/15 bg-white/10 p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white/15 text-lg font-black text-[#c88aff]">◉</div>
            <div>
              <span className="block text-[11px] opacity-90">সঞ্চয় আদায়</span>
              <strong className="mt-0.5 block text-[16px] font-black sm:text-[20px]">{taka(totalSavColl)}</strong>
            </div>
          </article>
          <article className="flex min-h-[80px] items-center gap-2.5 rounded-[15px] border border-white/15 bg-white/10 p-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] bg-white/15 text-lg font-black text-[#ff827d]">♟</div>
            <div>
              <span className="block text-[11px] opacity-90">মোট গ্রাহক</span>
              <strong className="mt-0.5 block text-[16px] font-black sm:text-[20px]">{uniqueCustomers} জন</strong>
            </div>
          </article>
        </div>
      </section>

      {/* Customer select strip */}
      <section className="no-print flex flex-col gap-3 rounded-[20px] border border-[#dce8e4] bg-white p-4 shadow-[0_8px_24px_rgba(18,61,51,.06)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eaf7f2] text-lg text-[#07866b]">▣</div>
          <div>
            <h3 className="m-0 text-[16px] font-extrabold text-[#18352f]">সম্পূর্ণ কালেকশন তালিকা</h3>
            <p className="m-0 text-[12px] text-[#75847f]">গ্রাহক নির্বাচন করুন এবং রিপোর্টটি দেখুন</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowPicker(true)}
          className="h-11 w-full rounded-xl bg-[#eaf7f2] px-4 text-[13px] font-extrabold text-[#07866b] sm:w-auto"
        >
          ♟ গ্রাহক নির্বাচন করুন
        </button>
      </section>

      {/* Collection table */}
      <section className="rounded-[20px] border border-[#dce8e4] bg-white p-3.5 shadow-[0_8px_24px_rgba(18,61,51,.06)] sm:p-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h3 className="m-0 text-[16px] font-extrabold text-[#18352f] sm:text-[18px]">কালেকশন তালিকা</h3>
            <p className="m-0 text-[12px] text-[#75847f]">আজকের কালেকশনের বিস্তারিত তথ্য</p>
          </div>
          <span className="rounded-full bg-[#eaf7f2] px-3 py-1.5 text-[11px] font-extrabold text-[#07866b]">
            {rows.length} রেকর্ড
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="px-3 py-8 text-center text-[#75847f]">
            <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf7f2] text-lg text-[#07866b]">✓</div>
            <p className="mt-2 mb-0 text-[15px] font-bold">কোনো কালেকশন পাওয়া যায়নি।</p>
            <small className="text-[12px]">
              উপরে <b>নতুন কালেকশন</b> বাটনে চাপ দিয়ে কালেকশন যোগ করুন।
            </small>
          </div>
        ) : (
          <>
            <p className="no-print mb-2 text-[11px] font-bold text-[#07866b] sm:hidden">← টেবিল সোয়াইপ করে সব কলাম দেখুন</p>
            <div className="overflow-x-auto rounded-[14px] border border-[#dce8e4]">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#082f5f] text-white">
                    {["ক্রমিক", "গ্রাহকের নাম", "মোবাইল নম্বর", "মাধ্যম", "কিস্তি", "বকেয়া", "প্রদেয়", "পরিশোধ", "অবশিষ্ট", "সময়"].map((h) => (
                      <th key={h} className="whitespace-nowrap px-2.5 py-2.5 text-[11px] font-bold sm:px-3">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((c, i) => {
                    const idx = (page - 1) * PAGE_SIZE + i;
                    return (
                      <tr key={c.id || idx} className="even:bg-[#fbfdfc]">
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">{idx + 1}</td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px] font-extrabold text-[#18352f]">
                          {c.customer?.name || c.name || "গ্রাহক"}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">
                          {c.customer?.mobile || "—"}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">{methodLabel(c.method)}</td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">
                          {c.loan > 0 ? installmentLabel(c.installmentNo - 1) : "সঞ্চয়"}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">{taka(c.due)}</td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">{taka(c.paid)}</td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px] font-bold text-[#07866b]">
                          {taka(c.paid)}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px] font-bold text-[#07866b]">
                          {taka(c.remaining)}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">{safeTime(c.date || c.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="bg-[#f1f8f5] font-extrabold">
                    <td className="px-2.5 py-2.5 text-[12px]" colSpan={5}>
                      মোট রেকর্ড: {rows.length} জন
                    </td>
                    <td className="px-2.5 py-2.5 text-[12px]">{taka(rows.reduce((s, r) => s + r.due, 0))}</td>
                    <td className="px-2.5 py-2.5 text-[12px]">{taka(totalAll)}</td>
                    <td className="px-2.5 py-2.5 text-[12px]">{taka(totalAll)}</td>
                    <td className="px-2.5 py-2.5 text-[12px]">{taka(rows.reduce((s, r) => s + r.remaining, 0))}</td>
                    <td className="px-2.5 py-2.5 text-[12px]">—</td>
                  </tr>
                </tfoot>
              </table>
            </div>

            <div className="no-print mt-3 flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#75847f]">
                মোট রেকর্ড: {rows.length} জন
              </span>
              <div className="flex gap-1.5">
                {pager(1, "«")}
                {pager(page - 1, "‹")}
                <span className="grid h-9 min-w-9 place-items-center rounded-lg bg-[#07866b] text-sm font-black text-white">
                  {page}
                </span>
                {pager(page + 1, "›")}
                {pager(pageCount, "»")}
              </div>
            </div>
          </>
        )}
      </section>

      {/* PDF preview card */}
      <section className="rounded-[20px] border border-[#dce8e4] bg-white p-4 shadow-[0_8px_24px_rgba(18,61,51,.06)] sm:p-5">
        <div className="flex flex-col gap-3 border-b border-[#dce8e4] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/banner.jpg"
              alt="RMF"
              className="h-[58px] w-[110px] rounded-[10px] object-cover object-left sm:h-[75px] sm:w-[150px]"
            />
            <div>
              <h3 className="m-0 text-[16px] font-black text-[#18352f] sm:text-[20px]">দৈনিক কালেকশন রিপোর্ট</h3>
              <p className="m-0 text-[12px] text-[#75847f]">RMF Micro Finance</p>
              <p className="m-0 text-[12px] text-[#75847f]">তারিখ: {shortDate}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handlePrint}
            className="no-print h-11 w-full rounded-xl bg-[#07866b] px-4 text-[13px] font-extrabold text-white sm:w-auto"
          >
            ▣ PDF ডাউনলোড / Print
          </button>
        </div>

        {rows.length === 0 ? (
          <div className="border-b border-[#dce8e4] py-7 text-center text-[13px] text-[#75847f]">কোনো কালেকশন পাওয়া যায়নি।</div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr>
                  {["ক্রমিক", "গ্রাহকের নাম", "মাধ্যম", "কিস্তি", "সংখ্যা", "মোট টাকা", "সময়"].map((h) => (
                    <th key={h} className="whitespace-nowrap border-b border-[#dce8e4] bg-[#f1f7f5] px-2.5 py-2.5 text-[11px] font-bold text-[#18352f]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((c, i) => (
                  <tr key={`pdf-${c.id || i}`}>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px]">{i + 1}</td>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px] font-bold">
                      {c.customer?.name || "গ্রাহক"}
                    </td>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px]">{methodLabel(c.method)}</td>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px]">
                      {c.loan > 0 ? installmentLabel(c.installmentNo - 1) : "সঞ্চয়"}
                    </td>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px]">1</td>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px] font-extrabold">{taka(c.paid)}</td>
                    <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2 text-[12px]">{safeTime(c.date || c.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex flex-col gap-2 pt-1 text-[12px] text-[#75847f] sm:flex-row sm:items-center sm:justify-between">
          <div>
            RMF Micro Finance <span className="mx-1.5">•</span> আপনার স্বপ্ন, আমাদের উদ্যোগ
          </div>
          <strong className="text-[15px] font-black text-[#07866b]">মোট কালেকশন: {taka(totalAll)}</strong>
        </div>
      </section>

      <CustomerPickerModal
        isOpen={showPicker}
        onClose={() => setShowPicker(false)}
        selectedCustomerId={form.customerId}
        customers={customers}
        onSelect={(c) => {
          setForm({ ...form, customerId: c.id });
          setShowPicker(false);
          setShowModal(true);
        }}
      />

      {showModal && (
        <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4">
          <form
            onSubmit={submitCollection}
            className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-t-[28px] border border-[#e4eee9] bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
          >
            <div className="flex items-center justify-between border-b border-[#edf3f0] pb-3">
              <div className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#eaf8f2] text-sm font-bold text-[#087f55]">🧾</div>
                <h3 className="text-sm font-extrabold text-[#17352d]">নতুন কালেকশন এন্ট্রি</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="grid h-8 w-8 place-items-center rounded-full bg-[#f6faf8] text-sm font-bold text-[#789089]"
              >
                ✕
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">গ্রাহক নির্বাচন</label>
              {selectedCustomer ? (
                <div className="flex items-center justify-between rounded-2xl border border-[#bce8d2] bg-[#eaf8f2] p-3">
                  <div className="flex items-center gap-2.5">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#087f55] text-sm font-bold text-white">
                      {(selectedCustomer.name || "গ")[0]}
                    </div>
                    <div>
                      <strong className="block text-xs font-black text-[#17352d]">{selectedCustomer.name}</strong>
                      <small className="text-[10px] font-semibold text-[#087f55]">{selectedCustomer.mobile}</small>
                    </div>
                  </div>
                  <button type="button" onClick={() => setShowPicker(true)} className="text-xs font-bold text-[#087f55] underline">
                    পরিবর্তন
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPicker(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#087f55]/40 bg-[#f6faf8] px-4 py-3 text-xs font-bold text-[#087f55]"
                >
                  <span>👥</span>
                  <span>গ্রাহক নির্বাচন করুন</span>
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">কালেকশনের ধরন</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input font-bold">
                <option value="LOAN">ঋণের কিস্তি কালেকশন</option>
                <option value="SAVINGS">সঞ্চয় জমা কালেকশন</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">মাধ্যম</label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="input font-bold">
                <option value="CASH">ক্যাশ (নগদ)</option>
                <option value="BKASH">বিকাশ (bKash)</option>
                <option value="NAGAD">নগদ (Nagad)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">পরিমাণ (টাকা)</label>
              <input
                type="number"
                required
                inputMode="numeric"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="যেমন: ৫০০"
                className="input text-base font-bold text-[#087f55]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">তারিখ</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="input font-medium"
              />
            </div>

            <div className="flex gap-2 pt-1">
              <button type="submit" disabled={busy || !form.customerId} className="btn-primary flex-1 py-3 text-xs font-bold disabled:opacity-50">
                {busy ? "সংরক্ষণ হচ্ছে..." : "✓ নিশ্চিত করুন"}
              </button>
              <button type="button" onClick={() => setShowModal(false)} className="btn-outline px-4 py-3 text-xs font-bold">
                বাতিল
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
