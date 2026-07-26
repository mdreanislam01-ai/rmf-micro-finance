"use client";
import { useEffect, useState } from "react";

/** About page — content fully controlled from Admin → Settings */
export default function AboutPage() {
  const [about, setAbout] = useState<any>(null);

  useEffect(() => {
    fetch("/api/public/about").then((r) => r.json()).then((d) => setAbout(d.about));
  }, []);

  if (!about) return <div className="card text-slate-400">লোড হচ্ছে...</div>;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-gradient-to-r from-brand-800 to-brand-600 text-white p-6 text-center">
        <div className="text-4xl mb-2">🏦</div>
        <h1 className="text-2xl font-extrabold">{about.companyName}</h1>
        <p className="text-brand-100 text-sm mt-1">{about.title}</p>
      </div>

      <div className="card whitespace-pre-line leading-relaxed text-slate-700">{about.text}</div>

      <div className="card space-y-2 text-sm">
        <h2 className="font-bold text-slate-700">📞 যোগাযোগ</h2>
        {about.address && <p>📍 {about.address}</p>}
        {about.phone && <p>☎️ {about.phone}</p>}
        {about.email && <p>✉️ {about.email}</p>}
        {!about.address && !about.phone && !about.email && <p className="text-slate-400">তথ্য শীঘ্রই আসছে...</p>}
      </div>
    </div>
  );
}
