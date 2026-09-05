export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { audit } from "@/lib/audit";

type Ctx = { params: { id: string } };

/**
 * Delete a savings transaction and reverse the balance update.
 * DEPOSIT → balance - amount
 * WITHDRAW → balance + amount
 */
export const DELETE = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  
  const tx = await prisma.savingTransaction.findUnique({
    where: { id: ctx.params.id },
    include: { customer: { select: { id: true, name: true } } },
  });
  if (!tx) throw new ApiError(404, "লেনদেনটি পাওয়া যায়নি");

  const saving = await prisma.saving.findFirst({
    where: { customerId: tx.customerId },
  });

  // Reverse the balance change
  let newBalance = 0;
  if (saving) {
    if (tx.type === "DEPOSIT") {
      newBalance = Math.round((saving.balance - tx.amount) * 100) / 100;
    } else if (tx.type === "WITHDRAW") {
      newBalance = Math.round((saving.balance + tx.amount) * 100) / 100;
    }
  }

  await prisma.$transaction([
    prisma.savingTransaction.delete({ where: { id: ctx.params.id } }),
    ...(saving
      ? [prisma.saving.update({ where: { id: saving.id }, data: { balance: newBalance } })]
      : []),
  ]);

  await audit(req, {
    action: "SAVING_TX_DELETE",
    targetType: "SavingTransaction",
    targetId: ctx.params.id,
    detail: `${tx.customer.name} • ${tx.type} • ৳${tx.amount}`,
  });

  return ok({ success: true });
});
