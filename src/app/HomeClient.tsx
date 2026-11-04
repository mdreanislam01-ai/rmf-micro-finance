"use client";

import { useState } from "react";
import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";

const MAP_URL = "https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA";
const FACEBOOK_URL = "https://www.facebook.com/share/1DVYSmgi59/";
const WHATSAPP_URL = "https://wa.me/8801890047742";
const CALL_URL = "tel:+8801890047742";

const TAP = "focus:outline-none [-webkit-tap-highlight-color:transparent] active:scale-[0.98] transition";

function ShopIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6" />
    </svg>
  );
}

function UsersIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.8-3.5 3.2-5 6.5-5s5.7 1.5 6.5 5" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M15.5 13.8c2.8.3 4.7 1.8 5.5 4.2" />
    </svg>
  );
}

function MoneyIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function HeadsetIcon({ className = "w-7 h-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 13a9 9 0 0118 0" />
      <path d="M3 13v4a2 2 0 004 0v-3M17 14v3a2 2 0 004 0v-4" />
    </svg>
  );
}

function PinIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-7-5.5-7-11a7 7 0 0114 0c0 5.5-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function PhoneIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M6.6 10.8c1.4 2.8 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" />
    </svg>
  );
}

function ChatIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 11.5a8.5 8.5 0 01-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.2-5.1A8.5 8.5 0 1121 11.5z" />
    </svg>
  );
}

function UserIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6H4z" />
    </svg>
  );
}

function ApplyIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="5" width="14" height="16" rx="2" />
      <path d="M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      <path d="M9 13l2 2 4-4" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <span className="w-5 h-5 shrink-0 rounded-full bg-[#16a34a] text-white flex items-center justify-center text-[11px] font-black">✓</span>
  );
}

const MENU_LINKS = [
  { label: "হোম", href: "/", internal: true },
  { label: "কাস্টমার লগইন", href: "/customer/login", internal: true },
  { label: "আবেদন করুন", href: "/apply", internal: true },
  { label: "আমাদের অবস্থান", href: MAP_URL, internal: false },
  { label: "ফেসবুক পেজ", href: FACEBOOK_URL, internal: false },
  { label: "হোয়াটসঅ্যাপ", href: WHATSAPP_URL, internal: false },
  { label: "সরাসরি কল করুন", href: CALL_URL, internal: false },
];

export default function HomeClient() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-slate-800 [-webkit-tap-highlight-color:transparent]">
      {/* Header */}
      <header className="relative bg-white shadow-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <Link href="/" className={`${TAP} shrink-0`} aria-label="RMF হোম">
            <img src="/rmf-logo.png" alt="RMF Micro Finance" className="h-10 w-auto" />
          </Link>
          <nav className="hidden lg:flex items-center gap-6 text-sm font-bold text-[#173b34]">
            <Link href="/customer/login" className={`${TAP} hover:text-[#087f5b]`}>কাস্টমার লগইন</Link>
            <Link href="/apply" className={`${TAP} hover:text-[#087f5b]`}>আবেদন করুন</Link>
            <a href={MAP_URL} target="_blank" rel="noreferrer" className={`${TAP} hover:text-[#087f5b]`}>আমাদের অবস্থান</a>
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" className={`${TAP} hover:text-[#087f5b]`}>ফেসবুক</a>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className={`${TAP} hover:text-[#087f5b]`}>হোয়াটসঅ্যাপ</a>
            <a href={CALL_URL} className={`${TAP} hover:text-[#087f5b]`}>কল করুন</a>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageToggle compact />
            <button
              type="button"
              aria-label="মেনু"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className={`lg:hidden w-10 h-10 rounded-full bg-[#087f5b] text-white flex items-center justify-center ${TAP}`}
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="lg:hidden absolute right-4 top-full mt-2 w-72 max-w-[85vw] bg-white rounded-2xl border border-[#dceae5] shadow-[0_12px_32px_rgba(15,74,59,.18)] p-2 z-40">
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

      <main className="max-w-6xl mx-auto px-4 pb-12">
        {/* Hero */}
        <section className="py-8 md:py-14 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-block bg-[#dcfce7] text-[#15803d] text-xs font-black px-3 py-1.5 rounded-full">RMF • Riva Micro Finance</span>
            <h1 className="mt-4 text-3xl md:text-5xl font-black leading-tight text-[#14532d]">
              ক্ষুদ্র ব্যবসায়ীদের জন্য
              <span className="block text-[#1d4ed8]">ক্ষুদ্র ঋণ এখন আরও সহজ!</span>
            </h1>
            <p className="mt-4 text-[15px] md:text-base leading-relaxed text-slate-600 font-medium">
              আপনার ছোট ব্যবসা বড় করার স্বপ্ন পূরণে RMF দিচ্ছে সহজ শর্তে ক্ষুদ্র ব্যবসায়িক ঋণ।
            </p>
            <ul className="mt-5 space-y-2.5 text-[15px] font-bold text-[#173b34]">
              <li className="flex items-center gap-2.5"><CheckIcon />সহজ আবেদন প্রক্রিয়া</li>
              <li className="flex items-center gap-2.5"><CheckIcon />দ্রুত ঋণ অনুমোদন</li>
              <li className="flex items-center gap-2.5"><CheckIcon />সুবিধাজনক কিস্তির ব্যবস্থা</li>
            </ul>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link href="/customer/login" className={`flex-1 sm:flex-none sm:min-w-[220px] min-h-[52px] bg-gradient-to-r from-[#22c55e] to-[#15803d] hover:from-[#16a34a] hover:to-[#166534] text-white rounded-full px-5 flex items-center justify-center gap-2.5 font-black text-base shadow-md shadow-green-900/20 ${TAP}`}>
                <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center"><UserIcon className="w-5 h-5" /></span> কাস্টমার লগইন <span aria-hidden="true">→</span>
              </Link>
              <Link href="/apply" className={`flex-1 sm:flex-none sm:min-w-[220px] min-h-[52px] bg-gradient-to-r from-[#3b82f6] to-[#1e40af] hover:from-[#2563eb] hover:to-[#1e3a8a] text-white rounded-full px-5 flex items-center justify-center gap-2.5 font-black text-base shadow-md shadow-blue-900/20 ${TAP}`}>
                <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center"><ApplyIcon className="w-5 h-5" /></span> আবেদন করুন <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="relative">
            <img src="/home-shops.png" alt="স্থানীয় ব্যবসা" className="w-full aspect-[4/3] object-cover rounded-[28px] border-4 border-[#bbf7d0] shadow-lg" />
            <div className="absolute -bottom-4 left-4 bg-[#15803d] text-white rounded-2xl px-4 py-2.5 font-black text-sm shadow-lg">
              আপনার ব্যবসার সঙ্গী <span className="text-[#fde047]">RMF</span>
            </div>
          </div>
        </section>

        {/* Contact tiles */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <a href={MAP_URL} target="_blank" rel="noreferrer" className={`bg-white rounded-2xl border border-[#dceae5] p-4 flex flex-col items-center gap-2 text-center shadow-sm ${TAP}`}>
            <span className="w-11 h-11 rounded-full bg-[#ede9fe] text-[#7c3aed] flex items-center justify-center"><PinIcon /></span>
            <strong className="text-sm font-black text-[#173b34]">আমাদের অবস্থান</strong>
            <span className="text-xs font-medium text-slate-500">বাধ ঘাট, পটুয়াখালী</span>
          </a>
          <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" className={`bg-white rounded-2xl border border-[#dceae5] p-4 flex flex-col items-center gap-2 text-center shadow-sm ${TAP}`}>
            <span className="w-11 h-11 rounded-full bg-[#1877f2] text-white flex items-center justify-center font-black text-xl">f</span>
            <strong className="text-sm font-black text-[#173b34]">ফেসবুক পেজ</strong>
            <span className="text-xs font-medium text-slate-500">RMF Micro Finance</span>
          </a>
          <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className={`bg-white rounded-2xl border border-[#dceae5] p-4 flex flex-col items-center gap-2 text-center shadow-sm ${TAP}`}>
            <span className="w-11 h-11 rounded-full bg-[#dcfce7] text-[#16a34a] flex items-center justify-center"><ChatIcon /></span>
            <strong className="text-sm font-black text-[#173b34]">হোয়াটসঅ্যাপ</strong>
            <span className="text-xs font-medium text-slate-500">মেসেজ করুন</span>
          </a>
          <a href={CALL_URL} className={`bg-white rounded-2xl border border-[#dceae5] p-4 flex flex-col items-center gap-2 text-center shadow-sm ${TAP}`}>
            <span className="w-11 h-11 rounded-full bg-[#dcfce7] text-[#15803d] flex items-center justify-center"><PhoneIcon /></span>
            <strong className="text-sm font-black text-[#173b34]">সরাসরি কল করুন</strong>
            <span className="text-xs font-black text-[#15803d]">01890047742</span>
          </a>
        </section>

        {/* About */}
        <section className="mt-10 bg-white rounded-[28px] border border-[#dceae5] p-5 md:p-8 grid md:grid-cols-2 gap-6 items-center shadow-sm">
          <img src="/home-shops.png" alt="স্থানীয় দোকান" className="w-full aspect-[4/3] object-cover rounded-3xl" />
          <div>
            <h2 className="text-2xl font-black text-[#14532d]">আমাদের সম্পর্কে</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600 font-medium">
              RMF (Riva Micro Finance) একটি বিশ্বস্ত ক্ষুদ্র ঋণদান প্রতিষ্ঠান। দেশের ছোট ব্যবসায়ী, দোকানদার, পেশাজীবী ও উদ্যোক্তাদের পাশে থেকে আমরা দিচ্ছি সহজ শর্তে ক্ষুদ্র ব্যবসায়িক ঋণ, যাতে আপনার ব্যবসা হয় আরও বড়, স্বপ্ন হয় আরও সফল।
            </p>
            <blockquote className="mt-5 border-l-4 border-[#16a34a] bg-[#f0fdf4] rounded-r-2xl px-4 py-3">
              <p className="text-lg font-black text-[#15803d] leading-snug">“ছোট উদ্যোগ, বড় সম্ভাবনা”</p>
            </blockquote>
          </div>
        </section>

        {/* Services */}
        <section className="mt-12">
          <h2 className="text-2xl font-black text-[#14532d] text-center">আমাদের সেবা সমূহ</h2>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white rounded-3xl border border-[#dceae5] p-5 text-center shadow-sm">
              <span className="mx-auto w-14 h-14 rounded-2xl bg-[#ffedd5] text-[#ea580c] flex items-center justify-center"><ShopIcon /></span>
              <strong className="block mt-3 text-[15px] font-black text-[#173b34]">ক্ষুদ্র ব্যবসায়িক ঋণ</strong>
              <p className="mt-1 text-[13px] text-slate-500 font-medium">ছোট ব্যবসার জন্য সহজ শর্তে ঋণ</p>
            </div>
            <div className="bg-white rounded-3xl border border-[#dceae5] p-5 text-center shadow-sm">
              <span className="mx-auto w-14 h-14 rounded-2xl bg-[#dcfce7] text-[#15803d] flex items-center justify-center"><UsersIcon /></span>
              <strong className="block mt-3 text-[15px] font-black text-[#173b34]">উদ্যোক্তা উন্নয়ন সহায়তা</strong>
              <p className="mt-1 text-[13px] text-slate-500 font-medium">উদ্যোক্তাদের পাশে থেকে এগিয়ে নেওয়া</p>
            </div>
            <div className="bg-white rounded-3xl border border-[#dceae5] p-5 text-center shadow-sm">
              <span className="mx-auto w-14 h-14 rounded-2xl bg-[#dbeafe] text-[#2563eb] flex items-center justify-center"><MoneyIcon /></span>
              <strong className="block mt-3 text-[15px] font-black text-[#173b34]">সহজ কিস্তি পরিশোধ ব্যবস্থা</strong>
              <p className="mt-1 text-[13px] text-slate-500 font-medium">দৈনিক, সাপ্তাহিক ও মাসিক কিস্তি</p>
            </div>
            <div className="bg-white rounded-3xl border border-[#dceae5] p-5 text-center shadow-sm">
              <span className="mx-auto w-14 h-14 rounded-2xl bg-[#ede9fe] text-[#7c3aed] flex items-center justify-center"><HeadsetIcon /></span>
              <strong className="block mt-3 text-[15px] font-black text-[#173b34]">আর্থিক পরামর্শ ও সহায়তা</strong>
              <p className="mt-1 text-[13px] text-slate-500 font-medium">ব্যবসার হিসাব ও পরিকল্পনায় পরামর্শ</p>
            </div>
          </div>
        </section>

        {/* Address + Map */}
        <section className="mt-10 grid md:grid-cols-2 gap-3">
          <div className="bg-white rounded-3xl border border-[#dceae5] p-5 md:p-6 shadow-sm">
            <h3 className="text-lg font-black text-[#14532d] flex items-center gap-2"><span className="text-[#7c3aed]"><PinIcon /></span> আমাদের ঠিকানা</h3>
            <p className="mt-2 text-[15px] font-black text-[#1d4ed8] leading-snug">বশির ভিলা শাপলা সড়ক বাধ ঘাট, পটুয়াখালী</p>
            <p className="mt-4 text-sm font-bold text-[#173b34]">যোগাযোগ:</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a href="tel:+8801890047742" className={`min-h-[44px] px-4 rounded-full bg-[#e9f8f1] text-[#087f5b] font-black text-sm flex items-center gap-2 ${TAP}`}>📞 01890047742</a>
              <a href="tel:+8809649997742" className={`min-h-[44px] px-4 rounded-full bg-[#e9f8f1] text-[#087f5b] font-black text-sm flex items-center gap-2 ${TAP}`}>📞 09649997742</a>
            </div>
          </div>
          <div className="bg-white rounded-3xl border border-[#dceae5] overflow-hidden shadow-sm flex flex-col">
            <div className="relative">
              <svg viewBox="0 0 400 210" className="w-full h-auto block" role="img" aria-label="ম্যাপ প্রিভিউ">
                <rect width="400" height="210" fill="#eef4ec" />
                <rect x="0" y="0" width="150" height="95" fill="#d1fae5" />
                <rect x="240" y="130" width="160" height="80" fill="#dbeafe" />
                <path d="M0 118 H400" stroke="#ffffff" strokeWidth="12" />
                <path d="M0 118 H400" stroke="#cbd5e1" strokeWidth="2" strokeDasharray="14 10" />
                <path d="M175 0 V210" stroke="#ffffff" strokeWidth="9" />
                <path d="M60 210 C 130 160, 210 175, 290 120 S 380 60, 400 45" stroke="#93c5fd" strokeWidth="7" fill="none" />
                <rect x="215" y="25" width="75" height="50" fill="#ffffff" stroke="#e2e8f0" />
                <rect x="300" y="150" width="80" height="45" fill="#ffffff" stroke="#e2e8f0" />
              </svg>
              <span className="absolute left-3 top-3 bg-white/95 rounded-full shadow px-3 py-1.5 text-xs font-black text-[#173b34] flex items-center gap-1.5">
                <span className="text-[#dc2626]"><PinIcon className="w-4 h-4" /></span> বশির ভিলা, পটুয়াখালী
              </span>
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="relative flex items-center justify-center">
                  <span className="absolute w-14 h-14 rounded-full bg-red-500/20 animate-ping" />
                  <span className="relative text-[#dc2626] drop-shadow"><PinIcon className="w-12 h-12" /></span>
                </span>
              </span>
            </div>
            <div className="p-4 md:p-5 flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-[#173b34] leading-snug">বশির ভিলা শাপলা সড়ক<br />বাধ ঘাট, পটুয়াখালী</p>
              <a href={MAP_URL} target="_blank" rel="noreferrer" className={`shrink-0 min-h-[46px] px-4 rounded-full bg-[#15803d] hover:bg-[#166534] text-white text-sm font-black flex items-center gap-2 shadow-md ${TAP}`}>
                <span className="text-white"><PinIcon className="w-4 h-4" /></span> View on Google Maps
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#14532d] text-white">
        <div className="max-w-6xl mx-auto px-4 py-8 grid md:grid-cols-3 gap-6">
          <div>
            <img src="/rmf-logo.png" alt="RMF Micro Finance" className="h-10 w-auto bg-white rounded-xl px-2 py-1" />
            <p className="mt-3 text-sm font-bold text-white/80 leading-relaxed">RMF — Riva Micro Finance।<br />ছোট উদ্যোগ, বড় সম্ভাবনা।</p>
          </div>
          <div>
            <h4 className="font-black">দ্রুত লিংক</h4>
            <ul className="mt-3 space-y-2 text-sm font-bold text-white/80">
              <li><Link href="/customer/login" className={TAP}>কাস্টমার লগইন</Link></li>
              <li><Link href="/apply" className={TAP}>আবেদন করুন</Link></li>
              <li><a href={MAP_URL} target="_blank" rel="noreferrer" className={TAP}>আমাদের অবস্থান</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black">যোগাযোগ</h4>
            <p className="mt-3 text-sm font-bold text-white/80 leading-relaxed">বশির ভিলা শাপলা সড়ক বাধ ঘাট, পটুয়াখালী</p>
            <p className="mt-2 text-sm font-black">
              <a href="tel:+8801890047742" className={TAP}>01890047742</a>
              <span className="mx-2 text-white/50">|</span>
              <a href="tel:+8809649997742" className={TAP}>09649997742</a>
            </p>
            <div className="mt-3 flex items-center gap-2">
              <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="ফেসবুক" className={`w-9 h-9 rounded-full bg-[#1877f2] text-white flex items-center justify-center font-black ${TAP}`}>f</a>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="হোয়াটসঅ্যাপ" className={`w-9 h-9 rounded-full bg-[#25d366] text-white flex items-center justify-center ${TAP}`}><ChatIcon className="w-5 h-5" /></a>
              <span aria-label="ইউটিউব" title="ইউটিউব" className="w-9 h-9 rounded-full bg-[#ff0000] text-white flex items-center justify-center text-xs">▶</span>
            </div>
          </div>
        </div>
        <div className="border-t border-white/15 py-4 text-center text-xs font-bold text-white/70">
          © 2025 RMF | Riva Micro Finance. সর্বাধিক সেবায় জন্য পাশে আছি।
        </div>
      </footer>
    </div>
  );
}
