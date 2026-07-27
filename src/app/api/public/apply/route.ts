export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import { ApiError } from "@/lib/auth";

/** Public loan application (no login required). */
export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const { name, mobile, nid, address, amount, purpose } = body || {};
  if (!name || !mobile) throw new ApiError(400, "নাম ও মোবাইল নম্বর আবশ্যক");
  if (!/^01[0-9]{9}$/.test(String(mobile))) throw new ApiError(400, "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");
  const amt = Number(amount);
  if (!amt || amt <= 0) throw new ApiError(400, "সঠিক ঋণের পরিমাণ দিন");

  // link to existing customer if the mobile already exists
  const existing = await prisma.customer.findUnique({ where: { mobile: String(mobile) } });

  const app = await prisma.loanApplication.create({
    data: {
      name: String(name).trim(),
      mobile: String(mobile),
      nid: nid ? String(nid) : null,
      address: address ? String(address) : null,
      amount: amt,
      purpose: purpose ? String(purpose) : null,
      customerId: existing?.id || null,
    },
  });
  return ok({ success: true, id: app.id });
});
