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
  const name = String(body.name || "").trim();
  const rawMobile = String(body.mobile || "").trim();
  const email = body.email ? String(body.email).trim().toLowerCase() : null;
  const pin = String(body.pin || "").trim();
  const address = body.address ? String(body.address).trim() : null;
  const nid = body.nid ? String(body.nid).trim() : null;

  if (!name) throw new ApiError(400, "আপনার পূর্ণ নাম লিখুন");
  if (!rawMobile) throw new ApiError(400, "মোবাইল নম্বর দেওয়া আবশ্যক");
  if (!/^[0-9]{4,6}$/.test(pin)) {
    throw new ApiError(400, "পিন নম্বর ৪ থেকে ৬ ডিজিটের হতে হবে");
  }

  // Ensure Customer email column exists
  try {
    await prisma.$executeRawUnsafe(`ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "email" TEXT;`);
  } catch (_) {}

  // Normalize mobile number
  let cleanMobile = rawMobile.replace(/[^\d+]/g, "");
  if (cleanMobile.startsWith("+880")) cleanMobile = "0" + cleanMobile.slice(4);
  else if (cleanMobile.startsWith("880")) cleanMobile = "0" + cleanMobile.slice(3);
  else if (cleanMobile.startsWith("+88")) cleanMobile = cleanMobile.slice(3);
  else if (cleanMobile.length === 10 && cleanMobile.startsWith("1")) cleanMobile = "0" + cleanMobile;

  if (cleanMobile.length < 11) {
    throw new ApiError(400, "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন");
  }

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
    throw new ApiError(409, "এই মোবাইল নম্বরে ইতিমধ্যে একটি একাউন্ট খোলা আছে। অনুগ্রহ করে সরাসরি লগইন করুন বা পিন ভুলে গেলে রিসেট করুন।");
  }

  const pinHash = await hashPassword(pin);

  const customer = await prisma.customer.create({
    data: {
      name,
      mobile: cleanMobile,
      email: email || undefined,
      pinHash,
      address,
      nid,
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
  } catch (err) {
    console.error("Savings create error:", err);
  }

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
