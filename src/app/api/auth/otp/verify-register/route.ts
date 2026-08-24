export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import { verifyOtpCode } from "@/lib/smsGateway";
import {
  CUSTOMER_COOKIE,
  ApiError,
  createCustomerToken,
  setSessionCookie,
  hashPassword,
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const name = String(body.name || "").trim();
  const rawMobile = String(body.mobile || "").trim();
  const code = String(body.code || "").trim();
  const pin = String(body.pin || "").trim();
  const email = body.email ? String(body.email).trim().toLowerCase() : null;
  const address = body.address ? String(body.address).trim() : null;

  if (!name) throw new ApiError(400, "আপনার পূর্ণ নাম লিখুন");
  if (!rawMobile) throw new ApiError(400, "মোবাইল নম্বর দেওয়া আবশ্যক");
  if (!code) throw new ApiError(400, "OTP কোড দেওয়া আবশ্যক");
  if (!/^[0-9]{4,6}$/.test(pin)) {
    throw new ApiError(400, "পিন নম্বর ৪ থেকে ৬ ডিজিটের হতে হবে");
  }

  // Normalize mobile
  let cleanMobile = rawMobile.replace(/[^\d]/g, "");
  if (cleanMobile.startsWith("880")) cleanMobile = cleanMobile.slice(3);
  if (cleanMobile.length === 10 && cleanMobile.startsWith("1")) cleanMobile = "0" + cleanMobile;

  // Verify OTP
  const isValid = await verifyOtpCode(cleanMobile, code, "REGISTER");
  if (!isValid) {
    throw new ApiError(401, "ভুল বা মেয়াদোত্তীর্ণ OTP কোড। আবার চেষ্টা করুন।");
  }

  // Check existing
  const existing = await prisma.customer.findFirst({
    where: {
      OR: [
        { mobile: cleanMobile },
        { mobile: rawMobile },
        { mobile: "+88" + cleanMobile },
      ],
    },
  });

  if (existing) {
    throw new ApiError(409, "এই মোবাইল নম্বরে ইতিমধ্যে একটি একাউন্ট আছে। সরাসরি লগইন করুন।");
  }

  const pinHash = await hashPassword(pin);

  const customer = await prisma.customer.create({
    data: {
      name,
      mobile: cleanMobile,
      email: email || undefined,
      pinHash,
      address,
      isActive: true,
    },
  });

  try {
    await prisma.saving.create({
      data: {
        customerId: customer.id,
        balance: 0,
      },
    });
  } catch (_) {}

  // Auto-login session cookie
  const token = await createCustomerToken({
    cid: customer.id,
    name: customer.name,
    mobile: customer.mobile,
  });

  setSessionCookie(CUSTOMER_COOKIE, token, 60 * 60 * 24 * 365);

  return ok({
    success: true,
    message: "একাউন্ট সফলভাবে তৈরি হয়েছে!",
    name: customer.name,
    redirect: "/customer",
  });
});
