"use client";
import { t } from "@/lib/i18n";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [list, setList] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/notifications")
      .then((r) => r.json())
      .then((d) => setList(d.notifications || []))
      .catch(() => {});
  }, []);

  const displayList = list;

  return (
    <div className="space-y-4">
      {/* Header matching Screen 12 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="w-10 h-10 rounded-xl bg-white border border-[#e4eee9] flex items-center justify-center text-[#087f55]"
          >
            ←
          </Link>
          <div>
            <h1 className="text-xl font-black text-[#17352d]">{t("নোটিফিকেশন")}</h1>
            <p className="text-xs text-[#789089]">{t("সিস্টেম ও কালেকশন আপডেট")}</p>
          </div>
        </div>
      </div>

      {/* Notifications Feed matching Screen 12 */}
      <div className="bg-white rounded-3xl border border-[#e4eee9] p-5 shadow-sm space-y-2.5">
        {displayList.length === 0 ? (
          <div className="text-center py-6 text-xs text-[#789089]">
            {t("কোনো নোটিফিকেশন নেই")}
          </div>
        ) : displayList.map((n) => (
          <div
            key={n.id}
            className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#f6faf8] border border-[#e4eee9] hover:border-[#087f55] transition"
          >
            <div className="w-10 h-10 rounded-xl bg-[#eaf8f2] text-[#087f55] grid place-items-center text-lg shrink-0">
              {n.icon || "🔔"}
            </div>
            <div className="flex-1 min-w-0">
              <strong className="block text-xs font-extrabold text-[#17352d] leading-snug">
                {n.title || n.message}
              </strong>
              <small className="block text-[10px] text-[#789089] mt-1">
                {n.time || (n.createdAt ? new Date(n.createdAt).toLocaleTimeString("bn-BD") : t("আজ"))}
              </small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
