export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireCustomer, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

/** Customer adds a message to their own ticket. */
export const POST = apiHandler(async (req: Request, ctx: Ctx) => {
  const session = await requireCustomer();
  const ticket = await prisma.supportTicket.findUnique({ where: { id: ctx.params.id } });
  if (!ticket || ticket.customerId !== session.cid) throw new ApiError(404, "টিকেট পাওয়া যায়নি");
  const { message } = await req.json();
  if (!message) throw new ApiError(400, "মেসেজ দিন");
  await prisma.ticketMessage.create({ data: { ticketId: ticket.id, senderRole: "CUSTOMER", message: String(message) } });
  await prisma.supportTicket.update({ where: { id: ticket.id }, data: { status: "OPEN" } });
  return ok({ success: true });
});
