import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createCustomerToken, CUSTOMER_COOKIE, verifyToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function login(formData: FormData) {
  "use server";
  const mobile = String(formData.get("mobile") || "").trim();
  const pin = String(formData.get("pin") || "");
  const next = String(formData.get("next") || "/customer");
  const fail = (m: string) => redirect(`/customer/login?error=${encodeURIComponent(m)}&next=${encodeURIComponent(next)}`);
  if (!mobile || !pin) return fail("মোবাইল নম্বর ও পিন দিন");
  const customer = await prisma.customer.findUnique({ where: { mobile } });
  if (!customer || !customer.isActive) return fail("ভুল মোবাইল নম্বর অথবা পিন");
  const valid = await verifyPassword(pin, customer.pinHash);
  if (!valid) return fail("ভুল মোবাইল নম্বর অথবা পিন");
  const token = await createCustomerToken({ cid: customer.id, name: customer.name, mobile: customer.mobile });
  cookies().set(CUSTOMER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  redirect(next || "/customer");
}

export default async function CustomerLogin({ searchParams }: { searchParams: any }) {
  const already = await verifyToken(cookies().get(CUSTOMER_COOKIE)?.value);
  if (already && already.scope === "customer") redirect("/customer");
  const error = searchParams?.error;
  const next = searchParams?.next || "";
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 p-6">
      <div className="w-full max-w-sm">
        <div className="text-center text-white mb-8">
          <img src="/logo.png" alt="RMF Micro Finance" className="mx-auto mb-4 h-20 w-20 rounded-2xl object-contain shadow-lg" />
          <h1 className="text-2xl font-extrabold">কাস্টমার পোর্টাল</h1>
          <p className="text-brand-100 text-sm">RMF Micro Finance</p>
        </div>

        <form action={login} className="bg-white rounded-3xl shadow-2xl p-7 space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{error}</div>
          )}
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="label">মোবাইল নম্বর</label>
            <input className="input" name="mobile" inputMode="numeric" required autoComplete="tel" placeholder="01712345678" />
          </div>
          <div>
            <label className="label">পিন নম্বর</label>
            <input className="input text-center text-2xl tracking-[0.5em] font-bold" name="pin" type="password" inputMode="numeric" maxLength={6} required placeholder="••••" />
          </div>
          <button className="btn-primary w-full" type="submit">লগইন করুন</button>
          <div className="flex justify-between text-sm">
            <Link href="/customer/about" className="text-slate-500 hover:text-brand-700">আমাদের সম্পর্কে</Link>
            <Link href="/" className="text-slate-500 hover:text-brand-700">← হোম</Link>
          </div>
          <p className="text-xs text-slate-400 text-center">মোবাইল নম্বর ও পিন পেতে অফিসে যোগাযোগ করুন</p>
        </form>
        <p className="text-center text-white/70 text-[11px] mt-3">ধীর নেটওয়ার্কেও কাজ করে (JavaScript ছাড়া)।</p>
      </div>
    </main>
  );
}
