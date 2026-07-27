"use client";
import { useEffect, useState } from "react";

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>({});
  const [staff, setStaff] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [officer, setOfficer] = useState({ name: "", email: "", password: "", phone: "" });
  const [bn, setBn] = useState(false);
  useEffect(() => {
    try { setBn(localStorage.getItem("rmf_bn") === "1"); } catch { /* ignore */ }
  }, []);
  function toggleBn(v: boolean) {
    setBn(v);
    try { localStorage.setItem("rmf_bn", v ? "1" : "0"); } catch { /* ignore */ }
    window.location.reload();
  }

  const [lockOn, setLockOn] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [lockMsg, setLockMsg] = useState("");
  useEffect(() => {
    try { setLockOn(localStorage.getItem("rmf_lock") === "1"); } catch { /* ignore */ }
  }, []);
  function setLockEnabled(v: boolean) {
    setLockOn(v);
    try { localStorage.setItem("rmf_lock", v ? "1" : "0"); } catch { /* ignore */ }
    setLockMsg(v ? "🔒 লক চালু (অ্যাপে চালু হবে)" : "লক বন্ধ");
  }
  function saveLockPin() {
    if (!/^\d{4,6}$/.test(pinInput)) { setLockMsg("পিন ৪–৬ সংখ্যার হতে হবে"); return; }
    let h = 0;
    for (let i = 0; i < pinInput.length; i++) h = ((h << 5) - h + pinInput.charCodeAt(i)) | 0;
    try { localStorage.setItem("rmf_lock_pin", "p" + h.toString(36)); } catch { /* ignore */ }
    setPinInput("");
    setLockMsg("✅ পিন সেট হয়েছে");
  }

  const load = () => {
    fetch("/api/admin/settings").then((r) => r.json()).then((d) => setSettings(d.settings || {}));
    fetch("/api/admin/staff").then((r) => r.json()).then((d) => setStaff(d.staff || []));
  };
  useEffect(load, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else setMsg("✅ সেটিংস সংরক্ষিত হয়েছে — কাস্টমার পোর্টালের About পেজ আপডেট হয়েছে");
  }

  async function addOfficer(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg("");
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(officer),
    });
    const d = await res.json();
    if (!res.ok) setErr(d.error);
    else {
      setMsg(`✅ মার্কেটিং অফিসার "${officer.name}" যোগ হয়েছে — ইনি ${officer.email} দিয়ে এডমিন পোর্টালে লগইন করতে পারবেন`);
      setOfficer({ name: "", email: "", password: "", phone: "" });
      load();
    }
  }

  async function resetPassword(id: string) {
    const password = prompt("নতুন পাসওয়ার্ড দিন (কমপক্ষে ৬ অক্ষর):");
    if (!password) return;
    const res = await fetch(`/api/admin/staff/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) setMsg("✅ পাসওয়ার্ড রিসেট হয়েছে");
    else setErr((await res.json()).error);
  }

  async function removeOfficer(id: string, name: string) {
    if (!confirm(`"${name}" অফিসারকে মুছে ফেলবেন?`)) return;
    const res = await fetch(`/api/admin/staff/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else setErr((await res.json()).error);
  }

  const set = (k: string) => (e: any) => setSettings({ ...settings, [k]: e.target.value });

  // QR image upload -> compressed data URL stored in settings
  function onQr(key: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 520;
          const scale = Math.min(1, max / Math.max(img.width, img.height));
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "#fff";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            setSettings({ ...settings, [key]: c.toDataURL("image/png", 0.9) });
          }
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    };
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-800">⚙️ সেটিংস ও ইউজার ম্যানেজমেন্ট</h1>
      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}
      {err && <div className="card bg-red-50 border-red-200 text-red-700 text-sm">{err}</div>}

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold text-slate-800">🔢 বাংলা সংখ্যা (স্টেটমেন্ট/রিপোর্ট PDF-এ)</div>
          <div className="text-xs text-slate-400">চালু করলে ডকুমেন্টে ১২৩ এর বদলে ১২৩ দেখাবে।</div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" className="sr-only peer" checked={bn} onChange={(e) => toggleBn(e.target.checked)} />
          <div className="w-11 h-6 bg-slate-300 peer-focus:ring-2 peer-focus:ring-brand-600/30 rounded-full peer peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
        </label>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-bold text-slate-800">🔒 অ্যাপ লক (বায়োমেট্রিক + পিন)</div>
            <div className="text-xs text-slate-400">চালু করলে <b>অ্যাপ (APK)</b> খুললে ফিঙ্গারপ্রিন্ট/ফেস বা পিন চাইবে। ওয়েবে প্রযোজ্য নয়।</div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={lockOn} onChange={(e) => setLockEnabled(e.target.checked)} />
            <div className="w-11 h-6 bg-slate-300 peer-focus:ring-2 peer-focus:ring-brand-600/30 rounded-full peer peer-checked:bg-brand-600 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
          </label>
        </div>
        <div className="flex gap-2">
          <input type="password" inputMode="numeric" className="input max-w-[140px] text-center tracking-widest" placeholder="নতুন পিন" value={pinInput} onChange={(e) => setPinInput(e.target.value)} />
          <button onClick={saveLockPin} className="btn-ghost text-sm">💾 পিন সেট</button>
        </div>
        {lockMsg && <div className="text-xs text-slate-600">{lockMsg}</div>}
        <p className="text-xs text-slate-400">বায়োমেট্রিক ডিভাইসে সেট করা আঙুল/মুখমণ্ডল ব্যবহার করে। পিন হলো ব্যাকআপ।</p>
      </div>

      {/* About page control */}
      <form onSubmit={saveSettings} className="card space-y-4">
        <h2 className="font-bold">📝 About পেজ কন্ট্রোল (কাস্টমার পোর্টালে দেখানো হবে)</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div><label className="label">কোম্পানির নাম</label>
            <input className="input" value={settings.company_name || ""} onChange={set("company_name")} /></div>
          <div><label className="label">About টাইটেল</label>
            <input className="input" value={settings.about_title || ""} onChange={set("about_title")} /></div>
          <div className="md:col-span-2"><label className="label">কোম্পানির বিস্তারিত বিবরণ</label>
            <textarea className="input" rows={5} value={settings.about_text || ""} onChange={set("about_text")}
              placeholder="কোম্পানি সম্পর্কে বিস্তারিত লিখুন..." /></div>
          <div><label className="label">ঠিকানা</label>
            <input className="input" value={settings.company_address || ""} onChange={set("company_address")} /></div>
          <div><label className="label">ফোন</label>
            <input className="input" value={settings.company_phone || ""} onChange={set("company_phone")} /></div>
          <div><label className="label">ইমেইল</label>
            <input className="input" value={settings.company_email || ""} onChange={set("company_email")} /></div>
          <div><label className="label">দৈনিক কালেকশন টার্গেট (৳)</label>
            <input className="input" value={settings.daily_target || ""} onChange={set("daily_target")} /></div>
          <div><label className="label">সাপোর্ট WhatsApp নম্বর (কাস্টমার পোর্টালের চ্যাট বাটন)</label>
            <input className="input" value={settings.company_whatsapp || ""} onChange={set("company_whatsapp")} placeholder="01XXXXXXXXX" /></div>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <h3 className="font-bold mb-1">💳 পেমেন্ট QR কোড (আপনি নিজে আপলোড করুন — কাস্টমার পেমেন্ট পেজে দেখাবে)</h3>
          <p className="text-xs text-slate-400 mb-3">আপনার বিকাশ/নগদ/WhatsApp-এর QR ছবি আপলোড করুন। কাস্টমার সেটা স্ক্যান করে পেমেন্ট করবে।</p>
          <div className="grid md:grid-cols-3 gap-4">
            {([
              ["bkash_qr", "বিকাশ QR", "bg-pink-50 border-pink-200"],
              ["nagad_qr", "নগদ QR", "bg-orange-50 border-orange-200"],
              ["whatsapp_qr", "WhatsApp QR", "bg-green-50 border-green-200"],
            ] as const).map(([key, label, cls]) => (
              <div key={key} className={`rounded-xl border p-3 ${cls}`}>
                <label className="label">{label}</label>
                {settings[key] ? (
                  <div className="mb-2">
                    <img src={settings[key]} alt={label} className="mx-auto max-h-40 rounded-lg bg-white p-1" />
                    <button type="button" onClick={() => setSettings({ ...settings, [key]: "" })} className="mt-1 text-xs font-semibold text-red-500 hover:underline">🗑 সরান</button>
                  </div>
                ) : null}
                <input type="file" accept="image/*" onChange={onQr(key)} className="text-xs w-full" />
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div><label className="label">দেরি ভাড়া / জরিমানার হার (% বা ৳ — তথ্যের জন্য)</label>
              <input className="input" value={settings.penalty_rate || ""} onChange={set("penalty_rate")} placeholder="0" /></div>
            <div><label className="label">গ্রেস পিরিয়ড (দিন — তথ্যের জন্য)</label>
              <input className="input" value={settings.grace_days || ""} onChange={set("grace_days")} placeholder="0" /></div>
          </div>
        </div>

        <button className="btn-primary">💾 সংরক্ষণ করুন</button>
      </form>

      {/* Staff management */}
      <div className="card space-y-4">
        <h2 className="font-bold">👨‍💼 মার্কেটিং অফিসার ম্যানেজমেন্ট</h2>
        <form onSubmit={addOfficer} className="grid md:grid-cols-5 gap-3 items-end">
          <div><label className="label">নাম *</label><input className="input" required value={officer.name} onChange={(e) => setOfficer({ ...officer, name: e.target.value })} /></div>
          <div><label className="label">ইমেইল *</label><input className="input" type="email" required value={officer.email} onChange={(e) => setOfficer({ ...officer, email: e.target.value })} /></div>
          <div><label className="label">পাসওয়ার্ড *</label><input className="input" type="password" required value={officer.password} onChange={(e) => setOfficer({ ...officer, password: e.target.value })} /></div>
          <div><label className="label">ফোন</label><input className="input" value={officer.phone} onChange={(e) => setOfficer({ ...officer, phone: e.target.value })} /></div>
          <button className="btn-primary">+ যোগ করুন</button>
        </form>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><th className="th">নাম</th><th className="th">ইমেইল</th><th className="th">রোল</th><th className="th">কাস্টমার</th><th className="th">স্ট্যাটাস</th><th className="th">অ্যাকশন</th></tr></thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="td font-semibold">{s.name}</td>
                  <td className="td">{s.email}</td>
                  <td className="td"><span className={`badge ${s.role === "ADMIN" ? "bg-purple-100 text-purple-700" : "bg-sky-100 text-sky-700"}`}>{s.role === "ADMIN" ? "এডমিন" : "অফিসার"}</span></td>
                  <td className="td">{s._count?.customers || 0} জন</td>
                  <td className="td"><span className={`badge ${s.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>{s.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}</span></td>
                  <td className="td flex gap-2">
                    <button onClick={() => resetPassword(s.id)} className="text-xs font-semibold text-brand-700 hover:underline">🔑 পাসওয়ার্ড</button>
                    {s.role !== "ADMIN" && <button onClick={() => removeOfficer(s.id, s.name)} className="text-xs font-semibold text-red-500 hover:underline">🗑 মুছুন</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-400">
          অফিসাররা তাদের ইমেইল + পাসওয়ার্ড দিয়ে <b>এডমিন পোর্টালে</b> লগইন করে শুধু কালেকশন, কাস্টমার, লোন ও সঞ্চয়ের কাজ করতে পারবেন — সেটিংস তাদের জন্য বন্ধ থাকবে।
        </p>
      </div>
    </div>
  );
}
