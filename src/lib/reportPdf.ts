// ─────────────────────────────────────────────────────────────
// Receipt + Monthly report PDF generators.
// Image-based (html2canvas + jsPDF) so Bangla renders with web fonts.
// Same proven multi-page A4 slicing approach as the statement PDF.
// ─────────────────────────────────────────────────────────────

function taka(n: number) {
  return "৳ " + Math.round(n || 0).toLocaleString();
}
function esc(v: any) {
  return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function inWords(n: number) {
  return Math.round(n || 0).toLocaleString("en-IN");
}

async function renderPdf(wrap: HTMLElement, filename: string, orientation: "portrait" | "landscape" = "portrait") {
  const { default: html2canvas } = await import("html2canvas");
  const { jsPDF } = await import("jspdf");
  document.body.appendChild(wrap);
  const canvas = await html2canvas(wrap, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
  document.body.removeChild(wrap);
  const img = canvas.toDataURL("image/png");
  const pdf = new jsPDF({ orientation, unit: "pt", format: "a4" });
  const pw = pdf.internal.pageSize.getWidth();
  const ph = pdf.internal.pageSize.getHeight();
  const iw = pw - 32;
  const ih = (canvas.height * iw) / canvas.width;
  const usable = ph - 32;
  let heightLeft = ih;
  let position = 16;
  pdf.addImage(img, "PNG", 16, position, iw, ih);
  heightLeft -= usable;
  while (heightLeft > 0) {
    position = heightLeft - ih + 16;
    pdf.addPage();
    pdf.addImage(img, "PNG", 16, position, iw, ih);
    heightLeft -= usable;
  }
  pdf.save(filename);
}

function baseWrap(width = "560px") {
  const wrap = document.createElement("div");
  Object.assign(wrap.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width,
    background: "#fff",
    padding: "22px",
    color: "#111",
    fontFamily: "Noto Sans Bengali, Hind Siliguri, system-ui, sans-serif",
  });
  return wrap;
}

// ── কিস্তি প্রাপ্তি রসিদ ────────────────────────────────────
export type Receipt = {
  companyName?: string;
  receiptNo?: string;
  date?: string;
  customerName: string;
  mobile: string;
  address?: string;
  loanNo?: string;
  purpose?: string;
  amount: number;
  method?: string;
  note?: string;
  paidAfter?: number;
  totalReceivable?: number;
  dueAfter?: number;
};

export async function generateReceiptPdf(r: Receipt) {
  const wrap = baseWrap("520px");
  const company = r.companyName || "RMF Micro Finance";
  const date = r.date ? new Date(r.date).toLocaleString() : new Date().toLocaleString();
  const methodLabel: any = { CASH: "নগদ", ONLINE: "অনলাইন", BANK: "ব্যাংক" };
  const cell = "border:1px solid #cbd5e1;padding:7px 9px;";
  const remaining = r.dueAfter != null ? r.dueAfter : r.totalReceivable != null && r.paidAfter != null ? Math.max(0, r.totalReceivable - r.paidAfter) : null;

  wrap.innerHTML =
    `<div style="border:2px solid #065f46;border-radius:10px;padding:16px">` +
    `<div style="text-align:center;border-bottom:2px dashed #94a3b8;padding-bottom:10px;margin-bottom:12px">` +
    `<div style="font-size:22px;font-weight:800;color:#065f46">${esc(company)}</div>` +
    `<div style="font-size:14px;font-weight:bold;margin-top:3px">কিস্তি প্রাপ্তি রসিদ</div>` +
    `<div style="font-size:11px;color:#64748b;margin-top:2px">Installment Payment Receipt</div>` +
    `</div>` +
    `<table style="width:100%;font-size:12px;margin-bottom:12px"><tr>` +
    `<td><b>রসিদ নং:</b> ${esc(r.receiptNo || "—")}</td>` +
    `<td style="text-align:right"><b>তারিখ:</b> ${esc(date)}</td></tr></table>` +
    `<table style="width:100%;font-size:12px;border-collapse:collapse;margin-bottom:12px">` +
    `<tr><td style="${cell}width:35%"><b>কাস্টমার</b></td><td style="${cell}">${esc(r.customerName)}</td></tr>` +
    `<tr><td style="${cell}"><b>মোবাইল</b></td><td style="${cell}">${esc(r.mobile)}</td></tr>` +
    (r.address ? `<tr><td style="${cell}"><b>ঠিকানা</b></td><td style="${cell}">${esc(r.address)}</td></tr>` : "") +
    (r.loanNo ? `<tr><td style="${cell}"><b>লোন নং</b></td><td style="${cell}">${esc(r.loanNo)}${r.purpose ? " • " + esc(r.purpose) : ""}</td></tr>` : "") +
    `<tr><td style="${cell}"><b>মাধ্যম</b></td><td style="${cell}">${esc(methodLabel[r.method || "CASH"] || r.method || "নগদ")}</td></tr>` +
    (r.note ? `<tr><td style="${cell}"><b>নোট</b></td><td style="${cell}">${esc(r.note)}</td></tr>` : "") +
    `</table>` +
    `<div style="text-align:center;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:12px;margin-bottom:12px">` +
    `<div style="font-size:12px;color:#047857;font-weight:bold">প্রাপ্ত পরিমাণ</div>` +
    `<div style="font-size:30px;font-weight:800;color:#065f46">${taka(r.amount)}</div>` +
    `<div style="font-size:10px;color:#64748b;margin-top:2px">মাত্র ${inWords(r.amount)} টাকা</div>` +
    `</div>` +
    (r.paidAfter != null || remaining != null
      ? `<table style="width:100%;font-size:12px;border-collapse:collapse;margin-bottom:8px"><tr>` +
        (r.totalReceivable != null ? `<td style="${cell}text-align:center"><b>মোট প্রাপ্য</b><br>${taka(r.totalReceivable)}</td>` : "") +
        (r.paidAfter != null ? `<td style="${cell}text-align:center"><b>মোট পরিশোধিত</b><br><span style="color:#059669">${taka(r.paidAfter)}</span></td>` : "") +
        (remaining != null ? `<td style="${cell}text-align:center"><b>বকেয়া</b><br><span style="color:#dc2626;font-weight:bold">${taka(remaining)}</span></td>` : "") +
        `</tr></table>`
      : "") +
    `<div style="display:flex;justify-content:space-between;margin-top:34px;font-size:11px;color:#334155">` +
    `<div style="text-align:center"><div style="border-top:1px solid #94a3b8;padding-top:4px;width:120px">কাস্টমারের স্বাক্ষর</div></div>` +
    `<div style="text-align:center"><div style="border-top:1px solid #94a3b8;padding-top:4px;width:120px">অফিসারের স্বাক্ষর</div></div>` +
    `</div>` +
    `<div style="text-align:center;font-size:9px;color:#94a3b8;margin-top:14px">এটি একটি কম্পিউটার-জেনারেটেড রসিদ • ${esc(company)}</div>` +
    `</div>`;

  const no = (r.receiptNo || "receipt").replace(/[^\w-]/g, "_");
  await renderPdf(wrap, `receipt-${no}.pdf`, "portrait");
}

// ── মাসিক রিপোর্ট ───────────────────────────────────────────
export type MonthlyReport = {
  companyName?: string;
  monthLabel: string;
  collectionLoan: number;
  collectionSaving: number;
  totalCollection: number;
  disbursed: number;
  expenses: number;
  savingsDeposit: number;
  savingsWithdraw: number;
  newCustomers: number;
  collectionCount: number;
  daily: { date: string; loan: number; saving: number }[];
};

export async function generateMonthlyReportPdf(m: MonthlyReport) {
  const wrap = baseWrap("560px");
  const company = m.companyName || "RMF Micro Finance";
  const cell = "border:1px solid #cbd5e1;padding:5px 7px;";
  const th = cell + "background:#eef2ff;font-weight:bold;";
  const box = "border:1px solid #e2e8f0;border-radius:8px;padding:10px;text-align:center;";

  const rows = m.daily
    .filter((d) => d.loan > 0 || d.saving > 0)
    .map(
      (d) =>
        `<tr><td style="${cell}">${esc(d.date)}</td>` +
        `<td style="${cell}text-align:right">${taka(d.loan)}</td>` +
        `<td style="${cell}text-align:right">${taka(d.saving)}</td>` +
        `<td style="${cell}text-align:right;font-weight:bold">${taka(d.loan + d.saving)}</td></tr>`
    )
    .join("");

  wrap.innerHTML =
    `<div style="text-align:center;border-bottom:3px solid #065f46;padding-bottom:8px;margin-bottom:14px">` +
    `<div style="font-size:22px;font-weight:800;color:#065f46">${esc(company)}</div>` +
    `<div style="font-size:14px;font-weight:bold;margin-top:2px">মাসিক রিপোর্ট — ${esc(m.monthLabel)}</div>` +
    `</div>` +
    `<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px"><tr>` +
    `<td style="${box}"><b>মোট আদায়</b><br><span style="color:#065f46;font-weight:bold;font-size:15px">${taka(m.totalCollection)}</span></td>` +
    `<td style="${box}"><b>লোন প্রদান</b><br><span style="font-weight:bold;font-size:15px">${taka(m.disbursed)}</span></td>` +
    `<td style="${box}"><b>খরচ</b><br><span style="color:#dc2626;font-weight:bold;font-size:15px">${taka(m.expenses)}</span></td>` +
    `</tr><tr>` +
    `<td style="${box}"><b>সঞ্চয় জমা</b><br><span style="color:#059669;font-weight:bold">${taka(m.savingsDeposit)}</span></td>` +
    `<td style="${box}"><b>সঞ্চয় উত্তোলন</b><br><span style="color:#ea580c;font-weight:bold">${taka(m.savingsWithdraw)}</span></td>` +
    `<td style="${box}"><b>নতুন কাস্টমার</b><br><b style="font-size:15px">${m.newCustomers} জন</b></td>` +
    `</tr></table>` +
    `<table style="width:100%;font-size:12px;border-collapse:collapse;margin-bottom:12px">` +
    `<tr><td style="${cell}"><b>লোন কিস্তি আদায়</b></td><td style="${cell}text-align:right">${taka(m.collectionLoan)}</td></tr>` +
    `<tr><td style="${cell}"><b>সঞ্চয় আদায় (কালেকশন)</b></td><td style="${cell}text-align:right">${taka(m.collectionSaving)}</td></tr>` +
    `<tr><td style="${cell}"><b>মোট কালেকশন এন্ট্রি</b></td><td style="${cell}text-align:right">${m.collectionCount}টি</td></tr>` +
    `</table>` +
    `<div style="font-weight:bold;font-size:13px;margin:8px 0 4px;color:#065f46">📅 দিনভিত্তিক আদায়</div>` +
    `<table style="border-collapse:collapse;width:100%;font-size:11px"><thead><tr>` +
    `<th style="${th}">তারিখ</th><th style="${th}">লোন কিস্তি</th><th style="${th}">সঞ্চয়</th><th style="${th}">মোট</th></tr></thead>` +
    `<tbody>${rows || `<tr><td colspan="4" style="${cell}text-align:center">এই মাসে এখনো কোনো আদায় নেই</td></tr>`}</tbody></table>` +
    `<div style="margin-top:16px;font-size:10px;color:#64748b;text-align:center;border-top:1px solid #e2e8f0;padding-top:6px">তৈরি: ${new Date().toLocaleString()} • ${esc(company)}</div>`;

  const safe = m.monthLabel.replace(/[^\w\u0980-\u09FF-]/g, "_");
  await renderPdf(wrap, `monthly-report-${safe}.pdf`, "portrait");
}
