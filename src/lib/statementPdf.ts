// ─────────────────────────────────────────────────────────────
// Client-side customer statement PDF.
// Image-based (html2canvas + jsPDF) so Bangla text renders with the
// app's web fonts. Reuses the proven multi-page A4 slicing approach
// already used by the admin daily-collection PDF.
// Used by BOTH the customer portal (self-service) and the admin
// customer profile (officer download).
// ─────────────────────────────────────────────────────────────

import { bnOn, toBn } from "@/lib/num";

function taka(n: number) {
  const s = "৳ " + Math.round(n || 0).toLocaleString();
  return bnOn() ? toBn(s) : s;
}
function dt(s: string) {
  try {
    return new Date(s).toLocaleString();
  } catch {
    return s || "";
  }
}
function esc(v: any) {
  return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export async function generateStatementPdf(data: any, companyName = "RMF Micro Finance") {
  const { default: html2canvas } = await import("html2canvas");
  const { jsPDF } = await import("jspdf");

  const p = data.profile || data.customer || {};
  const loans = data.loans || [];
  const savingTx = data.savingTx || [];
  const collections = data.collections || [];
  const online = data.onlinePayments || [];

  const cell = "border:1px solid #cbd5e1;padding:5px 6px;";
  const th = cell + "background:#eef2ff;font-weight:bold;";

  const loanRows = loans
    .map(
      (l: any) =>
        `<tr><td style="${cell}">#${esc(String(l.id).slice(-6))}</td>` +
        `<td style="${cell}text-align:right">${taka(l.principal)}</td>` +
        `<td style="${cell}text-align:right">${taka(l.totalReceivable)}</td>` +
        `<td style="${cell}text-align:right;color:#059669">${taka(l.paid)}</td>` +
        `<td style="${cell}text-align:right;color:#dc2626;font-weight:bold">${taka(l.due)}</td>` +
        `<td style="${cell}">${l.status === "ACTIVE" ? "সক্রিয়" : "পরিশোধিত"}</td></tr>`
    )
    .join("");

  const savRows = savingTx
    .slice(0, 80)
    .map(
      (x: any) =>
        `<tr><td style="${cell}">${dt(x.createdAt)}</td>` +
        `<td style="${cell}">${x.type === "DEPOSIT" ? "জমা" : "উত্তোলন"}</td>` +
        `<td style="${cell}text-align:right;color:${x.type === "DEPOSIT" ? "#059669" : "#ea580c"};font-weight:bold">${x.type === "DEPOSIT" ? "+" : "-"} ${taka(x.amount)}</td>` +
        `<td style="${cell}">${esc(x.note || "—")}</td></tr>`
    )
    .join("");

  const colRows = collections
    .slice(0, 80)
    .map(
      (c: any) =>
        `<tr><td style="${cell}">${dt(c.date)}</td>` +
        `<td style="${cell}text-align:right">${taka(c.loanAmount)}</td>` +
        `<td style="${cell}text-align:right">${taka(c.savingAmount)}</td>` +
        `<td style="${cell}text-align:right;font-weight:bold">${taka((c.loanAmount || 0) + (c.savingAmount || 0))}</td>` +
        `<td style="${cell}">${esc(c.method || "")}</td></tr>`
    )
    .join("");

  const onRows = online
    .slice(0, 60)
    .map(
      (o: any) =>
        `<tr><td style="${cell}">${dt(o.createdAt)}</td>` +
        `<td style="${cell}">${o.purpose === "LOAN_INSTALLMENT" ? "লোন কিস্তি" : "সঞ্চয় জমা"}</td>` +
        `<td style="${cell}text-align:right">${taka(o.amount)}</td>` +
        `<td style="${cell}">${esc(o.method || "")}</td>` +
        `<td style="${cell}">${o.status === "SUCCESS" ? "সফল" : o.status === "PENDING" ? "অপেক্ষমাণ" : "ব্যর্থ"}</td></tr>`
    )
    .join("");

  const wrap = document.createElement("div");
  Object.assign(wrap.style, {
    position: "fixed",
    left: "-10000px",
    top: "0",
    width: "560px",
    background: "#fff",
    padding: "18px",
    color: "#111",
    fontFamily: "Noto Sans Bengali, Hind Siliguri, system-ui, sans-serif",
  });
  wrap.innerHTML =
    `<div style="text-align:center;border-bottom:3px solid #065f46;padding-bottom:8px;margin-bottom:12px">` +
    `<div style="font-size:22px;font-weight:800;color:#065f46">${esc(companyName)}</div>` +
    `<div style="font-size:13px;color:#334155;margin-top:2px">কাস্টমার লেনদেন স্টেটমেন্ট</div>` +
    `</div>` +
    `<table style="width:100%;font-size:12px;margin-bottom:6px">` +
    `<tr><td><b>নাম:</b> ${esc(p.name)}</td><td style="text-align:right"><b>মোবাইল:</b> ${esc(p.mobile)}</td></tr>` +
    `<tr><td><b>ঠিকানা:</b> ${esc(p.address || "—")}</td><td style="text-align:right"><b>যোগদান:</b> ${p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}</td></tr>` +
    `</table>` +
    `<table style="width:100%;font-size:12px;margin:8px 0 14px;border-collapse:collapse"><tr>` +
    `<td style="${cell}text-align:center"><b>সঞ্চয় ব্যালেন্স</b><br><span style="color:#059669;font-weight:bold;font-size:14px">${taka(data.savingBalance)}</span></td>` +
    `<td style="${cell}text-align:center"><b>মোট বকেয়া</b><br><span style="color:#dc2626;font-weight:bold;font-size:14px">${taka(data.totalDue)}</span></td>` +
    `<td style="${cell}text-align:center"><b>সক্রিয় লোন</b><br><b style="font-size:14px">${data.activeLoans || 0}</b></td>` +
    `</tr></table>` +
    `<div style="font-weight:bold;font-size:13px;margin:8px 0 4px;color:#065f46">📄 লোন সারাংশ</div>` +
    `<table style="border-collapse:collapse;width:100%;font-size:11px"><thead><tr>` +
    `<th style="${th}">লোন</th><th style="${th}">মূল</th><th style="${th}">প্রাপ্য</th><th style="${th}">পরিশোধিত</th><th style="${th}">বকেয়া</th><th style="${th}">স্ট্যাটাস</th></tr></thead>` +
    `<tbody>${loanRows || `<tr><td colspan="6" style="${cell}text-align:center">কোনো লোন নেই</td></tr>`}</tbody></table>` +
    `<div style="font-weight:bold;font-size:13px;margin:14px 0 4px;color:#065f46">💰 সঞ্চয় লেনদেন</div>` +
    `<table style="border-collapse:collapse;width:100%;font-size:11px"><thead><tr>` +
    `<th style="${th}">তারিখ</th><th style="${th}">ধরন</th><th style="${th}">পরিমাণ</th><th style="${th}">নোট</th></tr></thead>` +
    `<tbody>${savRows || `<tr><td colspan="4" style="${cell}text-align:center">কোনো লেনদেন নেই</td></tr>`}</tbody></table>` +
    `<div style="font-weight:bold;font-size:13px;margin:14px 0 4px;color:#065f46">🧾 অফিস কালেকশন</div>` +
    `<table style="border-collapse:collapse;width:100%;font-size:11px"><thead><tr>` +
    `<th style="${th}">তারিখ</th><th style="${th}">লোন</th><th style="${th}">সঞ্চয়</th><th style="${th}">মোট</th><th style="${th}">মাধ্যম</th></tr></thead>` +
    `<tbody>${colRows || `<tr><td colspan="5" style="${cell}text-align:center">নেই</td></tr>`}</tbody></table>` +
    `<div style="font-weight:bold;font-size:13px;margin:14px 0 4px;color:#065f46">🌐 অনলাইন পেমেন্ট</div>` +
    `<table style="border-collapse:collapse;width:100%;font-size:11px"><thead><tr>` +
    `<th style="${th}">তারিখ</th><th style="${th}">খাত</th><th style="${th}">পরিমাণ</th><th style="${th}">মাধ্যম</th><th style="${th}">স্ট্যাটাস</th></tr></thead>` +
    `<tbody>${onRows || `<tr><td colspan="5" style="${cell}text-align:center">নেই</td></tr>`}</tbody></table>` +
    `<div style="margin-top:16px;font-size:10px;color:#64748b;text-align:center;border-top:1px solid #e2e8f0;padding-top:6px">তৈরি: ${new Date().toLocaleString()} • ${esc(companyName)}</div>`;

  document.body.appendChild(wrap);
  const canvas = await html2canvas(wrap, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
  document.body.removeChild(wrap);

  const img = canvas.toDataURL("image/png");
  const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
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
  const safe = String(p.name || "customer").replace(/[^\w\u0980-\u09FF-]/g, "_");
  pdf.save(`statement-${safe}.pdf`);
}
