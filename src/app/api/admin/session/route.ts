export const dynamic = "force-dynamic";

import { getAdminSession } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** Current admin session (for the sidebar / UI) */
export const GET = apiHandler(async () => {
  const session = await getAdminSession();
  return ok({ session });
});
