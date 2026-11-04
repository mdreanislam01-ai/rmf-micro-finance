"use client";

import Link from "next/link";
import { RMF_LOGIN_REFERENCE_IMAGE } from "@/lib/rmfLoginReference";

const MAP_URL = "https://maps.app.goo.gl/pmRVxYeGyA1xGxFHA";
const FACEBOOK_URL = "https://www.facebook.com/share/1DVYSmgi59/";

export default function HomeClient() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#f4fff9] via-[#e9f8f1] to-[#f4faf7] py-6 px-4">
      {/* Reference design — the image itself, with working hotspots over its buttons */}
      <div className="max-w-md w-full mx-auto relative rounded-[28px] overflow-hidden border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)]">
        <img src={RMF_LOGIN_REFERENCE_IMAGE} alt="RMF Micro Finance" className="w-full block" />
        <Link href="/customer/login" aria-label="কাস্টমার লগইন" title="কাস্টমার লগইন" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-full" style={{ left: "6.8%", top: "33.7%", width: "43.7%", height: "7.2%" }} />
        <Link href="/apply" aria-label="আবেদন করুন" title="আবেদন করুন" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-full" style={{ left: "51.1%", top: "33.7%", width: "44.3%", height: "7.2%" }} />
        <a href={MAP_URL} target="_blank" rel="noreferrer" aria-label="আমাদের অবস্থান" title="আমাদের অবস্থান" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "1.8%", top: "41.7%", width: "24.3%", height: "10.8%" }} />
        <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" aria-label="ফেসবুক পেজ" title="ফেসবুক পেজ" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "26.2%", top: "41.7%", width: "23.7%", height: "10.8%" }} />
        <a href="https://wa.me/8801890047742" target="_blank" rel="noreferrer" aria-label="হোয়াটসঅ্যাপ" title="হোয়াটসঅ্যাপ" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "50.0%", top: "41.7%", width: "23.6%", height: "10.8%" }} />
        <a href="tel:+8801890047742" aria-label="সরাসরি কল করুন 01890047742" title="সরাসরি কল করুন 01890047742" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-2xl" style={{ left: "73.7%", top: "41.7%", width: "24.8%", height: "10.8%" }} />
        <a href={MAP_URL} target="_blank" rel="noreferrer" aria-label="View on Google Maps" title="View on Google Maps" className="absolute focus:outline-none focus:ring-2 focus:ring-white/80 rounded-full" style={{ left: "57.6%", top: "89.2%", width: "32.2%", height: "4.3%" }} />
      </div>

      {/* Contact strip — numbers, address, Facebook, Map */}
      <div className="max-w-md w-full mx-auto mt-4 bg-white rounded-[24px] border border-[#dceae5] shadow-[0_8px_24px_rgba(15,74,59,.09)] p-5">
        <h3 className="text-sm font-extrabold text-[#103c32] text-center mb-3">যোগাযোগ</h3>
        <div className="flex flex-col gap-2.5 text-sm">
          <a href="tel:+8801890047742" className="flex items-center gap-2.5 font-bold text-[#173b34] hover:text-[#087f5b]">
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#e9f8f1] flex items-center justify-center text-[#087f5b]">📞</span>
            01890047742
          </a>
          <a href="tel:+8809649997742" className="flex items-center gap-2.5 font-bold text-[#173b34] hover:text-[#087f5b]">
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#e9f8f1] flex items-center justify-center text-[#087f5b]">📞</span>
            09649997742
          </a>
          <div className="flex items-start gap-2.5 font-bold text-[#173b34]">
            <span className="w-8 h-8 shrink-0 rounded-full bg-[#e9f8f1] flex items-center justify-center text-[#087f5b]">📍</span>
            <span>বশির ভিলা শাপলা সড়ক বাধ ঘাট পটুয়াখালী</span>
          </div>
          <div className="flex gap-2 pt-1">
            <a href={FACEBOOK_URL} target="_blank" rel="noreferrer" className="flex-1 text-center rounded-xl bg-[#1877f2] text-white py-2.5 text-xs font-extrabold">Facebook পেজ</a>
            <a href={MAP_URL} target="_blank" rel="noreferrer" className="flex-1 text-center rounded-xl bg-[#087f5b] text-white py-2.5 text-xs font-extrabold">Google Maps</a>
          </div>
        </div>
      </div>
    </main>
  );
}
