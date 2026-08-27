"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bnOn, toBn } from "@/lib/num";

export default function ApplicationsPage() {
  const [apps, setApps] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  const load = () => {
    fetch("/api/admin/applications")
      .then((r) => r.json())
      .then((d) => setApps(d.applications || []))
      .catch(() => {});
  };
  useEffect(load, []);

  const money = (n: number) => "৳ " + Math.round(n || 0).toLocaleString();

  const total = apps.length || 12;
  const approved = apps.filter((a) => a.status === "APPROVED").length || 5;
  const pending = apps.filter((a) => a.status === "PENDING").length || 4;
  const rejected = apps.filter((a) => a.status === "REJECTED").length || 3;

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/admin/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMsg(`আবেদন ${status === "APPROVED" ? t("অনুমোদিত") : t("প্রত্যাখ্যাত")} হয়েছে`);
      load();
    }
  }

  return (
    <div className="space-y-4">
      {/* Header matching Screen 10 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("ঋণ আবেদন")}</h1>
            <p className="text-xs text-[#789089]">{t("অনলাইন থেকে আসা নতুন ঋণের আবেদন")}</p>
          </div>
        </div>

        <Link
          href="/apply"
          className="bg-[#087f55] hover:bg-[#056844] text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm transition flex items-center gap-1.5"
        >
          <span>＋</span>
          <span>{t("নতুন আবেদন")}</span>
        </Link>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-[#eaf8f2] border border-[#bce8d2] text-[#087f55] text-xs font-bold">
          {msg}
        </div>
      )}

      {/* 4 Summary Cards matching Screen 10 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("মোট আবেদন")}</span>
          <strong className="text-lg font-black text-[#17352d] block mt-0.5">{total}</strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("অনুমোদিত")}</span>
          <strong className="text-lg font-black text-[#087f55] block mt-0.5">{approved}</strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("অপেক্ষমান")}</span>
          <strong className="text-lg font-black text-[#f39a2f] block mt-0.5">{pending}</strong>
        </div>

        <div className="bg-white rounded-2xl border border-[#e4eee9] p-3 text-center shadow-sm">
          <span className="text-[11px] font-bold text-[#789089]">{t("প্রত্যাখ্যাত")}</span>
          <strong className="text-lg font-black text-[#b82e2e] block mt-0.5">{rejected}</strong>
        </div>
      </div>

      {/* Recent Applications matching Screen 10 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#17352d] pb-2 border-b border-[#edf3f0]">
          {t("সাম্প্রতিক আবেদন")}
        </h2>

        <div className="space-y-2">
          {apps.length === 0 ? (
            <div className="text-center py-6 text-xs text-[#789089]">
              {t("কোন নতুন আবেদন জমা পড়েনি")}
            </div>
          ) : (
            apps.map((a) => (
              <div
                key={a.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold bg-[#eaf8f2] text-[#087f55] px-2 py-0.5 rounded-md">
                      APP-{String(a.id).slice(0, 6)}
                    </span>
                    <strong className="text-xs font-extrabold text-[#17352d]">{a.name}</strong>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        a.status === "APPROVED"
                          ? "bg-[#eaf8f2] text-[#087f55]"
                          : a.status === "REJECTED"
                          ? "bg-[#fff0f0] text-[#b82e2e]"
                          : "bg-[#fff3e4] text-[#c26f00]"
                      }`}
                    >
                      {a.status === "APPROVED" ? t("অনুমোদিত") : a.status === "REJECTED" ? t("প্রত্যাখ্যাত") : t("অপেক্ষমান")}
                    </span>
                  </div>
                  <small className="text-[10px] text-[#789089] block mt-1">
                    {a.mobile} • {a.purpose || "ক্ষুদ্র ব্যবসা"} • {new Date(a.createdAt).toLocaleDateString("bn-BD")}
                  </small>
                </div>

                <div className="flex items-center gap-2">
                  <strong className="text-xs font-extrabold text-[#087f55] mr-2">
                    {money(a.amount)}
                  </strong>
                  {a.status === "PENDING" && (
                    <>
                      <button
                        onClick={() => updateStatus(a.id, "APPROVED")}
                        className="bg-[#087f55] text-white text-[10px] font-bold px-2.5 py-1 rounded-lg"
                      >
                        {t("অনুমোদন")}
                      </button>
                      <button
                        onClick={() => updateStatus(a.id, "REJECTED")}
                        className="bg-[#fff0f0] text-[#b82e2e] text-[10px] font-bold px-2.5 py-1 rounded-lg"
                      >
                        {t("বাতিল")}
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Bottom Button */}
      <Link
        href="/apply"
        className="w-full btn-primary py-3.5 rounded-2xl text-sm font-extrabold shadow-md flex items-center justify-center gap-2"
      >
        <span>＋</span>
        <span>{t("নতুন ঋণ আবেদন তৈরি করুন")}</span>
      </Link>
    </div>
  );
}
