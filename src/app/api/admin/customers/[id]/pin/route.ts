export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, hashPassword, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

type Ctx = { params: { id: string } };

/** Set / reset a customer's PIN (admin only) */
export const POST = apiHandler(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { pin } = await req.json();
  if (!/^[0-9]{4,6}$/.test(String(pin || "")))
    throw new ApiError(400, "পিন ৪–৬ সংখ্যার হতে হবে");

  await prisma.customer.update({
    where: { id: ctx.params.id },
    data: { pinHash: await hashPassword(String(pin)) },
  });
  return ok({ success: true, message: "পিন সফলভাবে সেট করা হয়েছে" });
});
