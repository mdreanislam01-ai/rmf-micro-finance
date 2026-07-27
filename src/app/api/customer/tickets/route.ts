export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireCustomer, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** Customer's own support tickets (with messages). */
export const GET = apiHandler(async () => {
  const session = await requireCustomer();
  const tickets = await prisma.supportTicket.findMany({
    where: { customerId: session.cid },
    include: { messages: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });
  return ok({ tickets });
});

/** Open a new support ticket. */
export const POST = apiHandler(async (req: Request) => {
  const session = await requireCustomer();
  const { subject, message } = await req.json();
  if (!subject || !message) throw new ApiError(400, "বিষয় ও মেসেজ দিন");
  const ticket = await prisma.supportTicket.create({
    data: {
      customerId: session.cid,
      subject: String(subject).slice(0, 200),
      message: String(message),
      messages: { create: { senderRole: "CUSTOMER", message: String(message) } },
    },
    include: { messages: true },
  });
  return ok({ success: true, ticket });
});
