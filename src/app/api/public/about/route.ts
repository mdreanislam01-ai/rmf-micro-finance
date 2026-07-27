export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";

/** Public: About page content managed from Admin → Settings */
export const GET = apiHandler(async () => {
  const rows = await prisma.setting.findMany();
  const settings: Record<string, string> = {};
  rows.forEach((r) => (settings[r.key] = r.value));

  return ok({
    about: {
      companyName: settings.company_name || "RMF Micro Finance",
      title: settings.about_title || "আমাদের সম্পর্কে",
      text:
        settings.about_text ||
        "RMF Micro Finance — ক্ষুদ্র ঋণ ও সঞ্চয় ব্যবস্থাপনায় একটি বিশ্বস্ত প্রতিষ্ঠান। আমরা মাঠ পর্যায়ে সহজ শর্তে লোন ও নিরাপদ সঞ্চয়ের সেবা প্রদান করি।",
      address: settings.company_address || "",
      phone: settings.company_phone || "",
      email: settings.company_email || "",
      whatsapp: settings.company_whatsapp || "",
      penaltyRate: Number(settings.penalty_rate) || 0,
      graceDays: Number(settings.grace_days) || 0,
      paymentQr: {
        whatsapp: settings.whatsapp_qr || "",
        bkash: settings.bkash_qr || "",
        nagad: settings.nagad_qr || "",
      },
    },
  });
});
