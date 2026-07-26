export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** Company payments / expenses list */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const payments = await prisma.payment.findMany({ orderBy: { date: "desc" } });
  const summary = payments.reduce(
    (acc, p) => {
      acc.total += p.amount;
      if (p.type === "LOAN_DISBURSE") acc.disbursed += p.amount;
      else acc.expenses += p.amount;
      return acc;
    },
    { total: 0, disbursed: 0, expenses: 0 }
  );
  return ok({ payments, summary });
});

/** Record an expense / other payment */
export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const { type = "EXPENSE", amount, description, customerId } = await req.json();
  const amt = Number(amount);
  if (!amt || amt <= 0) throw new ApiError(400, "সঠিক পরিমাণ দিন");
  if (!description) throw new ApiError(400, "বিবরণ দিন");

  const payment = await prisma.payment.create({
    data: { type, amount: amt, description, customerId: customerId || null },
  });
  return ok({ success: true, payment });
});
