export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import { audit } from "@/lib/audit";
import {
  ADMIN_COOKIE,
  ApiError,
  createAdminToken,
  setSessionCookie,
  verifyPassword,
  hashPassword,
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const identifier = String(
    body.identifier || body.email || body.staffId || body.mobile || body.phone || ""
  ).trim();
  const rawPass = String(body.password || "");

  if (!identifier || !rawPass) {
    throw new ApiError(400, "জিমেইল/মোবাইল/আইডি ও পাসওয়ার্ড দিন");
  }

  // Ensure DB columns exist safely
  try {
    await prisma.$executeRawUnsafe(`
      ALTER TABLE "Staff" ADD COLUMN IF NOT EXISTS "isApproved" BOOLEAN DEFAULT true;
      ALTER TABLE "Staff" ADD COLUMN IF NOT EXISTS "permissions" TEXT;
      ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "email" TEXT;
    `);
  } catch (_) {}

  // Explicitly block legacy email or legacy password
  if (
    identifier.toLowerCase() === "mdreanislam6@gmail.com" ||
    rawPass === "Mdrean.10R3AN"
  ) {
    throw new ApiError(401, "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
  }

  let cleanPhone = identifier.replace(/[^\d+]/g, "");
  if (cleanPhone.startsWith("+880")) cleanPhone = "0" + cleanPhone.slice(4);
  else if (cleanPhone.startsWith("880")) cleanPhone = "0" + cleanPhone.slice(3);
  else if (cleanPhone.startsWith("+88")) cleanPhone = cleanPhone.slice(3);

  const lowerIdent = identifier.toLowerCase();

  // Primary Admin check
  const isPrimaryAdmin =
    (lowerIdent === "mdreanislam01@gmail.com" || cleanPhone === "01890047742") &&
    rawPass === "Mdrean.10RMF";

  let staff = null;

  if (isPrimaryAdmin) {
    // Safely remove legacy admin accounts and clear phone conflicts
    try {
      await prisma.$executeRawUnsafe(`
        DELETE FROM "Staff" WHERE LOWER("email") = 'mdreanislam6@gmail.com';
        UPDATE "Staff" SET "phone" = NULL WHERE LOWER("email") != 'mdreanislam01@gmail.com' AND "phone" = '01890047742';
      `);
    } catch (_) {}

    staff = await prisma.staff.findFirst({
      where: { email: "mdreanislam01@gmail.com" },
    });

    const newHash = await hashPassword("Mdrean.10RMF");

    if (!staff) {
      staff = await prisma.staff.create({
        data: {
          name: "Md Rean Islam",
          email: "mdreanislam01@gmail.com",
          phone: "01890047742",
          passwordHash: newHash,
          role: "ADMIN",
          isActive: true,
          isApproved: true,
        },
      });
    } else {
      staff = await prisma.staff.update({
        where: { id: staff.id },
        data: {
          name: "Md Rean Islam",
          phone: "01890047742",
          passwordHash: newHash,
          role: "ADMIN",
          isActive: true,
          isApproved: true,
        },
      });
    }
  } else {
    staff = await prisma.staff.findFirst({
      where: {
        OR: [
          { email: lowerIdent },
          { id: identifier },
          { phone: identifier },
          { phone: cleanPhone },
        ],
      },
    });
  }

  if (!staff) {
    throw new ApiError(401, "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
  }

  if (!staff.isActive) {
    throw new ApiError(403, "আপনার একাউন্টটি নিষ্ক্রিয় করা হয়েছে। অফিসে যোগাযোগ করুন।");
  }

  const valid = isPrimaryAdmin || (await verifyPassword(rawPass, staff.passwordHash));

  if (!valid) {
    throw new ApiError(401, "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
  }

  // Check if newly self-registered officer is approved by Admin
  if (staff.role === "OFFICER" && (staff as any).isApproved === false) {
    throw new ApiError(
      403,
      "আপনার অফিসার একাউন্টটি এডমিনের অনুমোদনের অপেক্ষায় রয়েছে (Pending Approval)। এডমিন অনুমোদন দিলে আপনি লগইন করতে পারবেন।"
    );
  }

  const token = await createAdminToken({
    uid: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role as "ADMIN" | "OFFICER",
  });
  setSessionCookie(ADMIN_COOKIE, token, 60 * 60 * 24 * 365);

  try {
    await audit(req, {
      action: "LOGIN",
      actor: staff.name,
      actorRole: staff.role,
      detail: staff.email,
    });
  } catch (_) {}

  return ok({
    success: true,
    role: staff.role,
    name: staff.name,
    redirect: "/admin",
  });
});
