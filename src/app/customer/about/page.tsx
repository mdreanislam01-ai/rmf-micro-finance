"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

/** About page — content fully controlled from Admin → Settings */
export default function AboutPage() {
  const [about, setAbout] = useState<any>(null);

  useEffect(() => {
    fetch("/api/public/about")
      .then((r) => r.json())
      .then((d) => setAbout(d.about));
  }, []);

  if (!about) return <div className="card text-slate-400 p-8 text-center">{t("লোড হচ্ছে...")}</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pb-1">
        <Link
          href="/customer"
          className="w-10 h-10 rounded-xl bg-white border border-[#dceae5] flex items-center justify-center text-[#087f5b]"
        >
          ←
        </Link>
        <h1 className="text-xl font-black text-[#103c32]">{t("আমাদের সম্পর্কে")}</h1>
      </div>

      <div className="rounded-[22px] bg-gradient-to-r from-[#087f5b] to-[#0b9b68] text-white p-6 text-center shadow-md">
        <div className="w-16 h-16 rounded-2xl bg-white/20 grid place-items-center text-3xl mx-auto mb-3">
          🏦
        </div>
        <h2 className="text-2xl font-black">{about.companyName || "RMF Micro Finance"}</h2>
        <p className="text-emerald-100 text-xs font-bold mt-1">
          {about.title || "সহজ ঋণ | নিরাপদ সঞ্চয় | উন্নত ভবিষ্যৎ"}
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-[#dceae5] p-5 whitespace-pre-line leading-relaxed text-[#173b34] text-xs sm:text-sm shadow-sm">
        {about.text ||
          "RMF Micro Finance ক্ষুদ্র উদ্যোক্তা, ক্ষুদ্র ব্যবসায়ী ও সাধারণ মানুষের আর্থ-সামাজিক উন্নয়নে সহজ শর্তে ঋণ ও সঞ্চয় সুবিধা প্রদান করে।"}
      </div>

      <div className="bg-white rounded-2xl border border-[#dceae5] p-5 space-y-3 text-xs shadow-sm">
        <h3 className="font-extrabold text-sm text-[#103c32]">{t("📞 যোগাযোগ ও ঠিকানা")}</h3>
        {about.address && (
          <p className="flex items-start gap-2 text-[#47625b]">
            <span>📍</span> <span>{about.address}</span>
          </p>
        )}
        {about.phone && (
          <p className="flex items-center gap-2 text-[#47625b]">
            <span>☎️</span> <span>{about.phone}</span>
          </p>
        )}
        {about.email && (
          <p className="flex items-center gap-2 text-[#47625b]">
            <span>✉️</span> <span>{about.email}</span>
          </p>
        )}
        {!about.address && !about.phone && !about.email && (
          <p className="text-[#70827d]">{t("হটলাইন: 09649997742 • ওয়েবসাইট: rmfbd.online")}</p>
        )}
      </div>
    </div>
  );
}
