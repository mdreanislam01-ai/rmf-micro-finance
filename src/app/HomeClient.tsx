"use client";

import { useState } from "react";
import Link from "next/link";
import { RMF_LOGIN_REFERENCE_IMAGE } from "@/lib/rmfLoginReference";

const MAP_URL = "https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA";
const FACEBOOK_URL = "https://www.facebook.com/share/1DVYSmgi59/";
const WHATSAPP_URL = "https://wa.me/8801890047742";
const CALL_URL = "tel:+8801890047742";

/* Invisible tap zones over the reference picture's own buttons.
   No outline, no ring, no tap highlight — tapping shows nothing extra,
   it just follows the link. */
const HOT = "absolute focus:outline-none [-webkit-tap-highlight-color:transparent]";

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
      <div className="max-w-md w-full mx-auto relative rounded-[28px] overflow-hidden border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)]">
        {/* The reference picture itself — icons, images, sizes exactly as given */}
        <img src={RMF_LOGIN_REFERENCE_IMAGE} alt="RMF Micro Finance" className="w-full block" />

        {/* Menu button in the picture (top-right) — opens a menu inside this page */}
        <button
          type="button"
          aria-label="মেনু"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
          className={`${HOT} rounded-full`}
          style={{ left: "87.5%", top: "1.0%", width: "9.5%", height: "5.2%" }}
        />
        {menuOpen && (
          <nav className="absolute right-[2%] top-[7%] z-20 w-64 max-w-[70%] bg-white rounded-2xl border border-[#dceae5] shadow-[0_12px_32px_rgba(15,74,59,.18)] p-2">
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

        {/* Main pills */}
        <Link href="/customer/login" aria-label="কাস্টমার লগইন" title="কাস্টমার লগইন" className={`${HOT} rounded-full`} style={{ left: "6.8%", top: "33.7%", width: "43.7%", height: "7.2%" }} />
        <Link href="/apply" aria-label="আবেদন করুন" title="আবেদন করুন" className={`${HOT} rounded-full`} style={{ left: "51.1%", top: "33.7%", width: "44.3%", height: "7.2%" }} />

        {/* Contact tiles */}
        <a href={MAP_URL} target="_blank" rel="noreferrer" aria-label="আমাদের অবস্থান" title="আমাদের অবস্থান" className={`${HOT} rounded-2xl`} style={{ left: "1.8%", top: "41.7%", width: "24.3%", height: "10.8%" }} />
        <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="ফেসবুক পেজ" title="ফেসবুক পেজ" className={`${HOT} rounded-2xl`} style={{ left: "26.2%", top: "41.7%", width: "23.7%", height: "10.8%" }} />
        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="হোয়াটসঅ্যাপ" title="হোয়াটসঅ্যাপ" className={`${HOT} rounded-2xl`} style={{ left: "50.0%", top: "41.7%", width: "23.6%", height: "10.8%" }} />
        <a href={CALL_URL} aria-label="সরাসরি কল করুন 01890047742" title="সরাসরি কল করুন 01890047742" className={`${HOT} rounded-2xl`} style={{ left: "73.7%", top: "41.7%", width: "24.8%", height: "10.8%" }} />

        {/* View on Google Maps */}
        <a href={MAP_URL} target="_blank" rel="noreferrer" aria-label="View on Google Maps" title="View on Google Maps" className={`${HOT} rounded-full`} style={{ left: "57.6%", top: "89.2%", width: "32.2%", height: "4.3%" }} />

        {/* Footer social icons */}
        <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="ফেসবুক" title="ফেসবুক" className={`${HOT} rounded-full`} style={{ left: "73.5%", top: "95.8%", width: "5%", height: "3.8%" }} />
        <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" aria-label="হোয়াটসঅ্যাপ" title="হোয়াটসঅ্যাপ" className={`${HOT} rounded-full`} style={{ left: "79.5%", top: "95.8%", width: "5%", height: "3.8%" }} />
      </div>
    </main>
  );
}
