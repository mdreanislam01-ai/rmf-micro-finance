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
} from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const { email, password } = await req.json();
  if (!email || !password) throw new ApiError(400, "ইমেইল ও পাসওয়ার্ড দিন");

  const staff = await prisma.staff.findUnique({ where: { email: String(email).toLowerCase().trim() } });
  if (!staff || !staff.isActive) throw new ApiError(401, "ভুল ইমেইল অথবা পাসওয়ার্ড");

  const valid = await verifyPassword(String(password), staff.passwordHash);
  if (!valid) throw new ApiError(401, "ভুল ইমেইল অথবা পাসওয়ার্ড");

  const token = await createAdminToken({
    uid: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role as "ADMIN" | "OFFICER",
  });
  setSessionCookie(ADMIN_COOKIE, token, 60 * 60 * 24 * 365);

  await audit(req, { action: "LOGIN", actor: staff.name, actorRole: staff.role, detail: staff.email });

  return ok({ success: true, role: staff.role, name: staff.name });
});
