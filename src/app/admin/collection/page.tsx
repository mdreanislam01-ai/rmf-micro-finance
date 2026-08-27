"use client";
import { t, getLang } from "@/lib/i18n";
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

function banglaShortDate(d = new Date()) {
  try {
    const loc = getLang() === "en" ? "en-GB" : "bn-BD";
    return new Intl.DateTimeFormat(loc, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(d);
  } catch {
    return new Date().toLocaleDateString("en-GB");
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
  if (n === 1) return t("১ম");
  if (n === 2) return t("২য়");
  if (n === 3) return t("৩য়");
  if (n === 4) return t("৪র্থ");
  if (n === 5) return t("৫ম");
  if (n === 6) return t("৬ষ্ঠ");
  return `${n} ${t("নং")}`;
}

function methodLabel(method?: string) {
  if (!method) return t("নগদ");
  const label = METHOD_BN[method.toUpperCase()] || method;
  return t(label);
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
      setErr(t("অনুগ্রহ করে একজন গ্রাহক নির্বাচন করুন"));
      return;
    }
    const amt = Number(form.amount) || 0;
    if (amt <= 0) {
      setErr(t("সঠিক টাকার পরিমাণ লিখুন"));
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
      if (!res.ok) throw new Error(d.error || t("কালেকশন এন্ট্রি করা যায়নি"));
      setMsg(t("✅ কালেকশন সফলভাবে সংরক্ষণ করা হয়েছে"));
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
      setErr(e.message || t("সংরক্ষণ ব্যর্থ হয়েছে"));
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

      {msg && (
        <div className="no-print rounded-xl border border-[#bce8d2] bg-[#eaf8f2] p-3 text-xs font-bold text-[#087f55]">{msg}</div>
      )}
      {err && (
        <div className="no-print rounded-xl border border-[#fecaca] bg-[#fff0f0] p-3 text-xs font-bold text-[#b82e2e]">⚠️ {err}</div>
      )}

      {/* Design 4 — mint customer-entry card */}
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="no-print flex w-full items-center gap-3 rounded-[20px] border border-[#cfe8df] bg-[#e7f6f1] px-3.5 py-3.5 text-left shadow-[0_8px_20px_rgba(8,127,98,.08)]"
      >
        <div className="relative grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#d8f0e8] text-[#0a7a62]">
          <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
            <rect x="12" y="8" width="22" height="28" rx="3" fill="#c7eadf" stroke="#0a7a62" strokeWidth="1.8" />
            <rect x="16" y="13" width="14" height="2.2" rx="1" fill="#0a7a62" opacity=".35" />
            <rect x="16" y="18" width="10" height="2.2" rx="1" fill="#0a7a62" opacity=".25" />
            <circle cx="31" cy="31" r="10" fill="#0a7a62" />
            <circle cx="31" cy="28" r="3.2" fill="#e7f6f1" />
            <path d="M24.5 38.5c1.4-4 4.2-6 6.5-6s5.1 2 6.5 6" fill="#e7f6f1" />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[16px] font-black leading-snug text-[#0a6b56]">
            {t("নতুন কালেকশন")} <span className="text-[13px] font-bold text-[#2f8f78]">{t("(গ্রাহক এন্ট্রি)")}</span>
          </h2>
          <p className="mt-0.5 text-[12px] leading-snug text-[#4e7d70]">{t("কে কে টাকা দিচ্ছে, কার কত বাকি আছে এন্ট্রি করুন")}</p>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#0a7a62] text-xl font-black text-white">›</span>
      </button>

      {/* Design 4 — white daily report + PDF */}
      <section className="print-hero rounded-[20px] border border-[#dce8e4] bg-white p-3.5 shadow-[0_8px_24px_rgba(18,61,51,.06)] sm:p-4">
        <div className="flex items-center gap-3">
          <img
            src="/banner.jpg"
            alt="RMF Micro Finance"
            className="h-[58px] w-[92px] shrink-0 rounded-[10px] object-cover object-left sm:h-[68px] sm:w-[120px]"
          />
          <div className="min-w-0">
            <h2 className="m-0 text-[16px] font-black leading-tight text-[#163c35] sm:text-[18px]">{t("দৈনিক কালেকশন রিপোর্ট")}</h2>
            <p className="m-0 mt-0.5 text-[12px] text-[#74857f]">RMF Micro Finance</p>
            <p className="m-0 text-[11px] text-[#74857f]">{t("তারিখ")}: {shortDate}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="no-print mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0a7a62] text-[13px] font-extrabold text-white"
        >
          <span className="grid h-5 w-5 place-items-center rounded bg-white/15 text-[11px]">▣</span>
          {t("PDF ডাউনলোড / Print")}
        </button>
      </section>

      {/* Collection table */}
      <section className="rounded-[20px] border border-[#dce8e4] bg-white p-3.5 shadow-[0_8px_24px_rgba(18,61,51,.06)] sm:p-5">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h3 className="m-0 text-[16px] font-extrabold text-[#18352f] sm:text-[18px]">{t("কালেকশন তালিকা")}</h3>
            <p className="m-0 text-[12px] text-[#75847f]">{t("আজকের কালেকশনের বিস্তারিত তথ্য")}</p>
          </div>
          <span className="rounded-full bg-[#eaf7f2] px-3 py-1.5 text-[11px] font-extrabold text-[#07866b]">
            {rows.length} {t("রেকর্ড")}
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="px-3 py-8 text-center text-[#75847f]">
            <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf7f2] text-lg text-[#07866b]">✓</div>
            <p className="mt-2 mb-0 text-[15px] font-bold">{t("কোনো কালেকশন পাওয়া যায়নি।")}</p>
            <small className="text-[12px]">
              {t("উপরে")} <b>{t("নতুন কালেকশন")}</b> {t("বাটনে চাপ দিয়ে কালেকশন যোগ করুন।")}
            </small>
          </div>
        ) : (
          <>
            <p className="no-print mb-2 text-[11px] font-bold text-[#07866b] sm:hidden">{t("← টেবিল সোয়াইপ করে সব কলাম দেখুন")}</p>
            <div className="overflow-x-auto rounded-[14px] border border-[#dce8e4]">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#082f5f] text-white">
                    {["ক্রমিক", "গ্রাহকের নাম", "মোবাইল নম্বর", "মাধ্যম", "কিস্তি", "বকেয়া", "প্রদেয়", "পরিশোধ", "অবশিষ্ট", "সময়"].map((h) => (
                      <th key={t(h)} className="whitespace-nowrap px-2.5 py-2.5 text-[11px] font-bold sm:px-3">
                        {t(h)}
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
                          {c.customer?.name || c.name || t("গ্রাহক")}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">
                          {c.customer?.mobile || "—"}
                        </td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">{methodLabel(c.method)}</td>
                        <td className="whitespace-nowrap border-b border-[#dce8e4] px-2.5 py-2.5 text-[12px]">
                          {c.loan > 0 ? installmentLabel(c.installmentNo - 1) : t("সঞ্চয়")}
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
                      {t("মোট রেকর্ড")}: {rows.length} {t("জন")}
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
                {t("মোট রেকর্ড")}: {rows.length} {t("জন")}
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
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="grid h-10 w-10 place-items-center rounded-2xl border border-[#dfe9e6] text-lg font-black text-[#087f62]"
                aria-label={t("পেছনে")}
              >
                ←
              </button>
              <h3 className="text-[16px] font-black text-[#17352d]">{t("নতুন কালেকশন এন্ট্রি")}</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="grid h-10 w-10 place-items-center rounded-2xl border border-[#dfe9e6] text-xl font-bold text-[#087f62]"
              >
                ×
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-bold text-[#17352d]">{t("গ্রাহক নির্বাচন")}</label>
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="flex h-[52px] w-full items-center gap-3 rounded-[18px] border-[1.5px] border-[#cfdfda] bg-white px-3.5 text-left"
              >
                <span className="text-lg text-[#087f62]">👥</span>
                <strong className="min-w-0 flex-1 truncate text-[14px] font-semibold text-[#173b35]">
                  {selectedCustomer ? `${selectedCustomer.name} · ${selectedCustomer.mobile}` : t("গ্রাহক নির্বাচন করুন")}
                </strong>
                <span className="text-2xl leading-none text-[#87a39c]">›</span>
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">{t("কালেকশনের ধরন")}</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input font-bold">
                <option value="LOAN">{t("ঋণের কিস্তি কালেকশন")}</option>
                <option value="SAVINGS">{t("সঞ্চয় জমা কালেকশন")}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">{t("মাধ্যম")}</label>
              <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="input font-bold">
                <option value="CASH">{t("ক্যাশ (নগদ)")}</option>
                <option value="BKASH">{t("বিকাশ (bKash)")}</option>
                <option value="NAGAD">{t("নগদ (Nagad)")}</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">{t("পরিমাণ (টাকা)")}</label>
              <input
                type="number"
                required
                inputMode="numeric"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder={t("যেমন: ৫০০")}
                className="input text-base font-bold text-[#087f55]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#17352d]">{t("তারিখ")}</label>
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
                {busy ? t("সংরক্ষণ হচ্ছে...") : t("✓ নিশ্চিত করুন")}
              </button>
              <button type="button" onClick={() => setShowModal(false)} className="btn-outline px-4 py-3 text-xs font-bold">
                {t("বাতিল")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
