"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { waNum, waLink, telLink, fmtBD } from "@/lib/contact";
import { contactPickerSupported, pickContactFromDevice } from "@/lib/pickContact";
import { scoreColor } from "@/lib/num";

function WaIcon({ className = "" }: { className?: string }) {
  return (<svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.057 5.335 5.392 0 11.958 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>);
}
function downloadCSV(filename: string, rows: any[], cols: Array<[string, (r: any) => string]>) {
  const NL = String.fromCharCode(10);
  const esc = (v: any) => { const s = String(v == null ? "" : v).replace(/"/g, '""'); return /[",]/.test(s) ? ('"' + s + '"') : s; };
  const head = cols.map((c) => esc(c[0])).join(",");
  const body = rows.map((r) => cols.map((c) => esc(c[1](r))).join(",")).join(NL);
  const blob = new Blob([String.fromCharCode(0xfeff) + head + NL + body], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}
export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", mobile: "", pin: "", address: "", nid: "", guardian: "", area: "", lat: "", lng: "", photoUrl: "" });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [canPick, setCanPick] = useState(false);
  const [pickMsg, setPickMsg] = useState("");

  useEffect(() => {
    contactPickerSupported().then(setCanPick).catch(() => setCanPick(false));
  }, []);

  // Global search lands here with ?q=...
  useEffect(() => {
    try {
      const v = new URLSearchParams(window.location.search).get("q");
      if (v) setQ(v);
    } catch {
      /* ignore */
    }
  }, []);

  function normalizeTel(t: string) {
    let d = (t || "").replace(/\D/g, "");
    if (d.length === 13 && d.startsWith("88")) d = d.slice(2);
    else if (d.length === 10) d = "0" + d;
    return d;
  }

  async function pickContact() {
    setPickMsg("");
    try {
      const c = await pickContactFromDevice();
      if (!c) { setPickMsg("কোনো কন্টাক্ট বাছাই হয়নি।"); return; }
      setForm((f) => ({ ...f, mobile: normalizeTel(c.phone), name: f.name || c.name }));
    } catch (e: any) {
      setPickMsg("কন্টাক্ট পড়া যায়নি: " + (e?.message || e));
    }
  }

  const load = () =>
    fetch("/api/admin/customers?q=" + encodeURIComponent(q))
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []));

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [q]);

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 480;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          setForm((f) => ({ ...f, photoUrl: c.toDataURL("image/jpeg", 0.8) }));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function grabLocation() {
    if (!navigator.geolocation) {
      setPickMsg("এই ডিভাইসে লোকেশন সাপোর্ট নেই।");
      return;
    }
    setPickMsg("📍 লোকেশন নিচ্ছি...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({ ...f, lat: String(pos.coords.latitude), lng: String(pos.coords.longitude) }));
        setPickMsg("✅ লোকেশন নেওয়া হয়েছে।");
      },
      () => setPickMsg("লোকেশন পাওয়া যায়নি — ম্যানুয়ালি দিন।"),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function addCustomer(e: React.FormEvent) {
    e.preventDefault();
    setErr(""); setMsg(""); setSaving(true);
    try {
      const res = await fetch("/api/admin/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMsg("✅ কাস্টমার সফলভাবে যোগ হয়েছে");
      setForm({ name: "", mobile: "", pin: "", address: "", nid: "", guardian: "", area: "", lat: "", lng: "", photoUrl: "" });
      setShowForm(false);
      load();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  const t = (n: number) => "৳ " + (n || 0).toLocaleString();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-800">👥 কাস্টমার</h1>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ ফর্ম বন্ধ" : "+ নতুন কাস্টমার"}
        </button>
      </div>

      {msg && <div className="card bg-emerald-50 border-emerald-200 text-emerald-700 text-sm">{msg}</div>}

      {showForm && (
        <form onSubmit={addCustomer} className="card space-y-4">
          <h2 className="font-bold">নতুন কাস্টমার যোগ করুন</h2>
          {err && <div className="rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{err}</div>}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="label">নাম *</label>
              <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">মোবাইল নম্বর * (01XXXXXXXXX)</label>
              <div className="flex gap-2">
                <input className="input" required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="01712345678" />
                {canPick && (
                  <button type="button" onClick={pickContact} className="btn-ghost shrink-0" title="কন্টাক্ট থেকে নিন">📇</button>
                )}
              </div>
              {pickMsg && <p className="text-xs text-slate-500 mt-1">{pickMsg}</p>}
            </div>
            <div>
              <label className="label">পিন নম্বর * (৪–৬ সংখ্যা)</label>
              <input className="input" required value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} placeholder="1234" />
            </div>
            <div>
              <label className="label">অভিভাবক (পিতা/স্বামী)</label>
              <input className="input" value={form.guardian} onChange={(e) => setForm({ ...form, guardian: e.target.value })} />
            </div>
            <div>
              <label className="label">এনআইডি নম্বর</label>
              <input className="input" value={form.nid} onChange={(e) => setForm({ ...form, nid: e.target.value })} />
            </div>
            <div>
              <label className="label">ঠিকানা</label>
              <input className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div>
              <label className="label">এলাকা / রাউট (কালেকশন রুটের জন্য)</label>
              <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="যেমন: ওয়ার্ড-৫ / গ্রাম-X" />
            </div>
            <div>
              <label className="label">ছবি (ঐচ্ছিক)</label>
              {form.photoUrl && <img src={form.photoUrl} alt="photo" className="mb-1 h-16 w-16 rounded-lg object-cover border" />}
              <input type="file" accept="image/*" capture="user" onChange={onPhoto} className="text-xs w-full" />
            </div>
            <div className="md:col-span-2 lg:col-span-1">
              <label className="label">লোকেশন (ম্যাপ/রুটের জন্য)</label>
              <div className="flex gap-2">
                <input className="input" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} placeholder="lat" />
                <input className="input" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} placeholder="lng" />
                <button type="button" onClick={grabLocation} className="btn-ghost shrink-0" title="বর্তমান লোকেশন নিন">📍</button>
              </div>
            </div>
          </div>
          <button className="btn-primary" disabled={saving}>{saving ? "সংরক্ষণ হচ্ছে..." : "💾 সংরক্ষণ করুন"}</button>
        </form>
      )}

      <div className="card">
        <input
          className="input mb-4"
          placeholder="🔍 নাম / মোবাইল / এনআইডি দিয়ে খুঁজুন..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="flex justify-end mb-3">
          <button type="button" className="btn-ghost" onClick={() => downloadCSV(`customers-${new Date().toISOString().slice(0,10)}.csv`, customers, [["নাম",(r)=>r.name],["মোবাইল",(r)=>r.mobile],["ঠিকানা",(r)=>r.address||""],["এনআইডি",(r)=>r.nid||""],["সক্রিয় লোন",(r)=>String(r.activeLoans)],["বকেয়া",(r)=>String(r.totalDue)],["সঞ্চয়",(r)=>String(r.savingBalance)],["স্ট্যাটাস",(r)=>r.isActive?"সক্রিয়":"নিষ্ক্রিয়"]])}>⬇️ CSV ডাউনলোড</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="th">নাম</th>
                <th className="th">মোবাইল</th>
                <th className="th">ঠিকানা</th>
                <th className="th">সক্রিয় লোন</th>
                <th className="th">বকেয়া</th>
                <th className="th">সঞ্চয় ব্যালেন্স</th>
                <th className="th">স্ট্যাটাস</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="td font-semibold">
                    <div className="flex items-center gap-2">
                      {c.photoUrl ? (
                        <img src={c.photoUrl} alt="" className="h-9 w-9 rounded-full object-cover border shrink-0" />
                      ) : (
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-100 text-brand-700 font-bold">{(c.name || "?").slice(0, 1)}</span>
                      )}
                      <div className="min-w-0">
                        <Link href={`/admin/customers/${c.id}`} className="hover:text-brand-700">{c.name}</Link>
                        {c.area && <div className="text-[11px] text-slate-400 font-normal truncate">📍 {c.area}</div>}
                        {c.credit && <span className={`badge ${scoreColor(c.credit.score)} mt-0.5`}>⭐ স্কোর {c.credit.score}</span>}
                      </div>
                    </div>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-1.5">
                      <a href={telLink(c.mobile)} className="font-semibold text-slate-800 hover:text-brand-700 whitespace-nowrap">{fmtBD(c.mobile)}</a>
                      <a href={telLink(c.mobile)} title="কল করুন" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-700 hover:bg-blue-200">📞</a>
                      <a href={waLink(c.mobile, "RMF Micro Finance থেকে যোগাযোগ করা হচ্ছে।")} target="_blank" rel="noreferrer" title="WhatsApp" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green-500 text-white hover:bg-green-600"><WaIcon className="h-4 w-4" /></a>
                    </div>
                  </td>
                  <td className="td max-w-[180px] truncate">{c.address || "—"}</td>
                  <td className="td">{c.activeLoans}</td>
                  <td className={`td font-semibold ${c.totalDue > 0 ? "text-red-600" : "text-slate-400"}`}>{t(c.totalDue)}</td>
                  <td className="td text-emerald-600 font-semibold">{t(c.savingBalance)}</td>
                  <td className="td">
                    <span className={`badge ${c.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                      {c.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                    </span>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan={7} className="td text-center py-8 text-slate-400">কোনো কাস্টমার পাওয়া যায়নি</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
