export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { loanSchedule } from "@/lib/schedule";

/** Customers with an installment due today or overdue, grouped by area with graceful fallback. */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const now = new Date();
  const today0 = new Date(now);
  today0.setHours(0, 0, 0, 0);

  try {
    const loans = await prisma.loan.findMany({
      where: { status: "ACTIVE" },
      include: {
        customer: { select: { id: true, name: true, mobile: true, area: true, lat: true, lng: true } },
        payments: true,
      },
    });

    type Item = {
      customerId: string;
      name: string;
      mobile: string;
      area: string;
      lat: number | null;
      lng: number | null;
      loanId: string;
      installmentAmount: number;
      dueToday: boolean;
      overdueCount: number;
      overdueDays: number;
      outstanding: number;
    };
    const items: Item[] = [];
    for (const l of loans as any[]) {
      const s = loanSchedule(l, now);
      if (s.paid >= s.n || !s.nextDueDate) continue;
      if (s.nextDueDate > today0) continue; // not due yet
      items.push({
        customerId: l.customerId,
        name: l.customer?.name || "",
        mobile: l.customer?.mobile || "",
        area: (l.customer?.area || "").trim() || "ঢাকা",
        lat: l.customer?.lat ?? null,
        lng: l.customer?.lng ?? null,
        loanId: l.id,
        installmentAmount: l.installmentAmount,
        dueToday: s.dueToday,
        overdueCount: s.overdueCount,
        overdueDays: s.overdueDays,
        outstanding: s.outstanding,
      });
    }

    items.sort((a, b) => b.overdueDays - a.overdueDays || a.name.localeCompare(b.name));

    const groupMap = new Map<string, Item[]>();
    for (const it of items) {
      if (!groupMap.has(it.area)) groupMap.set(it.area, []);
      groupMap.get(it.area)!.push(it);
    }
    const groups = Array.from(groupMap.entries())
      .map(([area, list]) => ({
        area,
        count: list.length,
        outstanding: list.reduce((s, x) => s + x.outstanding, 0),
        items: list,
      }))
      .sort((a, b) => b.count - a.count || a.area.localeCompare(b.area));

    const totalDueToday = items.reduce((s, x) => s + x.installmentAmount, 0);
    const totalOutstanding = items.reduce((s, x) => s + x.outstanding, 0);

    return ok({
      date: today0.toISOString().slice(0, 10),
      count: items.length,
      totalDueToday,
      totalOutstanding,
      items,
      groups,
    });
  } catch (err: any) {
    console.warn("[TODAY DUE]", err?.message || err);
    throw err;
  }
});
