export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireCustomer, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { readSpvPayment } from "@/lib/spv";

/**
 * Confirm an online payment by reading its real status from SPV.
 *  - verified           → apply to loan/savings, mark SUCCESS
 *  - pending / submitted→ return {pending:true} so the client keeps polling
 *  - rejected/expired/… → mark FAILED and error
 */
export const POST = apiHandler(async (req: Request) => {
  const session = await requireCustomer();
  const { paymentId } = await req.json();

  const op = await prisma.onlinePayment.findFirst({
    where: { id: paymentId, customerId: session.cid },
  });
  if (!op) throw new ApiError(404, "পেমেন্ট পাওয়া যায়নি");
  if (op.status === "SUCCESS") return ok({ success: true, alreadyDone: true, status: "verified" });
  if (!op.trxId) throw new ApiError(400, "পেমেন্ট শুরু হয়নি");

  const spv = await readSpvPayment(op.trxId);
  const st = String(spv.status || "").toLowerCase();

  if (st === "verified") {
    if (op.purpose === "LOAN_INSTALLMENT") {
      const loan = await prisma.loan.findFirst({
        where: { customerId: session.cid, status: "ACTIVE" },
        include: { payments: true },
        orderBy: { createdAt: "desc" },
      });
      if (loan) {
        await prisma.loanPayment.create({
          data: {
            loanId: loan.id,
            amount: op.amount,
            method: "ONLINE",
            note: `SPV verified (bKash/Nagad/Rocket) • ${op.trxId}`,
          },
        });
        const paid = loan.payments.reduce((s, p) => s + p.amount, 0) + op.amount;
        if (paid >= loan.totalReceivable)
          await prisma.loan.update({ where: { id: loan.id }, data: { status: "PAID" } });
      }
    } else {
      let saving = await prisma.saving.findFirst({ where: { customerId: session.cid } });
      if (!saving)
        saving = await prisma.saving.create({ data: { customerId: session.cid, balance: 0 } });
      await prisma.$transaction([
        prisma.savingTransaction.create({
          data: {
            customerId: session.cid,
            type: "DEPOSIT",
            amount: op.amount,
            method: "ONLINE",
            note: `SPV verified (bKash/Nagad/Rocket) • ${op.trxId}`,
          },
        }),
        prisma.saving.update({
          where: { id: saving.id },
          data: { balance: saving.balance + op.amount },
        }),
      ]);
    }

    await prisma.onlinePayment.update({
      where: { id: op.id },
      data: { status: "SUCCESS", paidAt: new Date() },
    });
    await prisma.notification.create({
      data: {
        title: "পেমেন্ট সফল ✅",
        body: `৳${op.amount.toLocaleString()} ${
          op.purpose === "LOAN_INSTALLMENT" ? "লোন কিস্তি" : "সঞ্চয় জমা"
        } সফলভাবে যাচাই ও গৃহীত হয়েছে।`,
        type: "GENERAL",
        customerId: session.cid,
      },
    });
    return ok({ success: true, status: "verified" });
  }

  if (st === "pending" || st === "submitted") {
    return ok({ success: false, pending: true, status: st });
  }

  // rejected / expired / cancelled / unknown
  await prisma.onlinePayment
    .update({ where: { id: op.id }, data: { status: "FAILED" } })
    .catch(() => {});
  const msg =
    st === "rejected"
      ? "পেমেন্ট যাচাই ব্যর্থ হয়েছে (Transaction ID মেলেনি)।"
      : st === "expired"
      ? "পেমেন্ট লিংকের মেয়াদ শেষ হয়ে গেছে।"
      : st === "cancelled"
      ? "পেমেন্ট বাতিল করা হয়েছে।"
      : `পেমেন্ট যাচাই হয়নি (${st || "unknown"})।`;
  throw new ApiError(402, msg);
});
