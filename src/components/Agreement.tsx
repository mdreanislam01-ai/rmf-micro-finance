"use client";
import { t } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";

/**
 * Loan agreement / sanction letter: capture borrower signature (canvas) +
 * photo, then generate a professional PDF. Self-contained; talks to the
 * admin APIs (cookie-authed) to persist signature/photo.
 */
export default function Agreement({ loan, customer }: { loan: any; customer: any }) {
  const [company, setCompany] = useState<any>(null);
  const [sig, setSig] = useState<string>(loan?.signature || "");
  const [photo, setPhoto] = useState<string>(customer?.photoUrl || "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    fetch("/api/public/about").then((r) => r.json()).then((d) => setCompany(d.about)).catch(() => {});
  }, []);

  function pos(e: any) {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: (t.clientX - r.left) * (c.width / r.width), y: (t.clientY - r.top) * (c.height / r.height) };
  }
  function start(e: any) {
    e.preventDefault();
    drawing.current = true;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }
  function move(e: any) {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = pos(e);
    ctx.lineTo(p.x, p.y);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.stroke();
  }
  function end(e: any) {
    if (e && e.preventDefault) e.preventDefault();
    drawing.current = false;
    setSig(canvasRef.current!.toDataURL("image/png"));
  }
  function clearSig() {
    const c = canvasRef.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setSig("");
  }
  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        cv.getContext("2d")!.drawImage(img, 0, 0, w, h);
        setPhoto(cv.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await fetch(`/api/admin/loans/${loan.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signature: sig || null }),
      });
      if (photo !== (customer?.photoUrl || "")) {
        await fetch(`/api/admin/customers/${customer.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photoUrl: photo || null }),
        });
      }
      setMsg(t("✅ স্বাক্ষর/ছবি সংরক্ষিত হয়েছে"));
    } catch (e: any) {
      setMsg(t("সংরক্ষণ ব্যর্থ: ") + (e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  async function makePdf() {
    if (!sig) {
      setMsg(t("আগে স্বাক্ষর দিন।"));
      return;
    }
    setBusy(true);
    setMsg("");
    try {
      const { default: html2canvas } = await import("html2canvas");
      const { jsPDF } = await import("jspdf");
      const c = company || {};
      const wrap = document.createElement("div");
      Object.assign(wrap.style, {
        position: "fixed", left: "-10000px", top: "0", width: "620px", background: "#fff",
        padding: "26px", color: "#111", fontFamily: "Noto Sans Bengali, Hind Siliguri, system-ui, sans-serif",
      });
      const row = (k: string, v: any) => `<tr><td style="padding:4px 8px;color:#475569;width:40%">${k}</td><td style="padding:4px 8px;font-weight:600">${v ?? "—"}</td></tr>`;
      wrap.innerHTML =
        `<div style="text-align:center;border-bottom:3px solid #065f46;padding-bottom:10px;margin-bottom:14px">` +
        `<div style="font-size:22px;font-weight:800;color:#065f46">${c.companyName || "RMF Micro Finance"}</div>` +
        `<div style="font-size:12px;color:#475569">${c.address || ""} ${c.phone ? "• " + c.phone : ""}</div>` +
        `<div style="font-size:15px;font-weight:700;margin-top:8px">${t("ঋণ চুক্তিপত্র / স্যাঙ্কশন লেটার")}</div>` +
        `</div>` +
        `<div style="display:flex;gap:16px;margin-bottom:12px">` +
        (photo ? `<img src="${photo}" style="width:96px;height:96px;object-fit:cover;border-radius:8px;border:1px solid #cbd5e1" />` : `<div style="width:96px;height:96px;border:1px dashed #cbd5e1;border-radius:8px"></div>`) +
        `<table style="flex:1;font-size:12px;border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse">` +
        row(t("নাম"), customer?.name) + row(t("মোবাইল"), customer?.mobile) + row(t("এনআইডি"), customer?.nid) + row(t("অভিভাবক"), customer?.guardian) +
        `</table></div>` +
        `<table style="width:100%;font-size:12px;border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;margin-bottom:12px">` +
        row(t("মূল ঋণ"), "৳ " + Math.round(loan.principal).toLocaleString()) +
        row(t("সার্ভিস চার্জ"), loan.serviceChargePct + "%") +
        row(t("মোট পরিশোধযোগ্য"), "৳ " + Math.round(loan.totalReceivable).toLocaleString()) +
        row(t("কিস্তি"), "৳ " + Math.round(loan.installmentAmount).toLocaleString() + " × " + loan.installmentCount + " (" + (loan.frequency === "DAILY" ? t("দৈনিক") : loan.frequency === "MONTHLY" ? t("মাসিক") : t("সাপ্তাহিক")) + ")") +
        row(t("শুরুর তারিখ"), loan.startDate ? new Date(loan.startDate).toLocaleDateString() : "—") +
        row(t("উদ্দেশ্য"), loan.purpose) +
        `</table>` +
        `<p style="font-size:11px;color:#334155;line-height:1.7">${t("আমি উপরোক্ত শর্তে ঋণ গ্রহণে সম্মত। নির্ধারিত সময়ে কিস্তি পরিশোধ করব এবং ব্যর্থতায় প্রতিষ্ঠানের নিয়ম মেনে চলব।")}</p>` +
        `<div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:26px">` +
        `<div style="text-align:center"><img src="${sig}" style="height:60px" /><div style="border-top:1px solid #334155;margin-top:4px;padding-top:4px;font-size:11px;width:160px">${t("ঋণগ্রহীতার স্বাক্ষর")}</div></div>` +
        `<div style="text-align:center"><div style="border-top:1px solid #334155;margin-top:64px;padding-top:4px;font-size:11px;width:160px">${t("অনুমোদনকারী কর্তৃপক্ষ")}</div></div>` +
        `</div>` +
        `<div style="margin-top:14px;font-size:9px;color:#94a3b8;text-align:center">${t("এই চুক্তিপত্রটি সিস্টেম থেকে জেনারেট করা হয়েছে")} • ${new Date().toLocaleString()}</div>`;
      document.body.appendChild(wrap);
      const canvas = await html2canvas(wrap, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
      document.body.removeChild(wrap);
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const pw = pdf.internal.pageSize.getWidth();
      const iw = pw - 32;
      const ih = (canvas.height * iw) / canvas.width;
      pdf.addImage(img, "PNG", 16, 16, iw, ih);
      pdf.save(`agreement-${(customer?.name || "customer").replace(/[^\w\u0980-\u09FF]/g, "_")}-${String(loan.id).slice(-6)}.pdf`);
    } catch (e: any) {
      setMsg(t("PDF তৈরি হয়নি: ") + (e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-slate-800">✍️ {t("স্বাক্ষর ও চুক্তিপত্র")} — {t("লোন")} #{String(loan.id).slice(-6)}</h3>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="label">{t("স্বাক্ষর (আঙুল/স্টাইলাস দিয়ে আঁকুন)")}</label>
          <div className="rounded-xl border-2 border-dashed border-slate-300 bg-white">
            <canvas
              ref={canvasRef}
              width={360}
              height={140}
              className="w-full touch-none rounded-xl"
              onMouseDown={start}
              onMouseMove={move}
              onMouseUp={end}
              onMouseLeave={end}
              onTouchStart={start}
              onTouchMove={move}
              onTouchEnd={end}
            />
          </div>
          <button type="button" onClick={clearSig} className="mt-1 text-xs font-semibold text-slate-500 hover:underline">{t("🧹 মুছুন")}</button>
        </div>
        <div>
          <label className="label">{t("ছবি")}</label>
          {photo && <img src={photo} alt="" className="mb-1 h-24 w-24 rounded-lg object-cover border" />}
          <input type="file" accept="image/*" capture="user" onChange={onPhoto} className="text-xs w-full" />
        </div>
      </div>
      {msg && <div className="text-sm text-slate-600">{msg}</div>}
      <div className="flex flex-wrap gap-2">
        <button onClick={save} disabled={busy} className="btn-primary text-sm">{t("💾 স্বাক্ষর/ছবি সংরক্ষণ")}</button>
        <button onClick={makePdf} disabled={busy} className="btn-ghost text-sm">{t("📄 চুক্তিপত্র PDF")}</button>
      </div>
    </div>
  );
}
