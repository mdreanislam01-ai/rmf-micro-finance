export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, calcLoan, ok } from "@/lib/utils";
import { audit } from "@/lib/audit";

type Ctx = { params: { id: string } };

/** Loan details with payment history */
export const GET = apiHandler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const loan = await prisma.loan.findUnique({
    where: { id: ctx.params.id },
    include: {
      customer: { select: { id: true, name: true, mobile: true } },
      payments: { orderBy: { paidAt: "desc" } },
    },
  });
  if (!loan) throw new ApiError(404, "লোন পাওয়া যায়নি");
  return ok({ loan });
});

/** Edit loan (admin can fix mistakes). Recalculates installment + total when amounts change. */
export const PUT = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const body = await req.json();

  const loan = await prisma.loan.findUnique({ where: { id: ctx.params.id } });
  if (!loan) throw new ApiError(404, "লোন পাওয়া যায়নি");

  // Start from current values, override with anything provided.
  const principal = body.principal != null ? Number(body.principal) : loan.principal;
  const serviceChargePct = body.serviceChargePct != null ? Number(body.serviceChargePct) : loan.serviceChargePct;
  const installmentCount = body.installmentCount != null ? Number(body.installmentCount) : loan.installmentCount;

  if (!principal || principal <= 0) throw new ApiError(400, "লোনের পরিমাণ সঠিক দিন");
  if (!installmentCount || installmentCount <= 0) throw new ApiError(400, "কিস্তি সংখ্যা সঠিক দিন");

  const { totalReceivable, installmentAmount } = calcLoan(principal, serviceChargePct, installmentCount);

  const data: any = {
    principal,
    serviceChargePct,
    installmentCount,
    installmentAmount: Math.round(installmentAmount * 100) / 100,
    totalReceivable: Math.round(totalReceivable * 100) / 100,
  };
  if ("frequency" in body) data.frequency = body.frequency;
  if ("purpose" in body) data.purpose = body.purpose || null;
  if ("status" in body) data.status = body.status;
  if ("penalty" in body) data.penalty = Number(body.penalty) || 0;
  if ("waiver" in body) data.waiver = Number(body.waiver) || 0;
  if ("restructuredAt" in body) data.restructuredAt = body.restructuredAt ? new Date(body.restructuredAt) : null;

  const updated = await prisma.loan.update({ where: { id: ctx.params.id }, data });
  await audit(req, { action: "LOAN_EDIT", targetType: "Loan", targetId: ctx.params.id, detail: `৳${updated.principal} / ${updated.status}` });
  return ok({ success: true, loan: updated });
});

/**
 * Delete a loan and all of its installment records.
 * The original LOAN_DISBURSE cash-out entry is intentionally kept for
 * accounting history (real money left the company); only the loan and
 * its installment (LoanPayment) rows are removed.
 */
export const DELETE = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const loan = await prisma.loan.findUnique({ where: { id: ctx.params.id } });
  if (!loan) throw new ApiError(404, "লোন পাওয়া যায়নি");

  await prisma.$transaction([
    prisma.loanPayment.deleteMany({ where: { loanId: loan.id } }),
    prisma.loan.delete({ where: { id: loan.id } }),
  ]);

  await audit(req, { action: "LOAN_DELETE", targetType: "Loan", targetId: loan.id, detail: `${loan.principal}` });

  return ok({ success: true });
});

/** Record a manual loan payment (office/cash) */
export const POST = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { amount, method = "CASH", note } = await req.json();
  const amt = Number(amount);
  if (!amt || amt <= 0) throw new ApiError(400, "সঠিক পরিমাণ দিন");

  const loan = await prisma.loan.findUnique({ where: { id: ctx.params.id }, include: { payments: true } });
  if (!loan) throw new ApiError(404, "লোন পাওয়া যায়নি");

  const payment = await prisma.loanPayment.create({
    data: { loanId: loan.id, amount: amt, method, note: note || null },
  });

  const paid = loan.payments.reduce((s, p) => s + p.amount, 0) + amt;
  if (paid >= loan.totalReceivable) {
    await prisma.loan.update({ where: { id: loan.id }, data: { status: "PAID" } });
  }

  await audit(req, { action: "PAYMENT_CREATE", targetType: "Loan", targetId: loan.id, detail: `৳${amt} (${method})` });

  return ok({ success: true, payment });
});
