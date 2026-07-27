export const dynamic = "force-dynamic";

import { requireAdmin } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";
import { generateDueReminders } from "@/lib/reminders";

/** Manual trigger (admin button) for in-app due reminders. */
export const POST = apiHandler(async () => {
  await requireAdmin();
  const created = await generateDueReminders();
  return ok({ success: true, created });
});
