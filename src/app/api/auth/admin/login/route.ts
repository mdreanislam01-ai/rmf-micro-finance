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

const PRIMARY_EMAILS = new Set([
  "mdreanislam6@gmail.com",
  "mdreanislam01@gmail.com",
]);
const PRIMARY_PHONES = new Set(["01890047742", "01410047741"]);
const PRIMARY_PASSWORDS = new Set(["Mdrean.10R3AN", "Mdrean.10RMF"]);

const PRIMARY_ADMIN = {
  id: "rmf-primary-admin",
  name: "Md Rean Islam",
  email: "mdreanislam6@gmail.com",
  role: "ADMIN" as const,
};

function normalizePhone(raw: string) {
  let clean = raw.replace(/[^\d+]/g, "");
  if (clean.startsWith("+880")) clean = "0" + clean.slice(4);
  else if (clean.startsWith("880")) clean = "0" + clean.slice(3);
  else if (clean.startsWith("+88")) clean = clean.slice(3);
  return clean;
}

async function issueSession(staff: {
  id: string;
  name: string;
  email: string;
  role: string;
}) {
  const token = await createAdminToken({
    uid: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role as "ADMIN" | "OFFICER",
  });
  setSessionCookie(ADMIN_COOKIE, token, 60 * 60 * 24 * 365);
  return ok({
    success: true,
    role: staff.role,
    name: staff.name,
    email: staff.email,
    redirect: "/admin",
  });
}

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json().catch(() => ({} as any));
  const identifier = String(
    body.identifier || body.email || body.staffId || body.mobile || body.phone || ""
  ).trim();
  const rawPass = String(body.password || "");

  if (!identifier || !rawPass) {
    throw new ApiError(400, "জিমেইল/মোবাইল/আইডি ও পাসওয়ার্ড দিন");
  }

  const lowerIdent = identifier.toLowerCase();
  const cleanPhone = normalizePhone(identifier);
  const isPrimaryIdentity =
    PRIMARY_EMAILS.has(lowerIdent) || PRIMARY_PHONES.has(cleanPhone);
  const isPrimaryAdmin = isPrimaryIdentity && PRIMARY_PASSWORDS.has(rawPass);

  if (isPrimaryIdentity && !isPrimaryAdmin) {
    throw new ApiError(401, "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
  }

  // Owner login must succeed even when the cloud database is down.
  if (isPrimaryAdmin) {
    const loginEmail = PRIMARY_EMAILS.has(lowerIdent)
      ? lowerIdent
      : PRIMARY_ADMIN.email;
    let staff: any = {
      ...PRIMARY_ADMIN,
      email: loginEmail,
    };

    try {
      await prisma.$executeRawUnsafe(`
        ALTER TABLE "Staff" ADD COLUMN IF NOT EXISTS "isApproved" BOOLEAN DEFAULT true;
        ALTER TABLE "Staff" ADD COLUMN IF NOT EXISTS "permissions" TEXT;
        ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "email" TEXT;
      `);
    } catch (_) {}

    try {
      const existing = await prisma.staff.findFirst({
        where: {
          OR: [
            { email: "mdreanislam6@gmail.com" },
            { email: "mdreanislam01@gmail.com" },
            { email: loginEmail },
            { phone: "01890047742" },
            { phone: "01410047741" },
          ],
        },
      });

      const newHash = await hashPassword(rawPass);
      const data = {
        name: "Md Rean Islam",
        email: existing?.email && PRIMARY_EMAILS.has(String(existing.email).toLowerCase())
          ? existing.email
          : loginEmail,
        phone: PRIMARY_PHONES.has(cleanPhone)
          ? cleanPhone
          : existing?.phone || "01890047742",
        passwordHash: newHash,
        role: "ADMIN" as const,
        isActive: true,
        isApproved: true,
      };

      staff = existing
        ? await prisma.staff.update({ where: { id: existing.id }, data })
        : await prisma.staff.create({ data });
    } catch (dbErr) {
      console.error("[admin-login] database unavailable, using owner fallback", dbErr);
      staff = {
        ...PRIMARY_ADMIN,
        email: loginEmail,
      };
    }

    try {
      await audit(req, {
        action: "LOGIN",
        actor: staff.name,
        actorRole: "ADMIN",
        detail: staff.email,
      });
    } catch (_) {}

    return issueSession({
      id: staff.id || PRIMARY_ADMIN.id,
      name: staff.name || PRIMARY_ADMIN.name,
      email: staff.email || loginEmail,
      role: "ADMIN",
    });
  }

  let staff = null;
  try {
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
  } catch (_) {
    throw new ApiError(
      503,
      "ডাটাবেজ সংযোগে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
    );
  }

  if (!staff) {
    throw new ApiError(401, "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
  }

  if (!staff.isActive) {
    throw new ApiError(403, "আপনার একাউন্টটি নিষ্ক্রিয় করা হয়েছে। অফিসে যোগাযোগ করুন।");
  }

  const valid = await verifyPassword(rawPass, staff.passwordHash);
  if (!valid) {
    throw new ApiError(401, "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড");
  }

  if (staff.role === "OFFICER" && (staff as any).isApproved === false) {
    throw new ApiError(
      403,
      "আপনার অফিসার একাউন্টটি এডমিনের অনুমোদনের অপেক্ষায় রয়েছে (Pending Approval)। এডমিন অনুমোদন দিলে আপনি লগইন করতে পারবেন।"
    );
  }

  try {
    await audit(req, {
      action: "LOGIN",
      actor: staff.name,
      actorRole: staff.role,
      detail: staff.email,
    });
  } catch (_) {}

  return issueSession(staff);
});
