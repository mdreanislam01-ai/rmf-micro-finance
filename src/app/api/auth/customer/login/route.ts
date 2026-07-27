export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import {
  CUSTOMER_COOKIE,
  ApiError,
  createCustomerToken,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const { mobile, pin } = await req.json();
  if (!mobile || !pin) throw new ApiError(400, "মোবাইল নম্বর ও পিন দিন");

  const customer = await prisma.customer.findUnique({
    where: { mobile: String(mobile).trim() },
  });
  if (!customer || !customer.isActive) throw new ApiError(401, "ভুল মোবাইল নম্বর অথবা পিন");

  const valid = await verifyPassword(String(pin), customer.pinHash);
  if (!valid) throw new ApiError(401, "ভুল মোবাইল নম্বর অথবা পিন");

  const token = await createCustomerToken({
    cid: customer.id,
    name: customer.name,
    mobile: customer.mobile,
  });
  setSessionCookie(CUSTOMER_COOKIE, token, 60 * 60 * 24 * 365);

  return ok({ success: true, name: customer.name });
});
