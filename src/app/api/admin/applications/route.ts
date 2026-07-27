export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

export const GET = apiHandler(async (req: Request) => {
  await requireAdmin();
  const status = new URL(req.url).searchParams.get("status")?.trim();
  const apps = await prisma.loanApplication.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
  });
  return ok({ apps });
});
