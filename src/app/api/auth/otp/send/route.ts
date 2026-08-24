export const dynamic = "force-dynamic";

import { apiHandler, ok } from "@/lib/utils";
import { generateAndSendOtp } from "@/lib/smsGateway";
import { ApiError } from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const mobile = String(body.mobile || "").trim();
  const purpose = (body.purpose || "LOGIN") as "LOGIN" | "REGISTER" | "FORGOT";

  if (!mobile) throw new ApiError(400, "মোবাইল নম্বর দেওয়া আবশ্যক");

  const result = await generateAndSendOtp(mobile, purpose);
  if (!result.success && !result.devCode) {
    throw new ApiError(500, result.error || "SMS গেটওয়ে দিয়ে OTP পাঠানো সম্ভব হয়নি। অনুগ্রহ করে গেটওয়ে সংযোগ পরীক্ষা করুন।");
  }

  return ok({
    success: true,
    message: "আপনার মোবাইলে ৬ সংখ্যার OTP কোড পাঠানো হয়েছে",
    devCode: result.devCode,
  });
});
