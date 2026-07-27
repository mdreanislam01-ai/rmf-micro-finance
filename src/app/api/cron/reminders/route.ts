export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { generateDueReminders } from "@/lib/reminders";

/**
 * Daily server cron (Vercel Cron). Vercel sends `Authorization: Bearer <CRON_SECRET>`
 * automatically on each invocation. Generates in-app due reminders so they are
 * created even if the admin never opens the dashboard that day. NO SMS.
 */
async function run(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const created = await generateDueReminders();
    return NextResponse.json({ success: true, created });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "failed" }, { status: 500 });
  }
}

export const GET = run;
export const POST = run;
