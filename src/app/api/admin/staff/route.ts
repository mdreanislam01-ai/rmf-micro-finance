export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { requireAdmin, hashPassword, ApiError } from "@/lib/auth";
import { apiHandler, ok } from "@/lib/utils";

/** List staff (marketing officers) */
export const GET = apiHandler(async () => {
  await requireAdmin();
  const staff = await prisma.staff.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: {
          customers: true,
          collections: true,
        },
      },
    },
  });
  return ok({
    staff: staff.map((s) => {
      const { passwordHash, ...safe } = s;
      return safe;
    }),
  });
});

/** Add a marketing officer manually by Admin */
export const POST = apiHandler(async (req: Request) => {
  const session = await requireAdmin();
  if (session.role !== "ADMIN") throw new ApiError(403, "শুধুমাত্র এডমিন অফিসার যোগ করতে পারবে");

  const { name, email, password, phone, permissions } = await req.json();
  if (!name || !email || !password) throw new ApiError(400, "নাম, ইমেইল ও পাসওয়ার্ড দিন");
  if (String(password).length < 6) throw new ApiError(400, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");

  const cleanEmail = String(email).toLowerCase().trim();
  const exists = await prisma.staff.findUnique({ where: { email: cleanEmail } });
  if (exists) throw new ApiError(409, "এই ইমেইলে ইতিমধ্যে একাউন্ট আছে");

  const staff = await prisma.staff.create({
    data: {
      name,
      email: cleanEmail,
      passwordHash: await hashPassword(String(password)),
      phone: phone || null,
      role: "OFFICER",
      isActive: true,
      isApproved: true, // Directly created by admin is approved
      permissions: permissions || "collection,customers,today,savings,loans,payments,guarantors,applications,tickets,notifications",
    },
  });
  const { passwordHash, ...safe } = staff;
  return ok({ success: true, staff: safe });
});
