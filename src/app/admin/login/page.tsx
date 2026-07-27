import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createAdminToken, ADMIN_COOKIE, verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function login(formData: FormData) {
  "use server";
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/admin");
  const fail = (m: string) => redirect(`/admin/login?error=${encodeURIComponent(m)}&next=${encodeURIComponent(next)}`);
  if (!email || !password) return fail("ইমেইল ও পাসওয়ার্ড দিন");
  const staff = await prisma.staff.findUnique({ where: { email } });
  if (!staff || !staff.isActive) return fail("ভুল ইমেইল অথবা পাসওয়ার্ড");
  const valid = await verifyPassword(password, staff.passwordHash);
  if (!valid) return fail("ভুল ইমেইল অথবা পাসওয়ার্ড");
  const token = await createAdminToken({
    uid: staff.id,
    name: staff.name,
    email: staff.email,
    role: staff.role as "ADMIN" | "OFFICER",
  });
  cookies().set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(next || "/admin");
}

export default async function AdminLogin({ searchParams }: { searchParams: any }) {
  const already = await verifyToken(cookies().get(ADMIN_COOKIE)?.value);
  if (already && already.scope === "admin") redirect("/admin");
  const error = searchParams?.error;
  const next = searchParams?.next || "";
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-6">
      <div className="w-full max-w-sm">
        <div className="text-center text-white mb-8">
          <img src="/logo.png" alt="RMF Micro Finance" className="mx-auto mb-4 h-20 w-20 rounded-2xl object-contain shadow-lg" />
          <h1 className="text-2xl font-extrabold">এডমিন পোর্টাল</h1>
          <p className="text-brand-100 text-sm">RMF Micro Finance</p>
        </div>

        <form action={login} className="bg-white rounded-3xl shadow-2xl p-7 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="label">জিমেইল</label>
            <input className="input" name="email" type="email" required autoComplete="username" placeholder="admin@example.com" />
          </div>
          <div>
            <label className="label">পাসওয়ার্ড</label>
            <input className="input" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" />
          </div>
          <button className="btn-primary w-full" type="submit">লগইন করুন</button>
          <Link href="/" className="block text-center text-sm text-slate-500 hover:text-brand-700">
            ← হোম পেজে ফিরে যান
          </Link>
        </form>
        <p className="text-center text-white/70 text-[11px] mt-3">ধীর নেটওয়ার্কেও কাজ করে (JavaScript ছাড়া)।</p>
      </div>
    </main>
  );
}
