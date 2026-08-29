export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

/** Full customer profile: info + loans + savings + transactions */
export const GET = apiHandler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const c = await prisma.customer.findUnique({
    where: { id: ctx.params.id },
    include: {
      officer: { select: { id: true, name: true } },
      savings: true,
      loans: { include: { payments: { orderBy: { paidAt: "desc" } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!c) throw new ApiError(404, "কাস্টমার পাওয়া যায়নি");

  const savingTx = await prisma.savingTransaction.findMany({
    where: { customerId: c.id },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const [collections, onlinePayments] = await Promise.all([
    prisma.collection.findMany({
      where: { customerId: c.id },
      orderBy: { date: "desc" },
      take: 100,
      include: { staff: { select: { name: true } } },
    }),
    prisma.onlinePayment.findMany({
      where: { customerId: c.id },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
  ]);

  const loans = c.loans.map((l) => ({
    ...l,
    paid: l.payments.reduce((s, p) => s + p.amount, 0),
    due: Math.max(0, l.totalReceivable - l.payments.reduce((s, p) => s + p.amount, 0)),
  }));

  const { pinHash, ...safe } = c;
  return ok({
    customer: safe,
    profile: safe,
    savingBalance: c.savings.reduce((s, x) => s + x.balance, 0),
    totalDue: loans.reduce((s, l) => s + l.due, 0),
    activeLoans: loans.filter((l) => l.status === "ACTIVE").length,
    savingTx,
    collections,
    onlinePayments,
    loans,
  });
});

/** Edit customer profile */
export const PUT = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const body = await req.json();
  const data: any = {};
  for (const k of ["name", "address", "nid", "guardian", "photoUrl", "officerId", "area"]) {
    if (k in body) data[k] = body[k] || null;
  }
  if ("lat" in body) data.lat = body.lat != null && body.lat !== "" ? Number(body.lat) : null;
  if ("lng" in body) data.lng = body.lng != null && body.lng !== "" ? Number(body.lng) : null;
  if ("mobile" in body && body.mobile) {
    const exists = await prisma.customer.findUnique({ where: { mobile: body.mobile } });
    if (exists && exists.id !== ctx.params.id)
      throw new ApiError(409, "এই মোবাইল নম্বর অন্য কাস্টমারের");
    data.mobile = body.mobile;
  }
  if ("isActive" in body) data.isActive = Boolean(body.isActive);

  const customer = await prisma.customer.update({ where: { id: ctx.params.id }, data });
  return ok({ success: true, customer });
});

/** Delete customer and related records */
export const DELETE = apiHandler(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const id = ctx.params.id;
  const existing = await prisma.customer.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw new ApiError(404, "কাস্টমার পাওয়া যায়নি");

  await prisma.$transaction(async (tx) => {
    const loans = await tx.loan.findMany({ where: { customerId: id }, select: { id: true } });
    const loanIds = loans.map((l) => l.id);
    if (loanIds.length) {
      await tx.loanPayment.deleteMany({ where: { loanId: { in: loanIds } } });
      await tx.guarantor.deleteMany({ where: { loanId: { in: loanIds } } });
    }
    await tx.collection.deleteMany({ where: { customerId: id } });
    await tx.savingTransaction.deleteMany({ where: { customerId: id } });
    await tx.saving.deleteMany({ where: { customerId: id } });
    await tx.loan.deleteMany({ where: { customerId: id } });
    await tx.notification.deleteMany({ where: { customerId: id } });
    await tx.onlinePayment.deleteMany({ where: { customerId: id } });
    const tickets = await tx.supportTicket.findMany({ where: { customerId: id }, select: { id: true } });
    if (tickets.length) {
      await tx.ticketMessage.deleteMany({ where: { ticketId: { in: tickets.map((x) => x.id) } } });
    }
    await tx.supportTicket.deleteMany({ where: { customerId: id } });
    await tx.loanApplication.deleteMany({ where: { customerId: id } });
    await tx.payment.deleteMany({ where: { customerId: id } });
    await tx.guarantor.deleteMany({ where: { customerId: id } });
    await tx.customer.delete({ where: { id } });
  });

  return ok({ success: true });
});
