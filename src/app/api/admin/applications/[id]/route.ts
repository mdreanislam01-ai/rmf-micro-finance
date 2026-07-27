export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

export const PUT = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { status, note } = await req.json();
  const data: any = { updatedAt: new Date() };
  if (status) data.status = status;
  if (note !== undefined) data.note = note || null;
  const app = await prisma.loanApplication.update({ where: { id: ctx.params.id }, data });
  if (!app) throw new ApiError(404, "আবেদন পাওয়া যায়নি");
  return ok({ success: true, app });
});
