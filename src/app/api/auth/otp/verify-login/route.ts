export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import { verifyOtpCode } from "@/lib/smsGateway";
import {
  CUSTOMER_COOKIE,
  ApiError,
  createCustomerToken,
  setSessionCookie,
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const rawMobile = String(body.mobile || "").trim();
  const code = String(body.code || "").trim();

  if (!rawMobile) throw new ApiError(400, "মোবাইল নম্বর দেওয়া আবশ্যক");
  if (!code) throw new ApiError(400, "OTP কোড দেওয়া আবশ্যক");

  // Normalize mobile
  let cleanMobile = rawMobile.replace(/[^\d]/g, "");
  if (cleanMobile.startsWith("880")) cleanMobile = cleanMobile.slice(3);
  if (cleanMobile.length === 10 && cleanMobile.startsWith("1")) cleanMobile = "0" + cleanMobile;

  // Verify OTP
  const isValid = await verifyOtpCode(cleanMobile, code, "LOGIN");
  if (!isValid) {
    throw new ApiError(401, "ভুল বা মেয়াদোত্তীর্ণ OTP কোড। আবার চেষ্টা করুন।");
  }

  // Find Customer
  const customer = await prisma.customer.findFirst({
    where: {
      OR: [
        { mobile: cleanMobile },
        { mobile: rawMobile },
        { mobile: "+88" + cleanMobile },
      ],
    },
  });

  if (!customer) {
    throw new ApiError(404, "এই নম্বরে কোনো নিবন্ধিত একাউন্ট পাওয়া যায়নি। অনুগ্রহ করে আগে নিবন্ধন করুন।");
  }

  if (!customer.isActive) {
    throw new ApiError(403, "আপনার একাউন্টটি সাময়িকভাবে নিষ্ক্রিয়। অফিসে যোগাযোগ করুন।");
  }

  // Set Session Cookie
  const token = await createCustomerToken({
    cid: customer.id,
    name: customer.name,
    mobile: customer.mobile,
  });

  setSessionCookie(CUSTOMER_COOKIE, token, 60 * 60 * 24 * 365);

  return ok({
    success: true,
    message: "লগইন সফল হয়েছে!",
    name: customer.name,
    redirect: "/customer",
  });
});
