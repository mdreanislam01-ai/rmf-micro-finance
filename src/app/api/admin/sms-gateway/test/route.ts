export const dynamic = "force-dynamic";

import { apiHandler, ok } from "@/lib/utils";
import { requireAdmin, ApiError } from "@/lib/auth";
import { sendSms } from "@/lib/smsGateway";

export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const body = await req.json();
  const phone = String(body.phone || "").trim();
  const message = String(body.message || "[RMF Micro Finance] টেস্ট SMS বার্তা সফল হয়েছে!").trim();

  if (!phone) throw new ApiError(400, "টেস্ট করার জন্য মোবাইল নম্বর দিন");

  const res = await sendSms(phone, message);
  if (!res.success) {
    throw new ApiError(500, res.error || "SMS গেটওয়ে দিয়ে বার্তা পাঠানো সম্ভব হয়নি");
  }

  return ok({
    success: true,
    message: "টেস্ট SMS সফলভাবে পাঠানো হয়েছে!",
    messageId: res.messageId,
  });
});
