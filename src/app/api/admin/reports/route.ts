export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { loanSchedule, agingBucket } from "@/lib/schedule";

function rangeSince(range: string, now: Date): Date {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  if (range === "today") return d;
  if (range === "week") {
    d.setDate(d.getDate() - 6);
    return d;
  }
  // month (default)
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

/** Aging buckets, Portfolio-at-Risk and per-officer performance. */
export const GET = apiHandler(async (req: Request) => {
  await requireAdmin();
  const url = new URL(req.url);
  const range = (url.searchParams.get("range") || "month").toLowerCase();
  const now = new Date();
  const since = rangeSince(range, now);
  const today0 = new Date(now);
  today0.setHours(0, 0, 0, 0);
  const days = Math.max(1, Math.round((today0.getTime() - since.getTime()) / 86400000) + 1);

  // ── Aging + PAR ─────────────────────────────
  const loans = await prisma.loan.findMany({
    where: { status: "ACTIVE" },
    include: { payments: true },
  });
  const buckets: Record<string, number> = { "1-30": 0, "31-60": 0, "61-90": 0, "90+": 0 };
  const parBuckets: Record<string, number> = { "30": 0, "60": 0, "90": 0 };
  let overdueLoanOutstanding = 0;
  let totalOutstanding = 0;
  for (const l of loans as any[]) {
    const s = loanSchedule(l, now);
    totalOutstanding += s.outstanding;
    if (s.overdueDays > 0) {
      overdueLoanOutstanding += s.outstanding;
      buckets[agingBucket(s.overdueDays)] += s.outstanding;
      if (s.overdueDays >= 30) parBuckets["30"] += s.outstanding;
      if (s.overdueDays >= 60) parBuckets["60"] += s.outstanding;
      if (s.overdueDays >= 90) parBuckets["90"] += s.outstanding;
    }
  }
  const par = totalOutstanding > 0 ? (overdueLoanOutstanding / totalOutstanding) * 100 : 0;
  const parBy = (v: number) => (totalOutstanding > 0 ? (v / totalOutstanding) * 100 : 0);

  // ── Officer performance (collections in range) ──
  const cols = await prisma.collection.findMany({
    where: { date: { gte: since } },
    include: { staff: { select: { id: true, name: true } } },
  });
  const offMap = new Map<string, { id: string | null; name: string; collected: number; entries: number }>();
  for (const c of cols as any[]) {
    const key = c.staffId || "__none__";
    if (!offMap.has(key))
      offMap.set(key, { id: c.staffId || null, name: c.staff?.name || "আনঅ্যাসাইন্ড", collected: 0, entries: 0 });
    const o = offMap.get(key)!;
    o.collected += (c.loanAmount || 0) + (c.savingAmount || 0);
    o.entries += 1;
  }
  const targetRow = await prisma.setting.findUnique({ where: { key: "daily_target" } });
  const dailyTarget = Number(targetRow?.value) || 0;
  const officers = Array.from(offMap.values())
    .map((o) => ({
      ...o,
      target: dailyTarget * days,
      achievement: dailyTarget * days > 0 ? (o.collected / (dailyTarget * days)) * 100 : 0,
    }))
    .sort((a, b) => b.collected - a.collected);

  // ── Range summary ───────────────────────────
  const disbursed = await prisma.loan.aggregate({
    _sum: { principal: true },
    where: { createdAt: { gte: since } },
  });
  const collected = cols.reduce((s, c) => s + (c.loanAmount || 0) + (c.savingAmount || 0), 0);

  return ok({
    range,
    since: since.toISOString().slice(0, 10),
    days,
    dailyTarget,
    aging: { buckets, overdueLoanOutstanding, totalOutstanding },
    par: { par, par30: parBy(parBuckets["30"]), par60: parBy(parBuckets["60"]), par90: parBy(parBuckets["90"]) },
    officers,
    summary: { collected, disbursed: disbursed._sum.principal || 0 },
  });
});
