import { prisma } from "@/lib/prisma";

export interface GatewayConfig {
  url: string;
  apiKey: string;
  username?: string;
  password?: string;
  enabled: boolean;
}

let settingTableChecked = false;
async function ensureSettingTable() {
  if (settingTableChecked) return;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "Setting" (
        "key" TEXT PRIMARY KEY,
        "value" TEXT NOT NULL
      );
    `);
    settingTableChecked = true;
  } catch (_) {}
}

/** Get current SMS Gateway Configuration from Database Settings or Defaults */
export async function getGatewayConfig(): Promise<GatewayConfig> {
  await ensureSettingTable();
  try {
    const rows = (await prisma.setting.findMany({
      where: {
        key: {
          in: [
            "sms_gateway_url",
            "sms_gateway_api_key",
            "sms_gateway_user",
            "sms_gateway_pass",
            "sms_gateway_enabled",
          ],
        },
      },
    })) as Array<{ key: string; value: string }>;

    const map = new Map<string, string>(rows.map((r) => [r.key, r.value]));

    const url = (map.get("sms_gateway_url") ?? process.env.SMS_GATEWAY_URL ?? "https://api.sms-gate.app")
      .trim()
      .replace(/\/+$/, "");
    const username = (map.get("sms_gateway_user") ?? process.env.SMS_GATEWAY_USER ?? "-W6I3O").trim();
    const password = (map.get("sms_gateway_pass") ?? process.env.SMS_GATEWAY_PASS ?? "xdnyrooivnzrk2").trim();
    const apiKey = (map.get("sms_gateway_api_key") ?? process.env.SMS_GATEWAY_API_KEY ?? "").trim();

    return {
      url,
      apiKey,
      username,
      password,
      enabled: map.get("sms_gateway_enabled") !== "false",
    };
  } catch (e) {
    return {
      url: "https://api.sms-gate.app",
      apiKey: "",
      username: "-W6I3O",
      password: "xdnyrooivnzrk2",
      enabled: true,
    };
  }
}

/**
 * Send an SMS message through the Android SMS Gateway (Cloud or Local)
 */
export async function sendSms(
  phoneNumber: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const config = await getGatewayConfig();

    if (!config.url) {
      return { success: false, error: "SMS Gateway URL কনফিগার করা নেই" };
    }

    // Standardize mobile number format (e.g. +8801XXXXXXXXX)
    let cleanPhone = phoneNumber.trim().replace(/[^\d+]/g, "");
    if (!cleanPhone.startsWith("+") && cleanPhone.startsWith("01")) {
      cleanPhone = "+88" + cleanPhone;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000); // 12s timeout

    let endpoint = "";
    let headers: Record<string, string> = { "Content-Type": "application/json" };
    let body: any = {};

    if (config.url.includes("sms-gate.app") || (config.username && config.password)) {
      // SMSGate Cloud / Local Server protocol
      endpoint = `${config.url}/3rdparty/v1/message`;
      const creds = Buffer.from(`${config.username}:${config.password}`).toString("base64");
      headers["Authorization"] = `Basic ${creds}`;
      body = {
        phoneNumbers: [cleanPhone],
        textMessage: { text: message },
      };
    } else {
      // Generic Android REST SMS Gateway protocol
      endpoint = `${config.url}/api/send`;
      if (config.apiKey) headers["X-API-Key"] = config.apiKey;
      body = {
        phone_number: cleanPhone,
        message: message,
      };
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeout);
    const data = await response.json().catch(() => ({}));

    if (!response.ok && response.status !== 202 && response.status !== 200) {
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
      error: err.name === "AbortError" ? "SMS গেটওয়ে রেসপন্স টাইমআউট" : err.message || "SMS পাঠানো যায়নি",
    };
  }
}

/**
 * Generate a 6-digit OTP code, store it in Setting table, and send via SMS Gateway
 */
export async function generateAndSendOtp(
  mobile: string,
  purpose: "LOGIN" | "REGISTER" | "FORGOT" = "LOGIN"
): Promise<{ success: boolean; error?: string; devCode?: string }> {
  await ensureSettingTable();

  // Normalize mobile to standard 11-digit BD number
  let clean = mobile.trim().replace(/[^\d]/g, "");
  if (clean.startsWith("880")) clean = clean.slice(3);
  if (clean.length === 10 && clean.startsWith("1")) clean = "0" + clean;

  if (clean.length < 11) {
    return { success: false, error: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন" };
  }

  // Generate 6-digit numeric OTP
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes validity
  const key = `otp_${purpose}_${clean}`;
  const value = JSON.stringify({ code, expiresAt });

  try {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  } catch (err: any) {
    console.error("Error saving OTP setting:", err);
    // Try raw SQL insert if model upsert fails
    try {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "Setting" ("key", "value") VALUES ($1, $2) ON CONFLICT ("key") DO UPDATE SET "value" = $2;`,
        key,
        value
      );
    } catch (rawErr: any) {
      return { success: false, error: "OTP ডাটাবেজে সংরক্ষণ করা যায়নি: " + (rawErr?.message || err?.message) };
    }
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
  await ensureSettingTable();

  let clean = mobile.trim().replace(/[^\d]/g, "");
  if (clean.startsWith("880")) clean = clean.slice(3);
  if (clean.length === 10 && clean.startsWith("1")) clean = "0" + clean;

  const cleanCode = code.trim();
  if (!cleanCode || cleanCode.length < 4) return false;

  const key = `otp_${purpose}_${clean}`;

  try {
    const record = await prisma.setting.findUnique({ where: { key } });
    if (record) {
      const data = JSON.parse(record.value);
      if (data && data.code) {
        if (Date.now() > data.expiresAt) {
          await prisma.setting.delete({ where: { key } }).catch(() => {});
          return false;
        }
        if (data.code === cleanCode) {
          await prisma.setting.delete({ where: { key } }).catch(() => {});
          return true;
        }
      }
    }

    // Fallback check in raw SQL
    const rows: any[] = await prisma.$queryRawUnsafe(`SELECT * FROM "Setting" WHERE "key" = $1;`, key);
    if (rows && rows.length > 0) {
      const data = JSON.parse(rows[0].value);
      if (data && data.code && data.code === cleanCode && Date.now() <= data.expiresAt) {
        await prisma.$executeRawUnsafe(`DELETE FROM "Setting" WHERE "key" = $1;`, key).catch(() => {});
        return true;
      }
    }

    return false;
  } catch (err) {
    console.error("Error verifying OTP:", err);
    return false;
  }
}
