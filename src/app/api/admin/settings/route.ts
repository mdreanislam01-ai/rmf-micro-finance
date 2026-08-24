export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

const KEYS = [
  "company_name",
  "about_title",
  "about_text",
  "company_address",
  "company_phone",
  "company_email",
  "daily_target",
  "company_whatsapp",
  "whatsapp_qr",
  "bkash_qr",
  "nagad_qr",
  "penalty_rate",
  "grace_days",
  "sms_gateway_url",
  "sms_gateway_user",
  "sms_gateway_pass",
  "sms_gateway_api_key",
  "sms_gateway_enabled",
  "google_drive_client_id",
  "google_drive_client_secret",
  "google_drive_folder_id",
  "google_drive_api_key",
  "google_drive_auto_backup",
];

/** Get all settings */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const rows = await prisma.setting.findMany();
  const settings: Record<string, string> = {};
  rows.forEach((r) => (settings[r.key] = r.value));
  return ok({ settings });
});

/** Update settings */
export const PUT = apiHandler(async (req: Request) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "শুধুমাত্র এডমিন সেটিংস পরিবর্তন করতে পারবে");

  const body = await req.json();
  for (const key of Object.keys(body)) {
    if (!KEYS.includes(key)) continue;
    await prisma.setting.upsert({
      where: { key },
      update: { value: String(body[key] ?? "") },
      create: { key, value: String(body[key] ?? "") },
    });
  }
  return ok({ success: true });
});
