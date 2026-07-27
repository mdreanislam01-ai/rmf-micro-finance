import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, ADMIN_COOKIE, CUSTOMER_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  // Resume logged-in users straight to their portal (so reopening the app
  // never feels like a logout). Only an unauthenticated visitor sees the landing.
  const c = cookies();
  const cust = await verifyToken(c.get(CUSTOMER_COOKIE)?.value);
  const admin = await verifyToken(c.get(ADMIN_COOKIE)?.value);
  if (cust && cust.scope === "customer") redirect("/customer");
  if (admin && admin.scope === "admin") redirect("/admin");

  return (
    <main className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center text-white">
        <img src="/logo.png" alt="RMF Micro Finance" className="mx-auto mb-6 h-24 w-24 rounded-3xl object-contain shadow-lg" />
        <h1 className="text-3xl font-extrabold tracking-tight">RMF Micro Finance</h1>
        <p className="mt-2 text-brand-100">লোন ও সঞ্চয় ব্যবস্থাপনা সিস্টেম</p>

        <div className="mt-10 grid gap-3">
          <Link
            href="/customer/login"
            className="rounded-2xl bg-white text-brand-900 font-bold py-4 hover:bg-brand-50 transition shadow-lg"
          >
            👤 কাস্টমার পোর্টাল
          </Link>
          <Link
            href="/apply"
            className="rounded-2xl bg-emerald-500/80 border border-white/20 text-white font-bold py-4 hover:bg-emerald-500 transition backdrop-blur"
          >
            📨 ঋণের জন্য আবেদন করুন
          </Link>
        </div>
        <div className="mt-5 flex items-center justify-center gap-5">
          <Link href="/customer/about" className="text-brand-100 text-xs underline underline-offset-2">
            আমাদের সম্পর্কে
          </Link>
          <Link href="/admin/login" className="text-[11px] font-semibold text-red-500 border border-white rounded-xl px-3 py-1.5 hover:bg-white/10 transition select-none">
            Admin RMF
          </Link>
        </div>

        <p className="mt-10 text-xs text-brand-200/70">
          © {new Date().getFullYear()} RMF Micro Finance
        </p>
      </div>
    </main>
  );
}
