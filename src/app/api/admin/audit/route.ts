export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** Audit / activity log (read) with graceful fallback. */
export const GET = apiHandler(async (req: Request) => {
  await requireAdmin();
  const url = new URL(req.url);
  const action = url.searchParams.get("action")?.trim();
  const q = url.searchParams.get("q")?.trim();
  const take = Math.min(500, Number(url.searchParams.get("limit")) || 200);

  const where: any = {};
  if (action) where.action = action;
  if (q)
    where.OR = [
      { detail: { contains: q } },
      { actor: { contains: q } },
      { targetId: { contains: q } },
    ];

  try {
    const logs = await prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, take });
    return ok({ logs });
  } catch (err: any) {
    console.warn("[AUDIT FALLBACK]", err?.message || err);
    return ok({ logs: [] });
  }
});
