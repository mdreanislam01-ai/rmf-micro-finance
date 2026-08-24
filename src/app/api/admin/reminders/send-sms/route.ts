export const dynamic = "force-dynamic";

import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { sendSms } from "@/lib/smsGateway";
import { prisma } from "@/lib/prisma";

export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const body = await req.json();
  const { mobile, name, amount, overdueDays, message: customMsg } = body;

  if (!mobile) throw new ApiError(400, "গ্রাহকের মোবাইল নম্বর আবশ্যক");

  // Fetch hotline from settings or default
  const phoneSetting = await prisma.setting.findUnique({ where: { key: "company_phone" } });
  const hotline = phoneSetting?.value || "09649997742";

  let finalMessage = customMsg?.trim();
  if (!finalMessage) {
    const daysText = overdueDays > 0 ? `${overdueDays} দিন অতিবাহিত` : "আজকের তারিখ";
    const amountText = Math.round(Number(amount) || 0).toLocaleString();
    finalMessage = `[RMF Micro Finance] সম্মানিত ${name || "গ্রাহক"}, আপনার মোট বকেয়া ৳ ${amountText} (${daysText})। অনুগ্রহ করে দ্রুত পরিশোধ করুন। যোগাযোগ: ${hotline}`;
  }

  const result = await sendSms(mobile, finalMessage);
  if (!result.success) {
    throw new ApiError(500, result.error || "SMS পাঠানো সম্ভব হয়নি। দয়া করে SMS Gateway সংযোগ পরীক্ষা করুন।");
  }

  return ok({
    success: true,
    message: "বকেয়া রিমাইন্ডার SMS সফলভাবে পাঠানো হয়েছে!",
    messageId: result.messageId,
  });
});
