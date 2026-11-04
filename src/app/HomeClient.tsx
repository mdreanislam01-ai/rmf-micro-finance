"use client";

import { useState } from "react";
import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";

const MAP_URL = "https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA";
const FACEBOOK_URL = "https://www.facebook.com/share/1DVYSmgi59/";
const WHATSAPP_URL = "https://wa.me/8801890047742";
const CALL_URL = "tel:+8801890047742";

const MENU_LINKS = [
  { label: "কাস্টমার লগইন", href: "/customer/login", internal: true },
  { label: "আবেদন করুন", href: "/apply", internal: true },
  { label: "আমাদের অবস্থান", href: MAP_URL, internal: false },
  { label: "ফেসবুক পেজ", href: FACEBOOK_URL, internal: false },
  { label: "হোয়াটসঅ্যাপ", href: WHATSAPP_URL, internal: false },
  { label: "সরাসরি কল করুন 01890047742", href: CALL_URL, internal: false },
];

export default function HomeClient() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen bg-[#eaf7f1] py-4 px-3 [-webkit-tap-highlight-color:transparent]">
      <div className="max-w-md w-full mx-auto">
        {/* Header: logo + language + menu (menu opens inside this page) */}
        <header className="relative bg-white rounded-t-[28px] border border-[#dceae5] border-b-0 px-4 pt-4 pb-3 flex items-center justify-between gap-2">
          <img src="/rmf-logo.png" alt="RMF Micro Finance" className="h-11 w-auto" />
          <div className="flex items-center gap-2">
            <LanguageToggle compact />
            <button
              type="button"
              aria-label="মেনু"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="w-10 h-10 shrink-0 rounded-full bg-[#087f5b] text-white flex items-center justify-center focus:outline-none active:scale-95 transition"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
          {menuOpen && (
            <nav className="absolute right-4 top-[72px] z-20 w-64 bg-white rounded-2xl border border-[#dceae5] shadow-[0_12px_32px_rgba(15,74,59,.18)] p-2">
              {MENU_LINKS.map((item) =>
                item.internal ? (
                  <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] focus:outline-none active:bg-[#e9f8f1]">
                    {item.label}
                  </Link>
                ) : (
                  <a key={item.label} href={item.href} target={item.href.startsWith("tel:") ? undefined : "_blank"} rel="noreferrer" onClick={() => setMenuOpen(false)} className="block rounded-xl px-4 py-3 text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] focus:outline-none active:bg-[#e9f8f1]">
                    {item.label}
                  </a>
                )
              )}
            </nav>
          )}
        </header>

        {/* Hero */}
        <section className="bg-gradient-to-b from-[#f4fff9] to-[#e6f6ee] border-x border-[#dceae5] px-4 pt-2 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <h1 className="text-[22px] leading-snug font-black text-[#14532d]">
                ক্ষুদ্র ব্যবসায়ীদের জন্য
                <span className="block text-[#1d4ed8]">ক্ষুদ্র ঋণ এখন আরও সহজ!</span>
                <span className="block h-1 w-24 bg-[#f59e0b] rounded-full mt-1" aria-hidden="true" />
              </h1>
              <p className="mt-2 text-[13px] leading-relaxed font-medium text-[#334155]">
                আপনার ছোট ব্যবসা বড় করার স্বপ্ন পূরণে RMF দিচ্ছে সহজ শর্তে ক্ষুদ্র ব্যবসায়িক ঋণ।
              </p>
              <ul className="mt-3 space-y-1.5 text-[13px] font-bold text-[#173b34]">
                <li className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-[11px]">✓</span>সহজ আবেদন প্রক্রিয়া</li>
                <li className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-[11px]">✓</span>দ্রুত ঋণ অনুমোদন</li>
                <li className="flex items-center gap-2"><span className="w-5 h-5 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-[11px]">✓</span>সুবিধাজনক কিস্তির ব্যবস্থা</li>
              </ul>
            </div>
            <div className="w-[38%] shrink-0">
              <img src="/home-shops.png" alt="স্থানীয় ব্যবসা" className="w-full aspect-[3/4] object-cover rounded-t-full rounded-b-[28px] border-4 border-[#86efac]" />
              <div className="mt-2 bg-[#15803d] text-white text-center rounded-2xl px-2 py-2 text-[12px] font-black leading-snug">
                আপনার ব্যবসার সঙ্গী <span className="text-[#fde047]">RMF</span>
              </div>
            </div>
          </div>
        </section>

        {/* Main actions */}
        <section className="bg-[#e6f6ee] border-x border-[#dceae5] px-4 pb-4 flex gap-3">
          <Link href="/customer/login" className="flex-1 bg-[#15803d] hover:bg-[#166534] text-white rounded-full pl-3 pr-2 py-3 flex items-center gap-2 focus:outline-none active:scale-[0.98] transition shadow-md">
            <span className="w-9 h-9 shrink-0 rounded-full bg-white/20 flex items-center justify-center text-lg">👤</span>
            <span className="flex-1 min-w-0 text-left leading-tight">
              <span className="block font-black text-[15px]">কাস্টমার লগইন</span>
              <span className="block text-[11px] opacity-90">আপনার অ্যাকাউন্টে প্রবেশ করুন</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
          <Link href="/apply" className="flex-1 bg-[#2563eb] hover:bg-[#1d4ed8] text-white rounded-full pl-3 pr-2 py-3 flex items-center gap-2 focus:outline-none active:scale-[0.98] transition shadow-md">
            <span className="w-9 h-9 shrink-0 rounded-full bg-white/20 flex items-center justify-center text-lg">📝</span>
            <span className="flex-1 min-w-0 text-left leading-tight">
              <span className="block font-black text-[15px]">আবেদন করুন</span>
              <span className="block text-[11px] opacity-90">নতুন ঋণের জন্য আবেদন করুন</span>
            </span>
            <span aria-hidden="true">→</span>
          </Link>
        </section>

        {/* Contact buttons */}
        <section className="bg-[#e6f6ee] border-x border-[#dceae5] px-4 pb-4 grid grid-cols-4 gap-2">
          <a href={MAP_URL} target="_blank" rel="noreferrer" className="bg-white rounded-2xl border border-[#dceae5] py-3 px-1 flex flex-col items-center gap-1.5 focus:outline-none active:scale-[0.97] transition">
            <span className="text-[22px]">📍</span>
            <span className="text-[11px] font-black text-[#173b34] text-center leading-tight">আমাদের<br />অবস্থান</span>
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" className="bg-white rounded-2xl border border-[#dceae5] py-3 px-1 flex flex-col items-center gap-1.5 focus:outline-none active:scale-[0.97] transition">
            <span className="w-7 h-7 rounded-full bg-[#1877f2] text-white flex items-center justify-center font-black text-lg">f</span>
            <span className="text-[11px] font-black text-[#173b34] text-center leading-tight">ফেসবুক<br />পেজ</span>
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="bg-white rounded-2xl border border-[#dceae5] py-3 px-1 flex flex-col items-center gap-1.5 focus:outline-none active:scale-[0.97] transition">
            <span className="text-[22px]">💬</span>
            <span className="text-[11px] font-black text-[#173b34] text-center leading-tight">হোয়াটসঅ্যাপ</span>
          </a>
          <a href={CALL_URL} className="bg-white rounded-2xl border border-[#dceae5] py-3 px-1 flex flex-col items-center gap-1.5 focus:outline-none active:scale-[0.97] transition">
            <span className="text-[22px]">📞</span>
            <span className="text-[11px] font-black text-[#173b34] text-center leading-tight">সরাসরি কল করুন<br />01890047742</span>
          </a>
        </section>

        {/* About */}
        <section className="bg-[#e6f6ee] border-x border-[#dceae5] px-4 pb-4">
          <div className="flex justify-center">
            <h2 className="bg-[#15803d] text-white text-[15px] font-black px-5 py-1.5 rounded-full">আমাদের সম্পর্কে</h2>
          </div>
          <div className="mt-3 flex gap-3 items-start">
            <img src="/home-shops.png" alt="স্থানীয় দোকান" className="w-24 h-24 shrink-0 rounded-full object-cover border-4 border-[#86efac]" />
            <p className="text-[13px] leading-relaxed font-medium text-[#334155]">
              RMF (Riva Micro Finance) একটি বিশ্বস্ত ক্ষুদ্র ঋণদান প্রতিষ্ঠান। দেশের ছোট ব্যবসায়ী, দোকানদার, পেশাজীবী ও উদ্যোক্তাদের পাশে থেকে আমরা দিচ্ছি সহজ শর্তে ক্ষুদ্র ব্যবসায়িক ঋণ, যাতে আপনার ব্যবসা হয় আরও বড়, স্বপ্ন হয় আরও সফল।
            </p>
          </div>
          <div className="mt-3 bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl px-4 py-3 text-center">
            <span className="block text-[#16a34a] text-2xl leading-none font-black" aria-hidden="true">“</span>
            <p className="text-[#15803d] font-black text-[17px] leading-snug">ছোট উদ্যোগ,<br />বড় সম্ভাবনা</p>
          </div>
        </section>

        {/* Services */}
        <section className="bg-[#e6f6ee] border-x border-[#dceae5] px-4 pb-4">
          <div className="flex justify-center">
            <h2 className="bg-[#15803d] text-white text-[15px] font-black px-5 py-1.5 rounded-full">আমাদের সেবা সমূহ</h2>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl px-3 py-4 text-center">
              <span className="block text-[28px]">🏪</span>
              <strong className="block mt-1 text-[13px] font-black text-[#173b34]">ক্ষুদ্র ব্যবসায়িক ঋণ</strong>
            </div>
            <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl px-3 py-4 text-center">
              <span className="block text-[28px]">👥</span>
              <strong className="block mt-1 text-[13px] font-black text-[#173b34]">উদ্যোক্তা উন্নয়ন সহায়তা</strong>
            </div>
            <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl px-3 py-4 text-center">
              <span className="block text-[28px]">💵</span>
              <strong className="block mt-1 text-[13px] font-black text-[#173b34]">সহজ কিস্তি পরিশোধ ব্যবস্থা</strong>
            </div>
            <div className="bg-[#f0fdf4] border border-[#bbf7d0] rounded-2xl px-3 py-4 text-center">
              <span className="block text-[28px]">🎧</span>
              <strong className="block mt-1 text-[13px] font-black text-[#173b34]">আর্থিক পরামর্শ ও সহায়তা</strong>
            </div>
          </div>
        </section>

        {/* Address + Map */}
        <section className="bg-[#e6f6ee] border-x border-[#dceae5] px-4 pb-4 grid grid-cols-2 gap-2">
          <div className="bg-white border border-[#dceae5] rounded-2xl p-3">
            <p className="text-[13px] font-black text-[#14532d]">📍 আমাদের ঠিকানা:</p>
            <p className="mt-1 text-[13px] font-black text-[#1d4ed8] leading-snug">বশির ভিলা শাপলা সড়ক বাধ ঘাট, পটুয়াখালী</p>
            <p className="mt-2 text-[13px] font-bold text-[#173b34]">📞 যোগাযোগ:</p>
            <a href="tel:+8801890047742" className="block text-[13px] font-black text-[#15803d] focus:outline-none">01890047742</a>
            <a href="tel:+8809649997742" className="block text-[13px] font-black text-[#15803d] focus:outline-none">09649997742</a>
          </div>
          <div className="bg-[#dbeafe] border border-[#bfdbfe] rounded-2xl p-3 flex flex-col">
            <p className="text-[13px] font-bold text-[#173b34] leading-snug">📍 বশির ভিলা শাপলা সড়ক বাধ ঘাট, পটুয়াখালী</p>
            <a href={MAP_URL} target="_blank" rel="noreferrer" className="mt-auto pt-2 flex items-center justify-center gap-1.5 bg-white rounded-full py-2 text-[12px] font-black text-[#173b34] border border-[#bfdbfe] focus:outline-none active:scale-[0.97] transition">
              <span className="text-[#4285f4]">G</span> View on Google Maps
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-[#14532d] rounded-b-[28px] px-4 py-4 flex items-center justify-between gap-3">
          <p className="text-white text-[11px] font-bold leading-snug">© 2025 RMF | Riva Micro Finance. সর্বাধিক সেবায় জন্য পাশে আছি।</p>
          <div className="flex items-center gap-2 shrink-0">
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="ফেসবুক" className="w-8 h-8 rounded-full bg-[#1877f2] text-white flex items-center justify-center font-black focus:outline-none active:scale-95 transition">f</a>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="হোয়াটসঅ্যাপ" className="w-8 h-8 rounded-full bg-[#25d366] text-white flex items-center justify-center text-sm focus:outline-none active:scale-95 transition">💬</a>
            <span aria-label="ইউটিউব" title="ইউটিউব" className="w-8 h-8 rounded-full bg-[#ff0000] text-white flex items-center justify-center text-sm">▶</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
