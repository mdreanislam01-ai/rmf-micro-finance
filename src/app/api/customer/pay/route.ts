export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireCustomer, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { createSpvPayment, spvConfigured } from "@/lib/spv";

/**
 * Create an online payment: builds an SPV payment-intent and returns the
 * checkout URL the customer is redirected to (Send Money + Transaction ID).
 */
export const POST = apiHandler(async (req: Request) => {
  const session = await requireCustomer();
  const body = await req.json();
  const { purpose, amount, method } = body;

  const amt = Number(amount);
  if (!["LOAN_INSTALLMENT", "SAVING_DEPOSIT"].includes(purpose))
    throw new ApiError(400, "পেমেন্টের ধরন সঠিক নয়");
  if (!amt || amt < 10) throw new ApiError(400, "সর্বনিম্ন পেমেন্ট ৳১০");

  const record = await prisma.onlinePayment.create({
    data: {
      customerId: session.cid,
      purpose,
      amount: amt,
      method: ["BKASH", "NAGAD", "ROCKET"].includes(String(method || "").toUpperCase())
        ? String(method).toUpperCase()
        : "SPV",
      status: "PENDING",
    },
  });

  if (!spvConfigured())
    throw new ApiError(503, "পেমেন্ট গেটওয়ে কনফিগার করা হয়নি (SPV_API_KEY)");

  const origin = new URL(req.url).origin;
  const returnUrl = `${origin}/customer/pay/result?pid=${record.id}`;

  const spv = await createSpvPayment({
    orderId: record.id,
    amount: amt,
    description:
      purpose === "LOAN_INSTALLMENT" ? "RMF লোন কিস্তি" : "RMF সঞ্চয় জমা",
    returnUrl,
  });

  // remember SPV payment id so we can verify it later
  await prisma.onlinePayment.update({
    where: { id: record.id },
    data: { trxId: spv.paymentId },
  });

  return ok({ success: true, paymentId: record.id, paymentUrl: spv.checkoutUrl });
});
