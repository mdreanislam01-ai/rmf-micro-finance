export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

export const GET = apiHandler(async () => {
  await requireAdmin();
  const tickets = await prisma.supportTicket.findMany({
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  const ids = Array.from(new Set(tickets.map((t) => t.customerId)));
  const custs = await prisma.customer.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, mobile: true },
  });
  const cmap: Record<string, any> = {};
  custs.forEach((c) => (cmap[c.id] = c));
  const rows = tickets.map((t) => ({ ...t, customer: cmap[t.customerId] || null }));
  return ok({ tickets: rows });
});
