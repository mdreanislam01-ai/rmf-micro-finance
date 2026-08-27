"use client";
import { t } from "@/lib/i18n";
export default function PageLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-700" />
      <div className="text-sm font-semibold text-slate-500">{t("লোড হচ্ছে…")}</div>
    </div>
  );
}
