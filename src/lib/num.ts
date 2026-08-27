// Optional Bangla-numeral formatting. Toggled from Settings (localStorage
// "rmf_bn"). Applied via formatters (NOT DOM mutation) so it's safe/stable.

import { loanSchedule } from "@/lib/schedule";

export function bnOn(): boolean {
  try {
    if (typeof localStorage !== "undefined" && localStorage.getItem("rmf_lang") === "en") return false;
    return typeof localStorage !== "undefined" && localStorage.getItem("rmf_bn") === "1";
  } catch {
    return false;
  }
}

export function toBn(s: string): string {
  return s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
}

export function taka(n: number): string {
  const s = "৳ " + (Number(n) || 0).toLocaleString();
  return bnOn() ? toBn(s) : s;
}

/** Simple 0-100 repayment score from a customer's loans (server + client safe). */
export function creditScore(loans: any[]): { score: number; paid: number; overdue: number } | null {
  const active = (loans || []).filter((l: any) => l.status === "ACTIVE");
  if (active.length === 0) return null;
  let paid = 0;
  let overdue = 0;
  for (const l of active) {
    const s = loanSchedule(l);
    paid += s.paid;
    overdue += s.overdueCount;
  }
  const denom = paid + overdue;
  const base = denom > 0 ? Math.round((paid / denom) * 100) : 80; // no due yet -> neutral-good
  return { score: Math.max(0, Math.min(100, base)), paid, overdue };
}

export function scoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-100 text-emerald-700";
  if (score >= 50) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}
