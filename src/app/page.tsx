import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyToken, ADMIN_COOKIE, CUSTOMER_COOKIE } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ROLES = [
  {
    id: "admin",
    href: "/admin/login?role=admin",
    title: "অ্যাডমিন লগইন",
    desc: "সম্পূর্ণ অ্যাক্সেস ও নিয়ন্ত্রণ",
    icon: (
      <svg className="w-6 h-6 text-[#087f5b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    bgColor: "bg-[#e9f8f1]",
  },
  {
    id: "field",
    href: "/admin/login?role=field",
    title: "কালেকশন অফিসার",
    desc: "কিস্তি সংগ্রহ ও ফিল্ড কাজ",
    icon: (
      <svg className="w-6 h-6 text-[#2d7ff9]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    ),
    bgColor: "bg-[#edf4ff]",
  },
  {
    id: "manager",
    href: "/admin/login?role=manager",
    title: "ম্যানেজার লগইন",
    desc: "রিপোর্ট ও মনিটরিং",
    icon: (
      <svg className="w-6 h-6 text-[#7b4ce2]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
    bgColor: "bg-[#f3edff]",
  },
  {
    id: "customer",
    href: "/customer/login",
    title: "কাস্টমার লগইন",
    desc: "নিজের তথ্য দেখুন",
    icon: (
      <svg className="w-6 h-6 text-[#087f5b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    bgColor: "bg-[#e9f8f1]",
  },
];

const HIGHLIGHTS = [
  {
    icon: (
      <svg className="w-6 h-6 text-[#087f5b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    title: "সহজ ব্যবহার",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-[#087f5b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: "নিরাপদ ডেটা",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-[#087f5b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "বাংলা ভাষা সাপোর্ট",
  },
  {
    icon: (
      <svg className="w-6 h-6 text-[#087f5b]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    title: "সব ডিভাইসে উপযোগী",
  },
];

export default async function Home() {
  const c = await cookies();
  const cust = await verifyToken(c.get(CUSTOMER_COOKIE)?.value);
  const admin = await verifyToken(c.get(ADMIN_COOKIE)?.value);
  if (cust && cust.scope === "customer") redirect("/customer");
  if (admin && admin.scope === "admin") redirect("/admin");

  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4fff9] via-[#e9f8f1] to-[#f4faf7] py-6 px-4 sm:py-10">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Main 2-Column Responsive Layout */}
        <div className="grid md:grid-cols-2 gap-6 items-stretch">
          
          {/* Left Column: Splash Presentation Card (Screen 1 Mockup) */}
          <div className="relative overflow-hidden bg-white rounded-[28px] border-2 border-[#087f5b] shadow-[0_8px_24px_rgba(15,74,59,.09)] flex flex-col justify-between p-6 sm:p-8 text-center min-h-[580px]">
            
            {/* Top Logo & Slogan */}
            <div className="space-y-4">
              <div className="mx-auto w-20 h-20 rounded-2xl bg-[#087f5b] flex flex-col items-center justify-center text-white shadow-[0_8px_20px_rgba(8,127,91,.25)] p-2">
                <svg className="w-9 h-9" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
                </svg>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#103c32] tracking-tight">RMF</h1>
                <div className="text-sm font-bold text-[#087f5b] tracking-wider uppercase">Micro Finance</div>
              </div>

              <div className="py-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#103c32] leading-snug">
                  ছোট সঞ্চয় <br />
                  <span className="text-[#087f5b]">বড় স্বপ্নের পথে</span>
                </h2>
              </div>
            </div>

            {/* Center Family/Beneficiary Illustration */}
            <div className="my-4 relative z-10">
              <div className="max-w-[260px] mx-auto rounded-2xl overflow-hidden shadow-md border border-[#dceae5]">
                <img
                  src="/hero-family.png"
                  alt="RMF Family"
                  className="w-full h-auto object-cover max-h-[190px]"
                />
              </div>
            </div>

            {/* Bottom Curved Wave with Mission */}
            <div className="relative mt-4 pt-8 pb-3 -mx-8 -mb-8 bg-gradient-to-t from-[#087f5b] to-[#0b9b68] text-white rounded-t-[40px] text-center shadow-inner">
              <p className="text-base sm:text-lg font-bold">
                আপনার আর্থিক উন্নয়নে <br />
                <span className="text-emerald-100">আমরা আছি পাশে</span>
              </p>
              <div className="text-[11px] text-emerald-200 mt-2">© RMF Micro Finance</div>
            </div>
          </div>

          {/* Right Column: Role Selector Card ("আপনি কে?" - Screen 4 Mockup) */}
          <div className="bg-white rounded-[28px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-6 sm:p-8 flex flex-col justify-between">
            
            <div>
              {/* Header */}
              <div className="text-center pb-4 border-b border-[#edf3f0]">
                <div className="inline-flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-[#087f5b] text-white grid place-items-center text-xs font-black">
                    RMF
                  </div>
                  <span className="font-extrabold text-[#103c32]">RMF Micro Finance</span>
                </div>
                <h2 className="text-2xl font-black text-[#103c32]">আপনি কে?</h2>
                <p className="text-xs sm:text-sm font-semibold text-[#70827d] mt-1">
                  আপনার জন্য সঠিক পোর্টাল নির্বাচন করুন
                </p>
              </div>

              {/* Role Buttons List */}
              <div className="grid gap-3 mt-5">
                {ROLES.map((r) => (
                  <Link
                    key={r.id}
                    href={r.href}
                    className="group border border-[#dceae5] hover:border-[#087f5b] rounded-2xl p-3.5 sm:p-4 flex items-center gap-3.5 bg-white hover:bg-[#f4faf7] transition duration-200 shadow-sm"
                  >
                    <div className={`w-12 h-12 rounded-xl ${r.bgColor} flex items-center justify-center shrink-0 group-hover:scale-105 transition`}>
                      {r.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <strong className="block text-sm sm:text-base font-bold text-[#173b34]">
                        {r.title}
                      </strong>
                      <small className="block text-xs text-[#70827d] mt-0.5">
                        {r.desc}
                      </small>
                    </div>
                    <span className="text-lg text-[#087f5b] font-bold group-hover:translate-x-1 transition">
                      ›
                    </span>
                  </Link>
                ))}
              </div>

              {/* Online Apply Button */}
              <div className="mt-4 pt-4 border-t border-[#edf3f0]">
                <Link
                  href="/apply"
                  className="w-full flex items-center justify-between rounded-xl bg-gradient-to-r from-[#087f5b] to-[#0b9b68] text-white p-3.5 shadow-md hover:shadow-lg transition font-bold text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">📨</span>
                    <span>নতুন ঋণের অনলাইন আবেদন</span>
                  </div>
                  <span>আবেদন করুন →</span>
                </Link>
              </div>
            </div>

            {/* Bottom Trust Badge */}
            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[#e9f8f1] py-2.5 px-4 text-xs font-bold text-[#087f5b]">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span>নিরাপদ, বিশ্বাসযোগ্য, আপনার পাশে</span>
            </div>

          </div>

        </div>

        {/* Feature Highlights Strip (Bottom of Mockup) */}
        <div className="bg-white rounded-[24px] border border-[#dceae5] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#edf3f0] text-center sm:text-left">
            <div>
              <h3 className="text-lg font-extrabold text-[#103c32]">RMF Micro Finance</h3>
              <p className="text-xs text-[#087f5b] font-bold">সহজ ঋণ | নিরাপদ সঞ্চয় | উন্নত ভবিষ্যৎ</p>
            </div>
            <div className="text-sm font-black text-[#087f5b] bg-[#e9f8f1] px-4 py-2 rounded-full">
              আপনার স্বপ্ন, আমাদের উদ্যোগ
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
            {HIGHLIGHTS.map((h, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-[#e9f8f1] grid place-items-center shrink-0">
                  {h.icon}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#173b34]">
                  {h.title}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-xs text-[#70827d] space-y-1">
          <p>© {new Date().getFullYear()} RMF Micro Finance • সর্বস্বত্ব সংরক্ষিত</p>
          <p>ওয়েবসাইট: rmfbd.online • হটলাইন: 09649997742</p>
        </footer>

      </div>
    </main>
  );
}
