export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, hashPassword, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** List staff (marketing officers) */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const staff = await prisma.staff.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { customers: true } } },
  });
  return ok({
    staff: staff.map((s) => {
      const { passwordHash, ...safe } = s;
      return safe;
    }),
  });
});

/** Add a marketing officer with separate login access */
export const POST = apiHandler(async (req: Request) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "শুধুমাত্র এডমিন অফিসার যোগ করতে পারবে");

  const { name, email, password, phone } = await req.json();
  if (!name || !email || !password) throw new ApiError(400, "নাম, ইমেইল ও পাসওয়ার্ড দিন");
  if (String(password).length < 6) throw new ApiError(400, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");

  const exists = await prisma.staff.findUnique({ where: { email: String(email).toLowerCase().trim() } });
  if (exists) throw new ApiError(409, "এই ইমেইলে ইতিমধ্যে একাউন্ট আছে");

  const staff = await prisma.staff.create({
    data: {
      name,
      email: String(email).toLowerCase().trim(),
      passwordHash: await hashPassword(String(password)),
      phone: phone || null,
      role: "OFFICER",
    },
  });
  const { passwordHash, ...safe } = staff;
  return ok({ success: true, staff: safe });
});
