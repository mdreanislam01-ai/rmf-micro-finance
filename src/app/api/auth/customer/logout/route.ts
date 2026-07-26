export const dynamic = "force-dynamic";

import { apiHandler, ok } from "@/lib/utils";
import { CUSTOMER_COOKIE, clearSessionCookie } from "@/lib/auth";

export const POST = apiHandler(async () => {
  clearSessionCookie(CUSTOMER_COOKIE);
  return ok();
});
