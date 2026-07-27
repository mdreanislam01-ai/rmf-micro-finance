export const dynamic = "force-dynamic";

import { apiHandler, ok } from "@/lib/utils";
import { ADMIN_COOKIE, clearSessionCookie } from "@/lib/auth";

export const POST = apiHandler(async () => {
  clearSessionCookie(ADMIN_COOKIE);
  return ok();
});
