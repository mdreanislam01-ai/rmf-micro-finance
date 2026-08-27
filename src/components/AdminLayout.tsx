"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import NavProgress from "./NavProgress";
import LanguageToggle from "./LanguageToggle";
import { t, formatAppDate, useLang } from "@/lib/i18n";

const NAV = [ // live drawer
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "⌂", adminOnly: false },
  { href: "/admin/customers", label: "কাস্টমার", icon: "👥", adminOnly: false },
  { href: "/admin/collection", label: "কালেকশন", icon: "🗓️", adminOnly: false },
  { href: "/admin/loans", label: "ঋণ", icon: "💰", adminOnly: false },
  { href: "/admin/today", label: "আজকের কিস্তি/বকেয়া", icon: "📍", adminOnly: false },
  { href: "/admin/savings", label: "সঞ্চয়", icon: "🏦", adminOnly: false },
  { href: "/admin/payments", label: "পেমেন্ট", icon: "💳", adminOnly: false },
  { href: "/admin/applications", label: "ঋণ আবেদন", icon: "✉️", adminOnly: false },
  { href: "/admin/tickets", label: "সাপোর্ট", icon: "💬", adminOnly: false },
  { href: "/admin/notifications", label: "নোটিফিকেশন", icon: "🔔", adminOnly: false },
  { href: "/admin/reports", label: "রিপোর্ট", icon: "📊", adminOnly: false },
  { href: "/admin/audit", label: "অডিট লগ", icon: "📜", adminOnly: true },
  { href: "/admin/guarantors", label: "গ্যারান্টর/দায়", icon: "🤝", adminOnly: false },
  { href: "/admin/backup", label: "ডেটা ব্যাকআপ", icon: "💾", adminOnly: true },
  { href: "/admin/settings", label: "সেটিংস", icon: "⚙️", adminOnly: true },
];

const MOBILE_BOTTOM_NAV = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "⌂" },
  { href: "/admin/customers", label: "গ্রাহক", icon: "👥" },
  { href: "/admin/collection", label: "কাজ", icon: "🧾" },
  { href: "/admin/reports", label: "রিপোর্ট", icon: "📊" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLang();
  const [session, setSession] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [gq, setGq] = useState("");
  const [banglaDate, setBanglaDate] = useState("");

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => setSession(d.session))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setBanglaDate(formatAppDate(new Date(), lang));
  }, [lang]);

  useEffect(() => {
    setPending(null);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const items = NAV.filter((n) => !n.adminOnly || session?.role === "ADMIN");

  if (pathname?.startsWith("/admin/login")) return <>{children}</>;

  const getPageTitle = () => {
    if (pathname === "/admin") return t("ড্যাশবোর্ড");
    if (pathname?.startsWith("/admin/customers")) return t("কাস্টমার");
    if (pathname?.startsWith("/admin/collection")) return t("দৈনিক কালেকশন");
    if (pathname?.startsWith("/admin/loans")) return t("লোন");
    if (pathname?.startsWith("/admin/today")) return t("আজকের কিস্তি/বকেয়া");
    if (pathname?.startsWith("/admin/savings")) return t("সঞ্চয়");
    if (pathname?.startsWith("/admin/payments")) return t("পেমেন্ট");
    if (pathname?.startsWith("/admin/applications")) return t("ঋণ আবেদন");
    if (pathname?.startsWith("/admin/tickets")) return t("সাপোর্ট");
    if (pathname?.startsWith("/admin/notifications")) return t("নোটিফিকেশন");
    if (pathname?.startsWith("/admin/reports")) return t("রিপোর্ট");
    if (pathname?.startsWith("/admin/audit")) return t("অডিট লগ");
    if (pathname?.startsWith("/admin/backup")) return t("ব্যাকআপ");
    if (pathname?.startsWith("/admin/settings")) return t("সেটিংস");
    return "RMF Micro Finance";
  };

  return (
    <div className="min-h-screen bg-[#f6faf8] text-[#17352d] flex flex-col md:flex-row pb-20 md:pb-0">
      <NavProgress />

      <div className="md:hidden sticky top-0 z-40 bg-white border-b border-[#e4eee9] px-4 py-3 flex items-center justify-between shadow-xs print:hidden">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setOpen(true)}
            className="w-10 h-10 rounded-xl text-[#087f55] hover:bg-[#eaf8f2] flex items-center justify-center text-2xl font-bold"
            aria-label="Menu"
          >
            ☰
          </button>
          <div className="min-w-0">
            <strong className="block text-base font-extrabold text-[#17352d] leading-tight truncate">
              {getPageTitle()}
            </strong>
            <span className="block text-[11px] text-[#789089]">{banglaDate}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageToggle compact />
          <Link
            href="/admin/notifications"
            className="w-9 h-9 rounded-xl border border-[#e4eee9] grid place-items-center text-base hover:bg-[#eaf8f2] text-[#5f7770]"
          >
            🔔
          </Link>
          <div className="w-8 h-8 rounded-full bg-[#087f55] text-white grid place-items-center font-bold text-xs">
            {session?.name ? session.name[0] : "A"}
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/35 backdrop-blur-xs z-50 md:hidden" onClick={() => setOpen(false)} />
      )}

      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 md:z-30 w-[84%] max-w-[340px] md:w-[270px] md:max-w-none shrink-0 bg-white border-r border-[#e4eee9] flex flex-col transition-transform duration-250 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        } h-screen overflow-y-auto`}
      >
        <div className="flex items-center gap-3 px-5 pt-5 pb-3.5 border-b border-[#edf0ef]">
          <div className="w-14 h-14 rounded-[18px] bg-[#07805f] text-white grid place-items-center font-black text-base shadow-[0_7px_15px_#0871582b]">
            RMF
          </div>
          <div className="min-w-0">
            <strong className="block text-[19px] font-extrabold text-[#17352d] leading-tight">RMF Micro Finance</strong>
            <span className="block text-xs text-[#9aaba6] mt-0.5">{t("সহজ সেবা • নিরাপদ সংস্থা")}</span>
          </div>
        </div>

        <div className="px-5 pt-2.5 pb-6 flex-1">
          <div className="h-[76px] rounded-[22px] bg-[#eefaf6] border border-[#d9eee7] flex items-center px-3.5 mb-3.5 shadow-[0_5px_14px_#0b70521a]">
            <div className="w-12 h-12 rounded-full bg-white text-[#087158] grid place-items-center font-bold text-xl shrink-0 mr-3">
              {session?.name ? session.name[0] : "A"}
            </div>
            <div className="flex-1 min-w-0">
              <strong className="block text-[15px] font-extrabold text-[#17352d] truncate">
                {session?.name || t("অ্যাডমিন ইউজার")}
              </strong>
              <small className="block text-[11px] text-[#81918d] truncate">
                {session?.role === "ADMIN" ? t("অ্যাডমিন") : t("ম্যানেজার")}
              </small>
            </div>
            <span className="text-[#07805f] text-[21px] ml-auto pl-2" aria-hidden>
              🛡️
            </span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (gq.trim()) {
                router.push(`/admin/customers?q=${encodeURIComponent(gq.trim())}`);
                setOpen(false);
              }
            }}
            className="mb-3.5"
          >
            <input
              value={gq}
              onChange={(e) => setGq(e.target.value)}
              placeholder={t("🔍 কাস্টমার খুঁজুন...")}
              className="w-full h-11 rounded-[17px] bg-[#fbfcfc] border border-[#dce5e2] text-[15px] font-medium px-3.5 outline-none focus:border-[#087f55] focus:bg-white text-[#17352d] placeholder:text-[#a8b4b1]"
            />
          </form>

          <nav className="flex flex-col gap-1">
            {items.map((item) => {
              const isCurrent =
                item.href === "/admin" ? pathname === "/admin" : (pathname?.startsWith(item.href) ?? false);
              const active = pending ? pending === item.href : isCurrent;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    setOpen(false);
                    if (!isCurrent) setPending(item.href);
                  }}
                  className={`min-h-[52px] rounded-2xl px-3 flex items-center text-[15px] transition ${
                    active
                      ? "bg-[#e6f6f0] text-[#07805f] font-bold border border-[#a6dfcf] shadow-[0_5px_15px_#08715818]"
                      : "text-[#526a64] font-medium hover:bg-[#f0f8f5]"
                  }`}
                >
                  <span className="w-[34px] text-center text-[21px] mr-2">{item.icon}</span>
                  <span className="flex-1 leading-snug">{t(item.label)}</span>
                  <span className="text-xl text-[#71827e]">›</span>
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="mt-4 w-full h-14 rounded-[18px] border-[1.5px] border-[#ffb8b8] bg-[#fff4f4] text-[#ef3d3d] font-bold text-base flex items-center justify-center gap-3"
          >
            <span className="text-[23px] leading-none">⇥</span>
            <span>{t("লগআউট")}</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 max-w-6xl mx-auto w-full">
        <header className="hidden md:flex h-[76px] bg-white border-b border-[#e4eee9] items-center justify-between px-8 sticky top-0 z-20">
          <div>
            <strong className="block text-xl font-black text-[#17352d]">{getPageTitle()}</strong>
            <span className="block text-[11px] text-[#789089]">{banglaDate}</span>
          </div>

          <div className="flex items-center gap-3">
            <LanguageToggle compact />
            <Link
              href="/admin/notifications"
              className="w-10 h-10 rounded-xl border border-[#e4eee9] grid place-items-center text-base hover:bg-[#eaf8f2] text-[#5f7770]"
              title={t("নোটিফিকেশন")}
            >
              🔔
            </Link>
            <div className="w-10 h-10 rounded-xl bg-[#087f55] text-white grid place-items-center font-bold text-sm shadow-sm">
              {session?.name ? session.name[0] : "A"}
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-7 max-w-6xl mx-auto">{children}</div>
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#e4eee9] grid grid-cols-5 z-40 h-[65px] shadow-[0_-7px_22px_rgba(18,75,56,.08)]">
        {MOBILE_BOTTOM_NAV.map((nav) => {
          const active = nav.href === "/admin" ? pathname === "/admin" : (pathname?.startsWith(nav.href) ?? false);
          return (
            <Link
              key={nav.href}
              href={nav.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
                active ? "text-[#087f55]" : "text-[#82928d]"
              }`}
            >
              <span className="text-lg">{nav.icon}</span>
              <span>{t(nav.label)}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[#82928d]"
        >
          <span className="text-lg">•••</span>
          <span>{t("আরও")}</span>
        </button>
      </nav>
    </div>
  );
}
