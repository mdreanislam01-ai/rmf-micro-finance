/** Client-safe helpers (no server-only imports). */

export const taka = (n: number) =>
  "৳ " + (Number(n) || 0).toLocaleString("en-BD", { maximumFractionDigits: 2 });

export const bnDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

/**
 * Loan calculation helper.
 * Service charge is flat % on principal (common in microfinance).
 */
export function calcLoan(principal: number, serviceChargePct: number, installments: number) {
  const serviceCharge = (principal * serviceChargePct) / 100;
  const totalReceivable = principal + serviceCharge;
  const installmentAmount = installments > 0 ? totalReceivable / installments : 0;
  return { serviceCharge, totalReceivable, installmentAmount };
}
