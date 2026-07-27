/**
 * Seed script — creates the default admin account and default settings.
 * Credentials are read from .env (ADMIN_EMAIL / ADMIN_PASSWORD).
 *
 * Run: npm run db:seed
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULTS = {
  company_name: "RMF Micro Finance",
  about_title: "আমাদের সম্পর্কে",
  about_text:
    "RMF Micro Finance একটি বিশ্বস্ত ক্ষুদ্রঋণ ও সঞ্চয় সেবাদানকারী প্রতিষ্ঠান। আমরা মাঠ পর্যায়ে সহজ শর্তে লোন এবং নিরাপদ সঞ্চয়ের সুযোগ প্রদান করি।\n\nআমাদের লক্ষ্য — প্রান্তিক ও খুচ্রো উদ্যোক্তাদের আর্থিকভাবে স্বাবলম্বী করে তোলা।\n\nসেবাসমূহ:\n• সহজ শর্তে ক্ষুদ্রঋণ (দৈনিক/সাপ্তাহিক/মাসিক কিস্তি)\n• নিরাপদ সঞ্চয় স্কিম\n• দ্রুত ও ডিজিটাল পেমেন্ট সুবিধা (বিকাশ, নগদ, রকেট, কার্ড)",
  company_address: "বরিশাল, বাংলাদেশ",
  company_phone: "",
  company_email: "mdreanislam6@gmail.com",
  daily_target: "10000",
  company_whatsapp: "01410047741",
  whatsapp_qr: "",
  bkash_qr: "",
  nagad_qr: "",
  penalty_rate: "0",
  grace_days: "0",
};

async function main() {
  // Default admin
  const email = (process.env.ADMIN_EMAIL || "mdreanislam6@gmail.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "Mdrean.10R3AN";
  const name = process.env.ADMIN_NAME || "Md Rean Islam";

  const existing = await prisma.staff.findUnique({ where: { email } });
  if (existing) {
    console.log(`✔ Admin already exists: ${email}`);
  } else {
    await prisma.staff.create({
      data: {
        name,
        email,
        passwordHash: await bcrypt.hash(password, 10),
        role: "ADMIN",
      },
    });
    console.log(`✔ Admin created: ${email}`);
  }

  // Default settings
  for (const [key, value] of Object.entries(DEFAULTS)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }
  console.log("✔ Default settings ensured");

  // Demo customer (optional, only if none exist) — mobile 01700000000 / PIN 1234
  const count = await prisma.customer.count();
  if (count === 0) {
    const c = await prisma.customer.create({
      data: {
        name: "ডেমো কাস্টমার",
        mobile: "01700000000",
        pinHash: await bcrypt.hash("1234", 10),
        address: "বরিশাল সদর, বরিশাল",
        nid: "1234567890",
        guardian: "ডেমো অভিভাবক",
      },
    });
    await prisma.saving.create({ data: { customerId: c.id, balance: 0 } });
    console.log("✔ Demo customer created: 01700000000 / PIN 1234");
  }

  console.log("\n✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
