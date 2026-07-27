export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  await prisma.guarantor.delete({ where: { id: ctx.params.id } });
  return ok({ success: true });
});
