export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireCustomer } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** Customer's own dashboard data — strictly scoped to the logged-in customer */
export const GET = apiHandler(async () => {
  const session = await requireCustomer();

  const customer = await prisma.customer.findUnique({
    where: { id: session.cid },
    include: {
      savings: true,
      loans: { include: { payments: { orderBy: { paidAt: "desc" } } }, orderBy: { createdAt: "desc" } },
    },
  });
  if (!customer) throw new Error("একাউন্ট পাওয়া যায়নি");

  const [savingTx, collections, notifications, onlinePayments] = await Promise.all([
    prisma.savingTransaction.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.collection.findMany({
      where: { customerId: customer.id },
      orderBy: { date: "desc" },
      take: 50,
    }),
    prisma.notification.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
    prisma.onlinePayment.findMany({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  const savingBalance = customer.savings.reduce((s, x) => s + x.balance, 0);
  const loans = customer.loans.map((l) => {
    const paid = l.payments.reduce((s, p) => s + p.amount, 0);
    return {
      id: l.id,
      principal: l.principal,
      totalReceivable: l.totalReceivable,
      totalPayable: l.totalReceivable,
      serviceChargePct: l.serviceChargePct,
      installmentAmount: l.installmentAmount,
      installmentCount: l.installmentCount,
      frequency: l.frequency,
      status: l.status,
      startDate: l.startDate,
      purpose: l.purpose,
      paid,
      due: Math.max(0, l.totalReceivable - paid),
      payments: l.payments,
    };
  });

  // All loan-payment rows of this customer (newest first). The customer portal
  // reads `data.payments` for the passbook ledger and the "paid today" check,
  // where each entry is expected to carry a `createdAt` timestamp.
  const payments = customer.loans
    .flatMap((l) => l.payments)
    .sort((a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime())
    .map((p) => ({ ...p, createdAt: p.paidAt }));

  const totalDue = loans.reduce((s, l) => s + l.due, 0);

  const applications = await prisma.loanApplication.findMany({
    where: { OR: [{ mobile: customer.mobile }, { customerId: customer.id }] },
    orderBy: { createdAt: "desc" },
  });
  const companyName = (await prisma.setting.findUnique({ where: { key: "company_name" } }))?.value || "RMF Micro Finance";

  return ok({
    profile: {
      id: customer.id,
      name: customer.name,
      mobile: customer.mobile,
      address: customer.address,
      nid: customer.nid,
      guardian: customer.guardian,
      createdAt: customer.createdAt,
    },
    // Same record in the exact shape the customer portal UI reads
    // (`data.customer.*`) — keeps admin-entered data visible after login.
    customer: {
      id: customer.id,
      code: "C-" + customer.id,
      name: customer.name,
      mobile: customer.mobile,
      address: customer.address,
      nid: customer.nid,
      guardian: customer.guardian,
      fatherName: customer.guardian,
      photoUrl: customer.photoUrl,
      area: customer.area,
      isActive: customer.isActive,
      createdAt: customer.createdAt,
      savingBalance,
    },
    savingBalance,
    totalDue,
    activeLoans: loans.filter((l) => l.status === "ACTIVE").length,
    loans,
    payments,
    savingTx,
    collections,
    notifications,
    onlinePayments,
    applications,
    companyName,
    supportWhatsapp: (await prisma.setting.findUnique({ where: { key: "company_whatsapp" } }))?.value || "",
  });
});
