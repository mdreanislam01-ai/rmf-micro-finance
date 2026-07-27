export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, calcLoan, ok } from "@/lib/utils";
import { audit } from "@/lib/audit";

/** All loans with due info */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const loans = await prisma.loan.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      customer: { select: { id: true, name: true, mobile: true } },
      payments: true,
    },
  });
  return ok({
    loans: loans.map((l) => ({
      ...l,
      paid: l.payments.reduce((s, p) => s + p.amount, 0),
      due: Math.max(0, l.totalReceivable - l.payments.reduce((s, p) => s + p.amount, 0)),
    })),
  });
});

/**
 * Create a loan.
 * Auto-calculates service charge, total receivable and installment amount,
 * and records the disbursement as a company Payment (LOAN_DISBURSE).
 */
export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const body = await req.json();
  const {
    customerId,
    principal,
    serviceChargePct = 0,
    installmentCount,
    frequency = "WEEKLY",
    purpose,
  } = body;

  if (!customerId) throw new ApiError(400, "কাস্টমার নির্বাচন করুন");
  const p = Number(principal);
  const n = Number(installmentCount);
  if (!p || p <= 0) throw new ApiError(400, "লোনের পরিমাণ সঠিক দিন");
  if (!n || n <= 0) throw new ApiError(400, "কিস্তি সংখ্যা সঠিক দিন");

  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) throw new ApiError(404, "কাস্টমার পাওয়া যায়নি");

  const { serviceCharge, totalReceivable, installmentAmount } = calcLoan(
    p,
    Number(serviceChargePct),
    n
  );

  const loan = await prisma.loan.create({
    data: {
      customerId,
      principal: p,
      serviceChargePct: Number(serviceChargePct),
      installmentCount: n,
      installmentAmount: Math.round(installmentAmount * 100) / 100,
      totalReceivable: Math.round(totalReceivable * 100) / 100,
      frequency,
      purpose: purpose || null,
    },
  });

  // লোন প্রদানের পেমেন্ট এন্ট্রি (cash outflow)
  await prisma.payment.create({
    data: {
      type: "LOAN_DISBURSE",
      amount: p,
      description: `লোন প্রদান — ${customer.name} (${customer.mobile})${purpose ? `, ${purpose}` : ""}`,
      customerId,
    },
  });

  // অটো নোটিফিকেশন
  await prisma.notification.create({
    data: {
      title: "নতুন লোন অনুমোদিত",
      body: `আপনার ৳${p.toLocaleString()} লোন অনুমোদিত হয়েছে। কিস্তি: ৳${loan.installmentAmount.toLocaleString()} × ${n} (${frequency === "DAILY" ? "দৈনিক" : frequency === "WEEKLY" ? "সাপ্তাহিক" : "মাসিক"})।`,
      type: "GENERAL",
      customerId,
    },
  });

  await audit(req, { action: "LOAN_CREATE", targetType: "Loan", targetId: loan.id, detail: `${customer.name} ৳${loan.principal}` });

  return ok({ success: true, loan, serviceCharge, totalReceivable, installmentAmount });
});
