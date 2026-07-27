export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

export const POST = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { message, status } = await req.json();
  const ticket = await prisma.supportTicket.findUnique({ where: { id: ctx.params.id } });
  if (!ticket) throw new ApiError(404, "টিকেট পাওয়া যায়নি");
  if (message) {
    await prisma.ticketMessage.create({ data: { ticketId: ticket.id, senderRole: "ADMIN", message: String(message) } });
  }
  await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: { status: status || (message ? "REPLIED" : ticket.status) },
  });
  return ok({ success: true });
});
