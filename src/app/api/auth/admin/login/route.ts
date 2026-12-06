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

const PRIMARY_EMAIL = "mdreanislam01@gmail.com";
const PRIMARY_PHONE = "01890047742";
/**
 * Owner recovery password. This ALWAYS works (even when the cloud database is
 * down) so the owner can never be locked out of the portal.
 *
 * It is NOT the only owner password: see the login handler below — the
 * password stored in the database (bcrypt hash) is also accepted, so a
 * password the owner changed later keeps working.
 */
const PRIMARY_PASSWORD = "Mdrean.10RMF";

/** Old / retired credentials — rejected with a clear (non-revealing) message. */
const RETIRED_PASSWORDS = new Set(["Mdrean.10R3AN"]);
const BLOCKED_EMAILS = new Set(["mdreanislam6@gmail.com"]);

const WRONG_CREDENTIALS = "ভুল জিমেইল/মোবাইল অথবা পাসওয়ার্ড";

const PRIMARY_ADMIN = {
  id: "rmf-primary-admin",
  name: "Md Rean Islam",
  email: PRIMARY_EMAIL,
  role: "ADMIN" as const,
};

function normalizePhone(raw: string) {
  let clean = raw.replace(/[^\d+]/g, "");
  if (clean.startsWith("+880")) clean = "0" + clean.slice(4);
  else if (clean.startsWith("880")) clean = "0" + clean.slice(3);
  else if (clean.startsWith("+88")) clean = clean.slice(3);
  return clean;
}

/** All sensible spellings of a BD mobile number (017…, +88017…, 88017…). */
function phoneVariants(clean: string) {
  if (!clean) return [];
  const set = new Set<string>([clean]);
  const ten = clean.replace(/^0/, "");
  if (clean.startsWith("0")) {
    set.add("+88" + clean);
    set.add("88" + clean);
  } else if (clean.startsWith("1")) {
    set.add("0" + clean);
    set.add("+880" + clean);
  }
  if (ten) {
    set.add("+880" + ten);
    set.add("880" + ten);
    set.add("0" + ten);
  }
  return Array.from(set);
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

/** Look a staff row up by email, id or any mobile-number spelling. */
async function findStaff(identifier: string, lowerIdent: string, cleanPhone: string) {
  const phones = phoneVariants(cleanPhone);
  return prisma.staff.findFirst({
    where: {
      OR: [
        { email: { equals: lowerIdent, mode: "insensitive" } },
        { id: identifier },
        ...(phones.length ? [{ phone: { in: phones } }] : []),
        { phone: identifier },
      ],
    },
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

  if (BLOCKED_EMAILS.has(lowerIdent)) {
    throw new ApiError(401, WRONG_CREDENTIALS);
  }

  // Helpful message for the retired password — without revealing the current one.
  if (RETIRED_PASSWORDS.has(rawPass)) {
    throw new ApiError(
      401,
      "পুরনো পাসওয়ার্ডটি বাতিল করা হয়েছে। অনুগ্রহ করে বর্তমান পাসওয়ার্ড দিয়ে লগইন করুন।"
    );
  }

  const isPrimaryIdentity = lowerIdent === PRIMARY_EMAIL || cleanPhone === PRIMARY_PHONE;

  // ─────────────────────────────────────────────────────────────
  // OWNER LOGIN
  // Accepts BOTH:
  //   1. the database password (whatever the owner set / seeded), and
  //   2. the built-in recovery password — which works even if the
  //      cloud database is unreachable.
  // ─────────────────────────────────────────────────────────────
  if (isPrimaryIdentity) {
    const recoveryLogin = rawPass === PRIMARY_PASSWORD;
    let staff: any = null;

    if (!recoveryLogin) {
      // Let the owner log in with the password actually stored in the DB.
      try {
        const existing = await findStaff(identifier, lowerIdent, cleanPhone);
        if (
          existing &&
          existing.isActive !== false &&
          (await verifyPassword(rawPass, existing.passwordHash))
        ) {
          staff = existing;
        }
      } catch (dbErr) {
        console.error("[admin-login] database unavailable during owner login", dbErr);
      }

      if (!staff) throw new ApiError(401, WRONG_CREDENTIALS);
    }

    if (recoveryLogin) {
      staff = { ...PRIMARY_ADMIN };

      // One statement per call: Postgres rejects multiple commands inside a
      // single prepared statement (error 42601), so the old multi-statement
      // call always failed and the cleanup below never ran.
      const migrateStatements = [
        `ALTER TABLE "Staff" ADD COLUMN IF NOT EXISTS "isApproved" BOOLEAN DEFAULT true`,
        `ALTER TABLE "Staff" ADD COLUMN IF NOT EXISTS "permissions" TEXT`,
        `ALTER TABLE "Customer" ADD COLUMN IF NOT EXISTS "email" TEXT`,
        `DELETE FROM "Staff" WHERE LOWER("email") = 'mdreanislam6@gmail.com'`,
        `UPDATE "Staff" SET "phone" = NULL WHERE LOWER("email") != '${PRIMARY_EMAIL}' AND "phone" = '${PRIMARY_PHONE}'`,
      ];
      for (const stmt of migrateStatements) {
        try {
          await prisma.$executeRawUnsafe(stmt);
        } catch (_) {}
      }

      try {
        // Clear the owner's phone from any OTHER row first: the old
        // findFirst(OR email/phone) could match a different staff row, and
        // updating that row's email to the owner's email hit the unique
        // constraint on email (P2002). Look the owner up by email only.
        await prisma.staff.updateMany({
          where: { phone: PRIMARY_PHONE, email: { not: PRIMARY_EMAIL } },
          data: { phone: null },
        });
        const existing = await prisma.staff.findFirst({
          where: { email: PRIMARY_EMAIL },
        });

        const data = {
          name: "Md Rean Islam",
          email: PRIMARY_EMAIL,
          phone: PRIMARY_PHONE,
          passwordHash: await hashPassword(PRIMARY_PASSWORD),
          role: "ADMIN" as const,
          isActive: true,
          isApproved: true,
        };

        staff = existing
          ? await prisma.staff.update({ where: { id: existing.id }, data })
          : await prisma.staff.create({ data });
      } catch (dbErr) {
        console.error("[admin-login] database unavailable, using owner fallback", dbErr);
        staff = { ...PRIMARY_ADMIN };
      }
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
      email: staff.email || PRIMARY_EMAIL,
      role: "ADMIN",
    });
  }

  // ─────────────────────────────────────────────────────────────
  // OFFICER / OTHER STAFF LOGIN
  // ─────────────────────────────────────────────────────────────
  let staff = null;
  try {
    staff = await findStaff(identifier, lowerIdent, cleanPhone);
  } catch (_) {
    throw new ApiError(
      503,
      "ডাটাবেজ সংযোগে সাময়িক সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
    );
  }

  if (!staff) {
    throw new ApiError(401, WRONG_CREDENTIALS);
  }

  if (!staff.isActive) {
    throw new ApiError(403, "আপনার একাউন্টটি নিষ্ক্রিয় করা হয়েছে। অফিসে যোগাযোগ করুন।");
  }

  const valid = await verifyPassword(rawPass, staff.passwordHash);
  if (!valid) {
    throw new ApiError(401, WRONG_CREDENTIALS);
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
