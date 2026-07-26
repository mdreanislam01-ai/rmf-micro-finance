export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";;
import { apiHandler, ok } from "@/lib/utils";;

type Ctx = { params: { id: string } };

/** Edit a collection entry — keeps the linked loan payment & saving balance consistent. */
export const PUT = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = ctx.params;
  const body = await req.json();

  await prisma.$transaction(async (tx) => {
    const col = await tx.collection.findUnique({ where: { id } });
    if (!col) throw new ApiError(404, "কালেকশন পাওয়া যায়নি");

    const newLoan = body.loanAmount !== undefined ? Math.max(0, Number(body.loanAmount) || 0) : col.loanAmount;
    const newSav = body.savingAmount !== undefined ? Math.max(0, Number(body.savingAmount) || 0) : col.savingAmount;
    const newMethod = body.method || col.method;
    const newNote = body.note !== undefined ? (body.note || null) : col.note;
    const newDate = body.date ? new Date(body.date) : col.date;
    const noteTxt = newNote || "দৈনিক কালেকশন";

    let finalLP: string | null = col.loanPaymentId;
    let finalST: string | null = col.savingTransactionId;

    const recomputeLoan = async (loanId: string) => {
      const loan = await tx.loan.findUnique({ where: { id: loanId } });
      if (!loan) return;
      const agg = await tx.loanPayment.aggregate({ where: { loanId }, _sum: { amount: true } });
      const paid = agg._sum.amount || 0;
      const status = paid >= loan.totalReceivable ? "PAID" : "ACTIVE";
      if (status !== loan.status) await tx.loan.update({ where: { id: loanId }, data: { status } });
    };

    // ---- LOAN part ----
    if (col.loanPaymentId) {
      const lp = await tx.loanPayment.findUnique({ where: { id: col.loanPaymentId } });
      if (newLoan > 0) {
        await tx.loanPayment.update({
          where: { id: col.loanPaymentId },
          data: { amount: newLoan, method: newMethod, note: noteTxt },
        });
        finalLP = col.loanPaymentId;
        if (lp) await recomputeLoan(lp.loanId);
      } else {
        if (lp) {
          await tx.loanPayment.delete({ where: { id: col.loanPaymentId } });
          await recomputeLoan(lp.loanId);
        }
        finalLP = null;
      }
    } else if (newLoan > 0) {
      const loan = await tx.loan.findFirst({
        where: { customerId: col.customerId, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
      });
      if (!loan) throw new ApiError(400, "কাস্টমারের কোনো সক্রিয় লোন নেই");
      const lp = await tx.loanPayment.create({
        data: { loanId: loan.id, amount: newLoan, method: newMethod, note: noteTxt },
      });
      finalLP = lp.id;
      await recomputeLoan(loan.id);
    }

    // ---- SAVING part ----
    let sav = await tx.saving.findFirst({ where: { customerId: col.customerId } });
    if (!sav) sav = await tx.saving.create({ data: { customerId: col.customerId, balance: 0 } });

    if (col.savingTransactionId) {
      if (newSav > 0) {
        const delta = newSav - col.savingAmount;
        await tx.savingTransaction.update({
          where: { id: col.savingTransactionId },
          data: { amount: newSav, method: newMethod, type: "DEPOSIT", note: noteTxt },
        });
        if (delta !== 0)
          await tx.saving.update({ where: { id: sav.id }, data: { balance: Math.max(0, sav.balance + delta) } });
        finalST = col.savingTransactionId;
      } else {
        await tx.saving.update({ where: { id: sav.id }, data: { balance: Math.max(0, sav.balance - col.savingAmount) } });
        await tx.savingTransaction.delete({ where: { id: col.savingTransactionId } });
        finalST = null;
      }
    } else if (newSav > 0) {
      const txx = await tx.savingTransaction.create({
        data: { customerId: col.customerId, type: "DEPOSIT", amount: newSav, method: newMethod, note: noteTxt },
      });
      await tx.saving.update({ where: { id: sav.id }, data: { balance: sav.balance + newSav } });
      finalST = txx.id;
    }

    await tx.collection.update({
      where: { id },
      data: {
        loanAmount: newLoan,
        savingAmount: newSav,
        method: newMethod,
        note: newNote,
        date: newDate,
        loanPaymentId: finalLP,
        savingTransactionId: finalST,
      },
    });
  });

  return ok({ success: true });
});

/** Delete a collection entry — reverses the loan payment & saving balance. */
export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = ctx.params;

  await prisma.$transaction(async (tx) => {
    const col = await tx.collection.findUnique({ where: { id } });
    if (!col) throw new ApiError(404, "কালেকশন পাওয়া যায়নি");

    if (col.loanPaymentId) {
      const lp = await tx.loanPayment.findUnique({ where: { id: col.loanPaymentId } });
      await tx.loanPayment.delete({ where: { id: col.loanPaymentId } });
      if (lp) {
        const agg = await tx.loanPayment.aggregate({ where: { loanId: lp.loanId }, _sum: { amount: true } });
        const paid = agg._sum.amount || 0;
        const loan = await tx.loan.findUnique({ where: { id: lp.loanId } });
        if (loan && paid < loan.totalReceivable && loan.status === "PAID")
          await tx.loan.update({ where: { id: loan.id }, data: { status: "ACTIVE" } });
      }
    }
    if (col.savingTransactionId) {
      const sav = await tx.saving.findFirst({ where: { customerId: col.customerId } });
      if (sav)
        await tx.saving.update({ where: { id: sav.id }, data: { balance: Math.max(0, sav.balance - col.savingAmount) } });
      await tx.savingTransaction.delete({ where: { id: col.savingTransactionId } });
    }
    await tx.collection.delete({ where: { id } });
  });

  return ok({ success: true });
});
