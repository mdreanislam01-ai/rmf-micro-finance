import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, ADMIN_COOKIE, CUSTOMER_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

const LOAN_FEATURES = [
  { icon: "⚡", title: "দ্রুত লোন অনুমোদন", text: "সহজ শর্তে ও স্বল্প সময়ে ক্ষুদ্রঋণ প্রাপ্তি" },
  { icon: "📈", title: "নমনীয় কিস্তি", text: "দৈনিক, সাপ্তাহিক ও মাসিক কিস্তি সুবিধা" },
  { icon: "🛡️", title: "নিরাপদ সঞ্চয়", text: "আপনার সঞ্চয়ে আকর্ষণীয় মুনাফা ও নিরাপত্তা" },
  { icon: "📱", title: "ডিজিটাল পোর্টাল", text: "অনলাইন পেমেন্ট ও ঘরে বসে হিসাব চেক" },
];

export default async function Home() {
  const c = await cookies();
  const cust = await verifyToken(c.get(CUSTOMER_COOKIE)?.value);
  const admin = await verifyToken(c.get(ADMIN_COOKIE)?.value);
  if (cust && cust.scope === "customer") redirect("/customer");
  if (admin && admin.scope === "admin") redirect("/admin");

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#071324] px-4 py-8 text-white sm:px-6 sm:py-12">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute -right-40 top-1/3 h-[28rem] w-[28rem] rounded-full bg-amber-500/15 blur-3xl" />
        <div className="absolute inset-0 opacity-[.06]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,1) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">
        <div className="w-full overflow-hidden rounded-[32px] border border-blue-500/40 bg-[#0a1f38]/95 shadow-[0_35px_90px_rgba(0,0,0,.8)] backdrop-blur-2xl">
          
          {/* User Provided Banner Image */}
          <div className="w-full overflow-hidden border-b border-blue-500/30 bg-[#050e1b]">
            <img src="/banner.jpg" alt="RMF Micro Finance Banner" className="w-full h-auto object-contain max-h-[360px] mx-auto block" />
          </div>

          <div className="grid lg:grid-cols-[1.1fr_.9fr]">
            
            {/* Left Column: Brand & Loan Info */}
            <section className="relative p-6 sm:p-10 lg:p-12">
              <div className="max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-500/20 px-3.5 py-1.5 text-xs font-black text-amber-300 shadow-sm">
                  <span className="text-amber-400">★</span> আপনার স্বপ্ন, আমাদের উদ্যোগ
                </div>
                <h1 className="text-3xl font-black leading-[1.2] tracking-tight sm:text-4xl text-white">
                  ছোট ব্যবসা ও দোকানের জন্য,
                  <span className="mt-1.5 block bg-gradient-to-r from-blue-400 via-teal-300 to-amber-300 bg-clip-text text-transparent">সহজ শর্তে ক্ষুদ্রঋণ ও সঞ্চয়</span>
                </h1>
                <p className="mt-5 max-w-lg text-sm font-medium leading-7 text-slate-300 sm:text-base">
                  RMF Micro Finance-এর মাধ্যমে আপনার মুদি দোকান, কাপড়ের দোকান বা যেকোনো ক্ষুদ্র ব্যবসায় সহজ কিস্তিতে লোন নিন এবং ব্যবসা প্রসারিত করুন।
                </p>
              </div>

              {/* Loan Information Highlights */}
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {LOAN_FEATURES.map((f) => (
                  <div key={f.title} className="rounded-2xl border border-blue-500/30 bg-[#0e2642]/90 p-4 backdrop-blur shadow-md">
                    <div className="mb-2 flex items-center gap-2.5">
                      <span className="grid h-8 w-8 place-items-center rounded-xl bg-amber-400/35 text-sm font-black text-amber-300">{f.icon}</span>
                      <div className="text-xs font-black text-white">{f.title}</div>
                    </div>
                    <div className="text-[11px] font-medium leading-4 text-slate-300">{f.text}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* Right Column: Portal Actions */}
            <section className="flex items-center border-t border-blue-900 bg-[#091a2e]/60 p-5 sm:p-8 lg:border-l lg:border-t-0 lg:p-10 backdrop-blur-md">
              <div className="w-full rounded-[28px] border border-blue-500/30 bg-[#0e2642] p-6 text-white shadow-[0_25px_60px_rgba(0,0,0,.6)] sm:p-8">
                <div className="mb-6">
                  <div className="text-[10px] font-black uppercase tracking-[.2em] text-blue-400">Quick Access</div>
                  <h2 className="mt-1 text-2xl font-black tracking-tight text-white">আপনার পোর্টাল বেছে নিন</h2>
                  <p className="mt-1 text-xs font-medium leading-5 text-slate-300">নিরাপদভাবে আপনার হিসাব দেখুন বা নতুন ঋণের আবেদন করুন।</p>
                </div>

                <div className="grid gap-3.5">
                  <Link href="/customer/login" className="group relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-4 text-white shadow-[0_12px_26px_rgba(37,99,235,.4)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(37,99,235,.5)]">
                    <div className="relative z-10 flex items-center gap-3">
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-900/90 border border-blue-400/40 text-2xl font-black text-amber-300 shadow-md">👥</span>
                      <span className="flex-1">
                        <span className="block text-base font-black text-white">কাস্টমার পোর্টাল</span>
                        <span className="block text-[11px] font-bold text-blue-100">হিসাব, কিস্তি, সঞ্চয় ও রসিদ চেক</span>
                      </span>
                      <span className="text-xl font-black text-white transition group-hover:translate-x-1">›</span>
                    </div>
                  </Link>

                  <Link href="/apply" className="group rounded-2xl border border-blue-500/40 bg-blue-950/60 p-4 text-white transition hover:-translate-y-0.5 hover:border-blue-400 hover:bg-blue-900/80">
                    <div className="flex items-center gap-3">
                      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-blue-500/25 text-xl font-black text-blue-300 shadow-sm">📨</span>
                      <span className="flex-1">
                        <span className="block text-base font-black text-white">ঋণের জন্য আবেদন করুন</span>
                        <span className="block text-[11px] font-bold text-blue-200">সহজ অনলাইন আবেদন ফরম</span>
                      </span>
                      <span className="text-xl font-black text-white transition group-hover:translate-x-1">›</span>
                    </div>
                  </Link>
                </div>

                <div className="my-5 flex items-center gap-3 text-[10px] font-black uppercase tracking-wider text-slate-500">
                  <span className="h-px flex-1 bg-slate-700" />Service Links<span className="h-px flex-1 bg-slate-700" />
                </div>

                <div className="flex items-center justify-between gap-3">
                  <Link href="/customer/about" className="text-xs font-bold text-slate-300 transition hover:text-blue-400">আমাদের সম্পর্কে</Link>
                  <Link href="/admin/login" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-700 via-rose-600 to-amber-600 px-4 py-2 text-xs font-black text-white shadow-md transition hover:scale-105 hover:shadow-lg">
                    <span>🔐</span> Admin RMF
                  </Link>
                </div>

                <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-[#071324] px-3 py-2 text-[10px] font-bold text-slate-400 border border-blue-900">
                  <span className="text-blue-400">◆</span> SSL সুরক্ষিত • শতভাগ নিরাপদ ও বিশ্বস্ত
                </div>
              </div>
            </section>
          </div>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-blue-900 bg-[#050e1b] px-6 py-4 text-[11px] font-medium text-slate-400 sm:px-10">
            <span>© {new Date().getFullYear()} RMF Micro Finance. All rights reserved.</span>
            <span>rmfbd.online • Helpline: 09649997742</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
