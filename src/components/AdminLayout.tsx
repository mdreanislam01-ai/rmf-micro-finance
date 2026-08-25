"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import NavProgress from "./NavProgress";

const NAV = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "⌂", adminOnly: false },
  { href: "/admin/customers", label: "কাস্টমার", icon: "👥", adminOnly: false },
  { href: "/admin/collection", label: "কালেকশন", icon: "🧾", adminOnly: false },
  { href: "/admin/loans", label: "ঋণ", icon: "💰", adminOnly: false },
  { href: "/admin/today", label: "আজকের কিস্তি/বকেয়া", icon: "📍", adminOnly: false },
  { href: "/admin/savings", label: "সঞ্চয়", icon: "🏦", adminOnly: false },
  { href: "/admin/payments", label: "পেমেন্ট", icon: "💳", adminOnly: false },
  { href: "/admin/applications", label: "ঋণ আবেদন", icon: "📨", adminOnly: false },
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
  const [session, setSession] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [gq, setGq] = useState("");
  const [banglaDate, setBanglaDate] = useState("২৫ আগস্ট, ২০২৬");

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => setSession(d.session))
      .catch(() => {});

    try {
      const formatted = new Intl.DateTimeFormat("bn-BD", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());
      setBanglaDate(formatted);
    } catch {
      setBanglaDate("২৫ আগস্ট, ২০২৬");
    }
  }, []);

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
    if (pathname === "/admin") return "ড্যাশবোর্ড";
    if (pathname?.startsWith("/admin/customers")) return "কাস্টমার";
    if (pathname?.startsWith("/admin/collection")) return "দৈনিক কালেকশন";
    if (pathname?.startsWith("/admin/loans")) return "লোন";
    if (pathname?.startsWith("/admin/today")) return "আজকের কিস্তি/বকেয়া";
    if (pathname?.startsWith("/admin/savings")) return "সঞ্চয়";
    if (pathname?.startsWith("/admin/payments")) return "পেমেন্ট";
    if (pathname?.startsWith("/admin/applications")) return "ঋণ আবেদন";
    if (pathname?.startsWith("/admin/tickets")) return "সাপোর্ট";
    if (pathname?.startsWith("/admin/notifications")) return "নোটিফিকেশন";
    if (pathname?.startsWith("/admin/reports")) return "রিপোর্ট";
    if (pathname?.startsWith("/admin/audit")) return "অডিট লগ";
    if (pathname?.startsWith("/admin/backup")) return "ব্যাকআপ";
    if (pathname?.startsWith("/admin/settings")) return "সেটিংস";
    return "RMF Micro Finance";
  };

  return (
    <div className="min-h-screen bg-[#f6faf8] text-[#17352d] flex flex-col md:flex-row pb-20 md:pb-0">
      <NavProgress />

      {/* Top Header Bar for Mobile */}
      <div className="md:hidden sticky top-0 z-40 bg-white border-b border-[#e4eee9] px-4 py-3 flex items-center justify-between shadow-xs print:hidden">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(true)}
            className="w-10 h-10 rounded-xl text-[#087f55] hover:bg-[#eaf8f2] flex items-center justify-center text-2xl font-bold"
            aria-label="Menu"
          >
            ☰
          </button>
          <div>
            <strong className="block text-base font-extrabold text-[#17352d] leading-tight">
              {getPageTitle()}
            </strong>
            <span className="block text-[11px] text-[#789089]">
              {banglaDate}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/notifications"
            className="w-9 h-9 rounded-xl border border-[#e4eee9] grid place-items-center text-base hover:bg-[#eaf8f2] text-[#5f7770]"
          >
            🔔
          </Link>
          <div className="w-8 h-8 rounded-full bg-[#087f55] text-white grid place-items-center font-bold text-xs">
            {session?.name ? session.name[0] : "আ"}
          </div>
        </div>
      </div>

      {/* Sidebar Overlay on Mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/35 backdrop-blur-xs z-50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar Drawer matching style.css */}
      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 md:z-30 w-[270px] shrink-0 bg-white border-r border-[#e4eee9] flex flex-col justify-between transition-transform duration-250 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        } h-screen overflow-y-auto p-4`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 pb-4 mb-2 border-b border-[#edf3f0]">
            <div className="w-11 h-11 rounded-2xl bg-[#087f55] text-white grid place-items-center font-black text-sm shadow-md">
              RMF
            </div>
            <div>
              <strong className="block text-base font-black text-[#17352d] leading-tight">
                RMF Micro Finance
              </strong>
              <span className="block text-[11px] text-[#789089]">
                সহজ সেবা • নিরাপদ সংস্থা
              </span>
            </div>
          </div>

          {/* Profile Card */}
          <div className="flex items-center gap-2.5 bg-[#eaf8f2] border border-[#d9efe5] p-2.5 rounded-2xl mb-3">
            <div className="w-9 h-9 rounded-full bg-white text-[#087f55] grid place-items-center font-black text-sm shadow-xs shrink-0">
              {session?.name ? session.name[0] : "আ"}
            </div>
            <div className="flex-1 min-w-0">
              <strong className="block text-xs font-extrabold text-[#17352d] truncate">
                {session?.name || "অ্যাডমিন ইউজার"}
              </strong>
              <small className="block text-[10px] text-[#789089] truncate">
                {session?.role === "ADMIN" ? "অ্যাডমিন" : "ম্যানেজার"}
              </small>
            </div>
            <button
              onClick={logout}
              className="text-[#789089] hover:text-[#b82e2e] p-1 text-sm"
              title="লগআউট"
            >
              🚪
            </button>
          </div>

          {/* Quick Search */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (gq.trim()) {
                router.push(`/admin/customers?q=${encodeURIComponent(gq.trim())}`);
                setOpen(false);
              }
            }}
            className="mb-3"
          >
            <input
              value={gq}
              onChange={(e) => setGq(e.target.value)}
              placeholder="🔍 কাস্টমার খুঁজুন..."
              className="w-full rounded-xl bg-[#f6faf8] border border-[#e4eee9] text-xs font-semibold px-3 py-2 outline-none focus:border-[#087f55] focus:bg-white text-[#17352d]"
            />
          </form>

          {/* Navigation Menu */}
          <nav className="space-y-1">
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
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition ${
                    active
                      ? "bg-[#087f55] text-white font-extrabold shadow-[0_7px_18px_rgba(8,127,85,.18)]"
                      : "text-[#5d746d] hover:bg-[#f0f8f5] hover:text-[#087f55]"
                  }`}
                >
                  <span className="text-base w-5 text-center">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="pt-3 mt-4 border-t border-[#e4eee9] text-[11px] text-[#087f55]">
          <div className="font-bold">নিরাপদ লেনদেন</div>
          <small className="text-[#789089]">RMF Micro Finance</small>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 min-w-0 max-w-6xl mx-auto w-full">
        {/* Desktop Top Header Bar */}
        <header className="hidden md:flex h-[76px] bg-white border-b border-[#e4eee9] items-center justify-between px-8 sticky top-0 z-20">
          <div>
            <strong className="block text-xl font-black text-[#17352d]">
              {getPageTitle()}
            </strong>
            <span className="block text-[11px] text-[#789089]">
              {banglaDate}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/notifications"
              className="w-10 h-10 rounded-xl border border-[#e4eee9] grid place-items-center text-base hover:bg-[#eaf8f2] text-[#5f7770]"
              title="নোটিফিকেশন"
            >
              🔔
            </Link>
            <div className="w-10 h-10 rounded-xl bg-[#087f55] text-white grid place-items-center font-bold text-sm shadow-sm">
              {session?.name ? session.name[0] : "আ"}
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <div className="p-4 sm:p-7 max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar matching mockup & HTML */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#e4eee9] grid grid-cols-5 z-40 h-[65px] shadow-[0_-7px_22px_rgba(18,75,56,.08)]">
        {MOBILE_BOTTOM_NAV.map((t) => {
          const active =
            t.href === "/admin" ? pathname === "/admin" : (pathname?.startsWith(t.href) ?? false);

          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
                active ? "text-[#087f55]" : "text-[#82928d]"
              }`}
            >
              <span className="text-lg">{t.icon}</span>
              <span>{t.label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-[#82928d]"
        >
          <span className="text-lg">•••</span>
          <span>আরও</span>
        </button>
      </nav>
    </div>
  );
}
