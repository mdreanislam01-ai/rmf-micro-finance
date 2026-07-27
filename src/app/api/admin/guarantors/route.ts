export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

export const GET = apiHandler(async (req: Request) => {
  await requireAdmin();
  const customerId = new URL(req.url).searchParams.get("customerId");
  const guarantors = await prisma.guarantor.findMany({
    where: customerId ? { customerId } : {},
    orderBy: { id: "desc" },
  });
  return ok({ guarantors });
});

export const POST = apiHandler(async (req: Request) => {
  await requireAdmin();
  const b = await req.json();
  if (!b.name || !b.mobile) throw new ApiError(400, "নাম ও মোবাইল আবশ্যক");
  const g = await prisma.guarantor.create({
    data: {
      name: String(b.name),
      mobile: String(b.mobile),
      relation: b.relation || null,
      nid: b.nid || null,
      customerId: b.customerId || null,
      loanId: b.loanId || null,
    },
  });
  return ok({ success: true, guarantor: g });
});
