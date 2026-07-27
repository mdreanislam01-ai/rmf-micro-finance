export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { loanSchedule } from "@/lib/schedule";

/**
 * Generate in-app DUE reminders for customers with an installment due within
 * the next few days (or already overdue). De-duplicated to once per 24h per
 * customer. NO SMS — purely in-app notifications (the officer can also send
 * WhatsApp reminders from the "আজকের বকেয়া" page).
 */
export const POST = apiHandler(async () => {
  await requireAdmin();
  const now = new Date();
  const today0 = new Date(now);
  today0.setHours(0, 0, 0, 0);
  const lookAhead = new Date(today0);
  lookAhead.setDate(lookAhead.getDate() + 2);
  const since24h = new Date(now.getTime() - 24 * 3600 * 1000);

  const graceRow = await prisma.setting.findUnique({ where: { key: "grace_days" } });
  const grace = Number(graceRow?.value) || 0;

  const loans = await prisma.loan.findMany({
    where: { status: "ACTIVE" },
    include: { customer: { select: { id: true, name: true } }, payments: true },
  });

  let created = 0;
  for (const l of loans as any[]) {
    const s = loanSchedule(l, now);
    if (s.paid >= s.n || !s.nextDueDate) continue;
    if (s.nextDueDate > lookAhead) continue;
    const cid = l.customerId;

    const recent = await prisma.notification.findFirst({
      where: { customerId: cid, type: "DUE", createdAt: { gte: since24h } },
    });
    if (recent) continue;

    let title: string;
    let body: string;
    const amt = l.installmentAmount;
    if (s.overdueDays > 0) {
      title = "⚠️ বকেয়া কিস্তি";
      body = `${l.customer?.name || ""}, আপনার ৳${Math.round(amt)} কিস্তি ${s.overdueDays} দিন বকেয়া।${grace ? ` (গ্রেস ${grace} দিন)` : ""} অনুগ্রহ করে এখনই পরিশোধ করুন।`;
    } else if (s.dueToday) {
      title = " আজ কিস্তির তারিখ";
      body = `${l.customer?.name || ""}, আজ আপনার ৳${Math.round(amt)} কিস্তি পরিশোধের তারিখ।`;
    } else {
      title = "🔔 আসন্ন কিস্তি";
      body = `${l.customer?.name || ""}, আগামী ২ দিনের মধ্যে আপনার ৳${Math.round(amt)} কিস্তি আছে। প্রস্তুত থাকুন।`;
    }

    await prisma.notification.create({
      data: { customerId: cid, type: "DUE", title, body },
    });
    created++;
  }

  return ok({ success: true, created });
});
