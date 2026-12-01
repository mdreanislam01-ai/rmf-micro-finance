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
  company_phone: "01890047742",
  company_email: "mdreanislam01@gmail.com",
  daily_target: "10000",
  company_whatsapp: "01890047742",
  whatsapp_qr: "",
  bkash_qr: "",
  nagad_qr: "",
  penalty_rate: "0",
  grace_days: "0",
};

async function main() {
  // Only the current owner account is seeded.
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "Admin";
  const phone = process.env.ADMIN_PHONE || "";
  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set (see .env.example)");
  }
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await prisma.staff.deleteMany({
      where: { email: "mdreanislam6@gmail.com" },
    });
  } catch (_) {}

  const existing = await prisma.staff.findFirst({
    where: { OR: [{ email }, { phone }] },
  });

  if (existing) {
    await prisma.staff.update({
      where: { id: existing.id },
      data: {
        email,
        phone,
        passwordHash,
        role: "ADMIN",
        isActive: true,
        isApproved: true,
      },
    });
    console.log(`✔ Admin updated: ${email} / ${phone}`);
  } else {
    await prisma.staff.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: "ADMIN",
        isActive: true,
        isApproved: true,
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

  console.log("\n✅ Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
