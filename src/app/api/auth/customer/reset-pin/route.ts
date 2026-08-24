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
  const newPin = String(body.newPin || "").trim();

  if (!rawMobile) throw new ApiError(400, "মোবাইল নম্বর দেওয়া আবশ্যক");
  if (!/^[0-9]{4,6}$/.test(newPin)) {
    throw new ApiError(400, "নতুন পিন ৪ থেকে ৬ সংখ্যার হতে হবে");
  }

  // Normalize mobile number
  let cleanMobile = rawMobile.replace(/[^\d+]/g, "");
  if (cleanMobile.startsWith("+880")) cleanMobile = "0" + cleanMobile.slice(4);
  else if (cleanMobile.startsWith("880")) cleanMobile = "0" + cleanMobile.slice(3);
  else if (cleanMobile.startsWith("+88")) cleanMobile = cleanMobile.slice(3);
  else if (cleanMobile.length === 10 && cleanMobile.startsWith("1")) cleanMobile = "0" + cleanMobile;

  const customer = await prisma.customer.findFirst({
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
    throw new ApiError(404, "এই মোবাইল নম্বরে কোনো কাস্টমার একাউন্ট পাওয়া যায়নি");
  }

  if (!customer.isActive) {
    throw new ApiError(403, "আপনার একাউন্টটি বর্তমানে স্থগিত আছে। অফিসে যোগাযোগ করুন।");
  }

  // Update customer PIN
  const newPinHash = await hashPassword(newPin);
  await prisma.customer.update({
    where: { id: customer.id },
    data: { pinHash: newPinHash },
  });

  // Automatically log customer in
  const token = await createCustomerToken({
    cid: customer.id,
    name: customer.name,
    mobile: customer.mobile,
  });

  setSessionCookie(CUSTOMER_COOKIE, token, 60 * 60 * 24 * 365);

  return ok({
    success: true,
    message: "পিন সফলভাবে পরিবর্তন করা হয়েছে এবং লগইন সম্পন্ন হয়েছে!",
    name: customer.name,
    redirect: "/customer",
  });
});
