export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireCustomer, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { createSpvPayment, spvConfigured } from "@/lib/spv";

/**
 * Create an online payment: handles direct personal Send Money (bKash/Nagad)
 * and SPV gateway fallback.
 */
export const POST = apiHandler(async (req: Request) => {
  const session = await requireCustomer();
  const body = await req.json();
  const { purpose, amount, method, receiverNumber, senderMobile, trxId } = body;

  const amt = Number(amount);
  if (!["LOAN_INSTALLMENT", "SAVING_DEPOSIT"].includes(purpose))
    throw new ApiError(400, "পেমেন্টের ধরন সঠিক নয়");
  if (!amt || amt < 10) throw new ApiError(400, "সর্বনিম্ন পেমেন্ট ৳১০");

  const chosenMethod = ["BKASH", "NAGAD", "ROCKET"].includes(String(method || "").toUpperCase())
    ? String(method).toUpperCase()
    : "SPV";

  const note = `পার্সোনাল ${chosenMethod} • প্রাপক: ${receiverNumber || "01890047742"}${
    senderMobile ? ` • প্রেরক: ${senderMobile}` : ""
  }`;

  const record = await prisma.onlinePayment.create({
    data: {
      customerId: session.cid,
      purpose,
      amount: amt,
      method: chosenMethod,
      trxId: trxId || `TRX-${Date.now().toString(36).toUpperCase()}`,
      status: "PENDING",
    },
  });

  // Also create notification for Admin
  await prisma.notification.create({
    data: {
      title: `নতুন ${chosenMethod} পেমেন্ট জমা 💰`,
      body: `গ্রাহক ৳${amt.toLocaleString()} (${note}) জমা করেছেন। ট্রানজেকশন: ${record.trxId}`,
      type: "GENERAL",
      customerId: session.cid,
    },
  }).catch(() => {});

  if (spvConfigured()) {
    try {
      const origin = new URL(req.url).origin;
      const returnUrl = `${origin}/customer/pay/result?pid=${record.id}`;

      const spv = await createSpvPayment({
        orderId: record.id,
        amount: amt,
        description:
          purpose === "LOAN_INSTALLMENT" ? "RMF লোন কিস্তি" : "RMF সঞ্চয় জমা",
        returnUrl,
      });

      await prisma.onlinePayment.update({
        where: { id: record.id },
        data: { trxId: spv.paymentId },
      });

      return ok({ success: true, paymentId: record.id, paymentUrl: spv.checkoutUrl });
    } catch {
      // If SPV fails, fallback to direct personal success
    }
  }

  return ok({
    success: true,
    paymentId: record.id,
    amount: amt,
    method: chosenMethod,
    trxId: record.trxId,
  });
});
