export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, hashPassword, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

/** Edit officer (approve/activate/name/phone/permissions) */
export const PUT = apiHandler(async (req: Request, ctx: Ctx) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "শুধুমাত্র এডমিন অফিসার নিয়ন্ত্রণ করতে পারবে");

  const body = await req.json();
  const data: any = {};
  if ("name" in body) data.name = body.name;
  if ("phone" in body) data.phone = body.phone || null;
  if ("isActive" in body) data.isActive = Boolean(body.isActive);
  if ("isApproved" in body) data.isApproved = Boolean(body.isApproved);
  if ("permissions" in body) data.permissions = body.permissions;

  const staff = await prisma.staff.update({
    where: { id: ctx.params.id },
    data,
  });

  const { passwordHash, ...safe } = staff;
  return ok({ success: true, staff: safe });
});

/** Reset officer password */
export const POST = apiHandler(async (req: Request, ctx: Ctx) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "Forbidden");
  const { password } = await req.json();
  if (String(password || "").length < 6)
    throw new ApiError(400, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");

  await prisma.staff.update({
    where: { id: ctx.params.id },
    data: { passwordHash: await hashPassword(String(password)) },
  });
  return ok({ success: true });
});

/** Delete officer */
export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "Forbidden");
  const target = await prisma.staff.findUnique({ where: { id: ctx.params.id } });
  if (!target) throw new ApiError(404, "অফিসার পাওয়া যায়নি");
  if (target.role === "ADMIN") throw new ApiError(403, "এডমিন একাউন্ট মুছা যাবে না");

  await prisma.staff.delete({ where: { id: ctx.params.id } });
  return ok({ success: true });
});
