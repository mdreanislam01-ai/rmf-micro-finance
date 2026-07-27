// Pure loan-schedule helpers (server + client safe). No DB / no side effects.

export function stepDays(freq?: string): number {
  return freq === "DAILY" ? 1 : freq === "MONTHLY" ? 30 : 7;
}

export function paidInstallments(loan: any): number {
  const n = loan?.installmentCount || 0;
  if (Array.isArray(loan?.payments)) return Math.min(n, loan.payments.length);
  const paid = loan?.paid || 0;
  const amt = loan?.installmentAmount || 0;
  return amt > 0 ? Math.min(n, Math.round(paid / amt)) : 0;
}

export function loanSchedule(loan: any, now: Date = new Date()) {
  const n = loan?.installmentCount || 0;
  const start = new Date(loan?.startDate || Date.now());
  const step = stepDays(loan?.frequency);
  const paid = paidInstallments(loan);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  let overdueCount = 0;
  let nextDueIndex = -1;
  let nextDueDate: Date | null = null;
  for (let i = 0; i < n; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i * step);
    d.setHours(0, 0, 0, 0);
    if (i >= paid) {
      if (nextDueIndex === -1) {
        nextDueIndex = i;
        nextDueDate = d;
      }
      if (d <= today) overdueCount++;
    }
  }
  const overdueDays =
    nextDueDate && nextDueDate <= today
      ? Math.floor((today.getTime() - nextDueDate.getTime()) / 86400000)
      : 0;
  const paidAmount = Array.isArray(loan?.payments)
    ? loan.payments.reduce((s: number, p: any) => s + (p.amount || 0), 0)
    : loan?.paid || 0;
  const outstanding = Math.max(0, (loan?.totalReceivable || 0) - paidAmount);
  const dueToday = nextDueDate ? nextDueDate.getTime() === today.getTime() : false;

  return {
    n,
    paid,
    step,
    overdueCount,
    overdueDays,
    nextDueIndex,
    nextDueDate,
    dueToday,
    outstanding,
    paidAmount,
  };
}

export function agingBucket(days: number): string {
  if (days <= 30) return "1-30";
  if (days <= 60) return "31-60";
  if (days <= 90) return "61-90";
  return "90+";
}
