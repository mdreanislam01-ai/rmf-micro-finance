export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

/** Delete a payment record (edit/fix mistakes) */
export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "শুধুমাত্র এডমিন মুছতে পারবে");
  await prisma.payment.delete({ where: { id: ctx.params.id } });
  return ok({ success: true });
});
