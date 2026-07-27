export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** All saving transactions (latest first) */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const transactions = await prisma.savingTransaction.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { customer: { select: { id: true, name: true, mobile: true } } },
  });
  return ok({ transactions });
});

/** Deposit / Withdraw savings (admin or officer) */
export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const { customerId, type, amount, method = "CASH", note } = await req.json();
  const amt = Number(amount);
  if (!customerId || !["DEPOSIT", "WITHDRAW"].includes(type) || !amt || amt <= 0)
    throw new ApiError(400, "কাস্টমার, ধরন ও সঠিক পরিমাণ দিন");

  let saving = await prisma.saving.findFirst({ where: { customerId } });
  if (!saving) saving = await prisma.saving.create({ data: { customerId, balance: 0 } });

  if (type === "WITHDRAW" && saving.balance < amt)
    throw new ApiError(400, `পর্যাপ্ত ব্যালেন্স নেই (বর্তমান: ৳${saving.balance})`);

  const [tx] = await prisma.$transaction([
    prisma.savingTransaction.create({
      data: { customerId, type, amount: amt, method, note: note || null },
    }),
    prisma.saving.update({
      where: { id: saving.id },
      data: { balance: saving.balance + (type === "DEPOSIT" ? amt : -amt) },
    }),
  ]);

  return ok({ success: true, transaction: tx });
});
