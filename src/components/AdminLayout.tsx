"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import NavProgress from "./NavProgress";
import { ThemeToggle } from "./theme";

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

  // clear the optimistic highlight once the route actually changes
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

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <NavProgress />
      {/* Sidebar */}
      <aside
        className={`${open ? "block" : "hidden"} md:block w-64 shrink-0 bg-brand-900 text-white md:min-h-screen p-4`}
      >
        <div className="flex items-center gap-2 px-2 py-3">
          <img src="/logo.png" alt="RMF" className="h-9 w-9 rounded-lg object-contain shadow" />
          <div>
            <div className="font-extrabold leading-tight">RMF Micro Finance</div>
            <div className="text-[11px] text-brand-200">
              {session?.role === "ADMIN" ? "এডমিন প্যানেল" : "অফিসার প্যানেল"}
            </div>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (gq.trim()) {
              router.push(`/admin/customers?q=${encodeURIComponent(gq.trim())}`);
              setOpen(false);
            }
          }}
          className="mt-3 px-2"
        >
          <input
            value={gq}
            onChange={(e) => setGq(e.target.value)}
            placeholder="🔍 কাস্টমার খুঁজুন..."
            className="w-full rounded-lg bg-brand-800 text-white placeholder-brand-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-white/40"
          />
        </form>
        <nav className="mt-4 space-y-1">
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
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  active ? "bg-white text-brand-900 shadow" : "text-brand-100 hover:bg-brand-800"
                }`}
              >
                <span>{item.icon}</span> {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 border-t border-brand-800 pt-4 px-2">
          <div className="text-xs text-brand-200 mb-2">
            {session?.name}
            <br />
            <span className="text-brand-300">{session?.email}</span>
          </div>
          <div className="flex gap-2">
            <ThemeToggle />
            <button onClick={logout} className="btn flex-1 bg-brand-800 text-white hover:bg-red-600 text-sm">
              🚪 লগআউট
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <header className="md:hidden flex items-center justify-between bg-brand-900 text-white px-4 py-3">
          <button onClick={() => setOpen(!open)} className="text-2xl">☰</button>
          <span className="font-bold">RMF Admin</span>
          <span className="w-8" />
        </header>
        <main className="p-4 md:p-8 max-w-6xl mx-auto">{children}</main>
      </div>
    </div>
  );
}
