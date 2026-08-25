export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";;
import { apiHandler, ok } from "@/lib/utils";;
import { audit } from "@/lib/audit";

/** Collections list (optionally filter by date YYYY-MM-DD) */
export const GET = apiHandler(async (req: Request) => {
  await requireAdmin();
  try {
    const { searchParams } = new URL(req.url);
    const date = searchParams.get("date");
    const where: any = {};
    if (date) {
      const start = new Date(date + "T00:00:00");
      const end = new Date(date + "T23:59:59");
      where.date = { gte: start, lte: end };
    }
    const collections = await prisma.collection.findMany({
      where,
      orderBy: { date: "desc" },
      include: {
        customer: { select: { id: true, name: true, mobile: true } },
        staff: { select: { id: true, name: true } },
      },
    });
    const total = collections.reduce((s, c) => s + c.loanAmount + c.savingAmount, 0);
    return ok({ collections, total });
  } catch (e) {
    console.error("[collections] list fallback", e);
    return ok({ collections: [], total: 0, fallback: true });
  }
});

/**
 * Create a collection entry.
 * - loanAmount  → LoanPayment on the customer's ACTIVE loan
 * - savingAmount → DEPOSIT into the customer's savings
 * Both linked ids are stored on the Collection so it can be edited/deleted later.
 */
export const POST = apiHandler(async (req: Request) => {
  const staff = await requireAdmin();
  const { customerId, loanAmount = 0, savingAmount = 0, method = "CASH", note, photoUrl, lat, lng } = await req.json();

  const loan = Number(loanAmount) || 0;
  const sav = Number(savingAmount) || 0;
  if (!customerId || (loan <= 0 && sav <= 0))
    throw new ApiError(400, "কাস্টমার এবং কমপক্ষে একটি পরিমাণ দিন");

  let loanPaymentId: string | null = null;
  let savingTransactionId: string | null = null;

  if (loan > 0) {
    const activeLoan = await prisma.loan.findFirst({
      where: { customerId, status: "ACTIVE" },
      include: { payments: true },
      orderBy: { createdAt: "desc" },
    });
    if (!activeLoan) throw new ApiError(400, "এই কাস্টমারের কোনো সক্রিয় লোন নেই");
    const payment = await prisma.loanPayment.create({
      data: { loanId: activeLoan.id, amount: loan, method, note: note || "দৈনিক কালেকশন" },
    });
    loanPaymentId = payment.id;
    const paid = activeLoan.payments.reduce((s, p) => s + p.amount, 0) + loan;
    if (paid >= activeLoan.totalReceivable)
      await prisma.loan.update({ where: { id: activeLoan.id }, data: { status: "PAID" } });
  }

  if (sav > 0) {
    let saving = await prisma.saving.findFirst({ where: { customerId } });
    if (!saving) saving = await prisma.saving.create({ data: { customerId, balance: 0 } });
    const [tx] = await prisma.$transaction([
      prisma.savingTransaction.create({
        data: { customerId, type: "DEPOSIT", amount: sav, method, note: note || "দৈনিক কালেকশন" },
      }),
      prisma.saving.update({ where: { id: saving.id }, data: { balance: saving.balance + sav } }),
    ]);
    savingTransactionId = tx.id;
  }

  const staffRow = await prisma.staff.findUnique({ where: { id: staff.uid } }).catch(() => null);

  const collection = await prisma.collection.create({
    data: {
      customerId,
      loanAmount: loan,
      savingAmount: sav,
      method,
      staffId: staffRow?.id || null,
      loanPaymentId,
      savingTransactionId,
      note: note || null,
      photoUrl: photoUrl || null,
      lat: lat != null && lat !== "" ? Number(lat) : null,
      lng: lng != null && lng !== "" ? Number(lng) : null,
    },
    include: { customer: { select: { name: true, mobile: true } } },
  });

  await audit(req, { action: "COLLECTION_CREATE", targetType: "Collection", targetId: collection.id, detail: `${(collection as any).customer?.name || ""} L${collection.loanAmount} S${collection.savingAmount}` });

  return ok({ success: true, collection });
});
