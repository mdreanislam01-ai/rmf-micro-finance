export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import {
  CUSTOMER_COOKIE,
  ApiError,
  createCustomerToken,
  setSessionCookie,
  hashPassword,
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const rawMobile = String(body.mobile || "").trim();
  if (!rawMobile) throw new ApiError(400, "মোবাইল নম্বর দেওয়া আবশ্যক");

  // Normalize Bangladesh phone number (01XXXXXXXXX)
  let cleanMobile = rawMobile.replace(/[^\d+]/g, "");
  if (cleanMobile.startsWith("+880")) cleanMobile = "0" + cleanMobile.slice(4);
  else if (cleanMobile.startsWith("880")) cleanMobile = "0" + cleanMobile.slice(3);
  else if (cleanMobile.startsWith("+88")) cleanMobile = cleanMobile.slice(3);
  else if (cleanMobile.length === 10 && cleanMobile.startsWith("1")) cleanMobile = "0" + cleanMobile;

  let customer = await prisma.customer.findFirst({
    where: {
      OR: [
        { mobile: cleanMobile },
        { mobile: rawMobile },
        { mobile: "+88" + cleanMobile },
        { mobile: "88" + cleanMobile },
      ],
    },
  });

  if (!customer) {
    // If first-time customer logs in with verified OTP, auto-create customer account
    customer = await prisma.customer.create({
      data: {
        name: "কাস্টমার (" + cleanMobile + ")",
        mobile: cleanMobile,
        pinHash: await hashPassword("1234"),
        isActive: true,
      },
    });
    try {
      await prisma.saving.create({ data: { customerId: customer.id, balance: 0 } });
    } catch (_) {}
  }

  if (!customer.isActive) {
    throw new ApiError(403, "আপনার একাউন্টটি বর্তমানে স্থগিত আছে। অফিসে যোগাযোগ করুন।");
  }

  const token = await createCustomerToken({
    cid: customer.id,
    name: customer.name,
    mobile: customer.mobile,
  });

  setSessionCookie(CUSTOMER_COOKIE, token, 60 * 60 * 24 * 365);

  return ok({
    success: true,
    name: customer.name,
    mobile: customer.mobile,
    redirect: "/customer",
  });
});
