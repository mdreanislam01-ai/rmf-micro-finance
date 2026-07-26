export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** All notifications (admin view) */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const notifications = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    include: { customer: { select: { name: true, mobile: true } } },
  });
  return ok({ notifications });
});

/** Send notification — to one customer or globally (all customers) */
export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const { title, body, type = "GENERAL", customerId } = await req.json();
  if (!title || !body) throw new ApiError(400, "টাইটেল ও বিবরণ দিন");

  if (customerId) {
    const n = await prisma.notification.create({
      data: { title, body, type, customerId },
    });
    return ok({ success: true, notification: n });
  }

  // global → create one row per active customer (so each sees it) + keep a template row
  const customers = await prisma.customer.findMany({ where: { isActive: true }, select: { id: true } });
  await prisma.notification.createMany({
    data: customers.map((c) => ({ title, body, type, customerId: c.id })),
  });
  return ok({ success: true, sentTo: customers.length });
});
