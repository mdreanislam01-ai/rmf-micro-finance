export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { creditScore } from "@/lib/num";

/** Customer list (with loan + savings summary) */
export const GET = apiHandler(async (req: Request) => {
  await requireAdmin();
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();

  const customers = await prisma.customer.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { mobile: { contains: q } },
            { nid: { contains: q } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    include: {
      officer: { select: { name: true } },
      savings: true,
      loans: { include: { payments: true } },
    },
  });

  const rows = customers.map((c) => {
    const activeLoans = c.loans.filter((l) => l.status === "ACTIVE");
    const totalDue = activeLoans.reduce(
      (s, l) => s + Math.max(0, l.totalReceivable - l.payments.reduce((x, p) => x + p.amount, 0)),
      0
    );
    return {
      id: c.id,
      name: c.name,
      mobile: c.mobile,
      address: c.address,
      nid: c.nid,
      guardian: c.guardian,
      photoUrl: c.photoUrl,
      area: c.area,
      lat: c.lat,
      lng: c.lng,
      isActive: c.isActive,
      createdAt: c.createdAt,
      officerName: c.officer?.name || "—",
      savingBalance: c.savings.reduce((s, x) => s + x.balance, 0),
      activeLoans: activeLoans.length,
      totalDue,
      credit: creditScore(c.loans),
      loans: c.loans.map((l) => {
        const paid = l.payments.reduce((s, p) => s + p.amount, 0);
        return {
          id: l.id,
          principal: l.principal,
          totalPayable: l.totalReceivable,
          paid,
          status: l.status,
        };
      }),
    };
  });

  return ok({ customers: rows });
});

/** Add new customer (নাম, ঠিকানা, মোবাইল, পিন, এনআইডি ...) */
export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const body = await req.json();
  const { name, mobile, pin, address, nid, guardian, fatherName, officerId, photoUrl, area, lat, lng } = body;

  if (!name || !mobile || !pin) throw new ApiError(400, "নাম, মোবাইল নম্বর ও পিন আবশ্যক");
  if (!/^[0-9]{4,6}$/.test(String(pin))) throw new ApiError(400, "পিন ৪–৬ সংখ্যার হতে হবে");
  if (!/^01[0-9]{9}$/.test(String(mobile)))
    throw new ApiError(400, "সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)");

  const exists = await prisma.customer.findUnique({ where: { mobile: String(mobile) } });
  if (exists) throw new ApiError(409, "এই মোবাইল নম্বরে ইতিমধ্যে একটি একাউন্ট আছে");

  const customer = await prisma.customer.create({
    data: {
      name,
      mobile: String(mobile),
      pinHash: await hashPassword(String(pin)),
      address: address || null,
      nid: nid || null,
      guardian: guardian || fatherName || null,
      photoUrl: photoUrl || null,
      officerId: officerId || null,
      area: area || null,
      lat: lat != null && lat !== "" ? Number(lat) : null,
      lng: lng != null && lng !== "" ? Number(lng) : null,
    },
  });

  // খালি সঞ্চয় একাউন্ট খুলে দিন
  await prisma.saving.create({ data: { customerId: customer.id, balance: 0 } });

  return ok({ success: true, customer });
});
