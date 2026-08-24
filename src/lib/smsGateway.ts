import { prisma } from "@/lib/prisma";

export interface GatewayConfig {
  url: string;
  apiKey: string;
  enabled: boolean;
}

/** Ensure OtpCode table exists */
let tableChecked = false;
export async function ensureOtpTable() {
  if (tableChecked) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "OtpCode" (
        "id" TEXT PRIMARY KEY,
        "mobile" TEXT NOT NULL,
        "code" TEXT NOT NULL,
        "purpose" TEXT NOT NULL DEFAULT 'LOGIN',
        "expiresAt" TIMESTAMP(3) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS "OtpCode_mobile_idx" ON "OtpCode"("mobile");
      CREATE INDEX IF NOT EXISTS "OtpCode_expiresAt_idx" ON "OtpCode"("expiresAt");
    `);
    tableChecked = true;
  } catch (err) {
    console.error("Error creating OtpCode table:", err);
  }
}

/** Get current SMS Gateway Configuration from Database Settings */
export async function getGatewayConfig(): Promise<GatewayConfig> {
  const rows = await prisma.setting.findMany({
    where: {
      key: { in: ["sms_gateway_url", "sms_gateway_api_key", "sms_gateway_enabled"] },
    },
  });

  const map = new Map(rows.map((r) => [r.key, r.value]));
  return {
    url: (map.get("sms_gateway_url") || process.env.SMS_GATEWAY_URL || "").trim().replace(/\/+$/, ""),
    apiKey: (map.get("sms_gateway_api_key") || process.env.SMS_GATEWAY_API_KEY || "").trim(),
    enabled: map.get("sms_gateway_enabled") !== "false",
  };
}

/**
 * Send an SMS message through the Android SMS Gateway
 */
export async function sendSms(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const config = await getGatewayConfig();

    if (!config.url) {
      console.warn("SMS Gateway URL is not configured.");
      return { success: false, error: "SMS Gateway URL কনফিগার করা নেই" };
    }

    // Clean mobile number (e.g. 017XXXXXXXX or +88017XXXXXXXX)
    let cleanPhone = phoneNumber.trim().replace(/[^\d+]/g, "");
    if (!cleanPhone.startsWith("+") && cleanPhone.startsWith("01")) {
      cleanPhone = "+88" + cleanPhone;
    }

    const endpoint = `${config.url}/api/send`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (config.apiKey) {
      headers["X-API-Key"] = config.apiKey;
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        phone_number: cleanPhone,
        message: message,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errMsg = data.error || data.message || `HTTP ${response.status}`;
      return { success: false, error: errMsg };
    }

    return {
      success: true,
      messageId: data.id || data.requestId || "sent",
    };
  } catch (err: any) {
    console.error("SMS Gateway Send Error:", err);
    return {
      success: false,
      error: err.name === "AbortError" ? "SMS গেটওয়ে রেসপন্স টাইমআউট" : (err.message || "SMS পাঠানো যায়নি"),
    };
  }
}

/**
 * Generate a 6-digit OTP code, store it in the database, and send via SMS Gateway
 */
export async function generateAndSendOtp(
  mobile: string,
  purpose: "LOGIN" | "REGISTER" | "FORGOT" = "LOGIN"
): Promise<{ success: boolean; error?: string; devCode?: string }> {
  await ensureOtpTable();

  // Normalize mobile to standard 11-digit BD number
  let clean = mobile.trim().replace(/[^\d]/g, "");
  if (clean.startsWith("880")) clean = clean.slice(3);
  if (clean.length === 10 && clean.startsWith("1")) clean = "0" + clean;

  if (clean.length < 11) {
    return { success: false, error: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন" };
  }

  // Generate 6-digit numeric OTP
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes validity
  const id = `otp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // Delete previous expired codes for this mobile
  try {
    await prisma.$executeRawUnsafe(
      `DELETE FROM "OtpCode" WHERE "mobile" = $1 AND "purpose" = $2;`,
      clean,
      purpose
    );
    await prisma.$executeRawUnsafe(
      `INSERT INTO "OtpCode" ("id", "mobile", "code", "purpose", "expiresAt", "createdAt") VALUES ($1, $2, $3, $4, $5, NOW());`,
      id,
      clean,
      code,
      purpose,
      expiresAt
    );
  } catch (err: any) {
    console.error("Error saving OTP code:", err);
    return { success: false, error: "OTP ডাটাবেজে সংরক্ষণ করা যায়নি" };
  }

  const smsText = `[RMF Micro Finance] আপনার ওটিপি কোড হলো ${code}। এটি ৫ মিনিটের জন্য কার্যকর থাকবে।`;
  const result = await sendSms(clean, smsText);

  return {
    success: result.success,
    error: result.error,
    devCode: process.env.NODE_ENV === "development" ? code : undefined,
  };
}

/**
 * Verify submitted OTP code from the database
 */
export async function verifyOtpCode(
  mobile: string,
  code: string,
  purpose: "LOGIN" | "REGISTER" | "FORGOT" = "LOGIN"
): Promise<boolean> {
  await ensureOtpTable();

  let clean = mobile.trim().replace(/[^\d]/g, "");
  if (clean.startsWith("880")) clean = clean.slice(3);
  if (clean.length === 10 && clean.startsWith("1")) clean = "0" + clean;

  const cleanCode = code.trim();
  if (!cleanCode || cleanCode.length < 4) return false;

  try {
    const rows: any[] = await prisma.$queryRawUnsafe(
      `SELECT * FROM "OtpCode" WHERE "mobile" = $1 AND "code" = $2 AND "purpose" = $3 AND "expiresAt" > NOW() ORDER BY "createdAt" DESC LIMIT 1;`,
      clean,
      cleanCode,
      purpose
    );

    if (rows && rows.length > 0) {
      // Consume/Delete the used OTP
      await prisma.$executeRawUnsafe(
        `DELETE FROM "OtpCode" WHERE "id" = $1;`,
        rows[0].id
      );
      return true;
    }
    return false;
  } catch (err) {
    console.error("Error verifying OTP:", err);
    return false;
  }
}
