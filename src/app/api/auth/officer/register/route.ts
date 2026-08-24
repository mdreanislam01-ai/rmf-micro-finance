export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { apiHandler, ok } from "@/lib/utils";
import { ApiError, hashPassword } from "@/lib/auth";

export const POST = apiHandler(async (req: Request) => {
  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = body.phone ? String(body.phone).trim() : null;
  const password = String(body.password || "");

  if (!name) throw new ApiError(400, "আপনার পূর্ণ নাম লিখুন");
  if (!email || !email.includes("@")) throw new ApiError(400, "সঠিক জিমেইল / ইমেইল দিন");
  if (password.length < 6) throw new ApiError(400, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে");

  const existing = await prisma.staff.findUnique({
    where: { email },
  });

  if (existing) {
    throw new ApiError(409, "এই ইমেইলে ইতিমধ্যে একটি এডমিন/অফিসার একাউন্ট রয়েছে।");
  }

  const staff = await prisma.staff.create({
    data: {
      name,
      email,
      phone,
      passwordHash: await hashPassword(password),
      role: "OFFICER",
      isActive: true,
      isApproved: false, // Requires Admin Approval on first registration
      permissions: "collection,customers,today,savings,loans,payments,guarantors,applications,tickets,notifications",
    },
  });

  // Create admin alert notification
  try {
    await prisma.notification.create({
      data: {
        title: "নতুন অফিসার রেজিস্ট্রেশন আবেদন",
        body: `অফিসার '${name}' (${email}, ${phone || "নম্বর নেই"}) রেজিস্ট্রেশন করেছেন এবং এডমিন অনুমোদনের অপেক্ষায় আছেন।`,
        type: "GENERAL",
      },
    });
  } catch (err) {
    console.error("Admin notification error:", err);
  }

  return ok({
    success: true,
    message: "অফিসার একাউন্ট সফলভাবে তৈরি হয়েছে! এডমিন অনুমোদন প্রদান করার পর আপনি লগইন করতে পারবেন।",
    officer: { id: staff.id, name: staff.name, email: staff.email },
  });
});
