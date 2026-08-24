"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import NavProgress from "./NavProgress";

const NAV = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "📊", adminOnly: false },
  { href: "/admin/customers", label: "কাস্টমার", icon: "👥", adminOnly: false },
  { href: "/admin/collection", label: "দৈনিক কালেকশন", icon: "🧾", adminOnly: false },
  { href: "/admin/loans", label: "লোন", icon: "💰", adminOnly: false },
  { href: "/admin/today", label: "আজকের বকেয়া/রুট", icon: "📍", adminOnly: false },
  { href: "/admin/savings", label: "সঞ্চয়", icon: "🏦", adminOnly: false },
  { href: "/admin/payments", label: "পেমেন্ট", icon: "💳", adminOnly: false },
  { href: "/admin/applications", label: "ঋণ আবেদন", icon: "📨", adminOnly: false },
  { href: "/admin/tickets", label: "সাপোর্ট টিকেট", icon: "💬", adminOnly: false },
  { href: "/admin/notifications", label: "নোটিফিকেশন", icon: "🔔", adminOnly: false },
  { href: "/admin/reports", label: "Aging/PAR রিপোর্ট", icon: "📈", adminOnly: true },
  { href: "/admin/audit", label: "অডিট লগ", icon: "📜", adminOnly: true },
  { href: "/admin/guarantors", label: "গ্যারান্টর/দায়", icon: "🤝", adminOnly: false },
  { href: "/admin/backup", label: "ব্যাকআপ/এক্সপোর্ট", icon: "💾", adminOnly: true },
  { href: "/admin/settings", label: "সেটিংস", icon: "⚙️", adminOnly: true },
];

const MOBILE_BOTTOM_NAV = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: "📊" },
  { href: "/admin/customers", label: "গ্রাহক", icon: "👥" },
  { href: "/admin/loans", label: "ঋণ", icon: "💰" },
  { href: "/admin/savings", label: "সঞ্চয়", icon: "🏦" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [gq, setGq] = useState("");

  useEffect(() => {
    fetch("/api/admin/session")
      .then((r) => r.json())
      .then((d) => setSession(d.session))
      .catch(() => {});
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

  // Login page renders without the admin chrome
  if (pathname?.startsWith("/admin/login")) return <>{children}</>;

  const banglaDate = new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="min-h-screen bg-[#f4faf7] text-[#173b34] flex flex-col md:flex-row pb-20 md:pb-0">
      <NavProgress />

      {/* Top Header Bar for Mobile & Desktop */}
      <div className="md:hidden sticky top-0 z-40 bg-[#087f5b] text-white px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(true)}
            className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-xl"
            aria-label="Menu"
          >
            ≡
          </button>
          <Link href="/admin" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white text-[#087f5b] grid place-items-center text-xs font-black">
              RMF
            </div>
            <div>
              <div className="font-black text-sm leading-tight">RMF Micro Finance</div>
              <div className="text-[9px] text-emerald-100 uppercase">
                {session?.role === "ADMIN" ? "অ্যাডমিন ড্যাশবোর্ড" : "ম্যানেজার পোর্টাল"}
              </div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/notifications"
            className="w-9 h-9 rounded-xl hover:bg-white/10 grid place-items-center text-base"
          >
            🔔
          </Link>
          <div className="w-8 h-8 rounded-full bg-white text-[#087f5b] grid place-items-center font-bold text-xs">
            {session?.name ? session.name[0] : "A"}
          </div>
        </div>
      </div>

      {/* Sidebar Overlay on Mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed md:sticky top-0 bottom-0 left-0 z-50 md:z-30 w-72 shrink-0 bg-white border-r border-[#dceae5] flex flex-col justify-between transition-transform duration-250 ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full md:translate-x-0"
        } h-screen overflow-y-auto`}
      >
        <div>
          {/* Header Brand */}
          <div className="p-4 bg-[#087f5b] text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white text-[#087f5b] grid place-items-center font-black text-sm shadow-sm">
                RMF
              </div>
              <div>
                <strong className="block text-sm font-black leading-tight">RMF Micro Finance</strong>
                <small className="text-[11px] text-emerald-100 font-semibold block">
                  {session?.role === "ADMIN" ? "অ্যাডমিন কন্ট্রোল" : "অফিসার পোর্টাল"}
                </small>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="md:hidden w-8 h-8 rounded-lg bg-white/20 text-white flex items-center justify-center font-bold"
            >
              ✕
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
            className="p-3 border-b border-[#edf3f0]"
          >
            <div className="relative">
              <input
                value={gq}
                onChange={(e) => setGq(e.target.value)}
                placeholder="🔍 কাস্টমার খুঁজুন..."
                className="w-full rounded-xl bg-[#f4faf7] border border-[#cfe0da] text-xs font-semibold px-3 py-2.5 outline-none focus:border-[#087f5b] focus:bg-white text-[#173b34]"
              />
            </div>
          </form>

          {/* Navigation Links List */}
          <nav className="p-2 space-y-0.5">
            <div className="px-3 pt-2 pb-1 text-[10px] font-black uppercase tracking-wider text-[#70827d]">
              প্রধান মেনু
            </div>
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
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-[#e9f8f1] text-[#087f5b] font-extrabold shadow-xs"
                      : "text-[#47625b] hover:bg-[#f4faf7] hover:text-[#087f5b]"
                  }`}
                >
                  <span className="text-base w-5 text-center">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info & Logout Footer */}
        <div className="p-3 border-t border-[#edf3f0] bg-[#fbfdfc]">
          <div className="flex items-center gap-3 mb-2 p-1.5">
            <div className="w-9 h-9 rounded-xl bg-[#087f5b] text-white grid place-items-center font-bold text-xs">
              {session?.name ? session.name[0] : "A"}
            </div>
            <div className="flex-1 min-w-0">
              <strong className="block text-xs font-bold text-[#103c32] truncate">
                {session?.name || "অ্যাডমিন"}
              </strong>
              <small className="block text-[11px] text-[#70827d] truncate">
                {session?.email || "rmfbd.online"}
              </small>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#fff0f0] text-[#b82e2e] hover:bg-[#fee2e2] py-2 text-xs font-bold transition"
          >
            <span>🚪</span>
            <span>লগআউট</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 max-w-6xl mx-auto w-full">
        {/* Desktop Top Header Bar */}
        <div className="hidden md:flex items-center justify-between pb-4 mb-4 border-b border-[#dceae5]">
          <div>
            <h1 className="text-xl font-black text-[#103c32]">RMF Micro Finance প্যানেল</h1>
            <p className="text-xs font-semibold text-[#70827d]">
              {session?.role === "ADMIN" ? "সুপার অ্যাডমিন নিয়ন্ত্রণ" : "ম্যানেজার ও কালেকশন প্ল্যাটফর্ম"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="inline-flex items-center gap-2 bg-[#e9f8f1] border border-[#bce8d2] text-[#087f5b] px-3.5 py-1.5 rounded-full text-xs font-bold">
              <span>📅</span>
              <span>{banglaDate}</span>
            </div>

            <Link
              href="/admin/notifications"
              className="w-9 h-9 rounded-xl bg-white border border-[#dceae5] grid place-items-center text-base hover:bg-[#e9f8f1] transition"
              title="নোটিফিকেশন"
            >
              🔔
            </Link>
          </div>
        </div>

        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (Screen 5 Mockup) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-[#dceae5] flex items-center justify-around z-30 py-2 shadow-lg">
        {MOBILE_BOTTOM_NAV.map((t) => {
          const active =
            t.href === "/admin" ? pathname === "/admin" : (pathname?.startsWith(t.href) ?? false);

          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex-1 flex flex-col items-center justify-center py-1 text-[11px] font-bold transition ${
                active ? "text-[#087f5b]" : "text-[#70827d]"
              }`}
            >
              <span className="text-xl mb-0.5">{t.icon}</span>
              <span>{t.label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setOpen(true)}
          className="flex-1 flex flex-col items-center justify-center py-1 text-[11px] font-bold text-[#70827d]"
        >
          <span className="text-xl mb-0.5">⋯</span>
          <span>আরও</span>
        </button>
      </nav>
    </div>
  );
}
