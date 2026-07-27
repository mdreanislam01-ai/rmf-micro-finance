"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/contact";
import NavProgress from "./NavProgress";
import { ThemeToggle } from "./theme";

const TABS = [
  { href: "/customer", label: "হোম", icon: "🏠" },
  { href: "/customer/pay", label: "পেমেন্ট", icon: "💳" },
  { href: "/customer/tickets", label: "সাপোর্ট", icon: "💬" },
  { href: "/customer/about", label: "About", icon: "ℹ️" },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [wa, setWa] = useState("");
  useEffect(() => { fetch("/api/public/about").then((r) => r.json()).then((d) => setWa(d?.about?.whatsapp || "")).catch(() => {}); }, []);

  // Login page is standalone
  if (pathname?.startsWith("/customer/login")) return <>{children}</>;

  async function logout() {
    await fetch("/api/auth/customer/logout", { method: "POST" });
    router.push("/customer/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-20">
      <NavProgress />
      <header className="bg-brand-900 text-white px-5 py-4 flex items-center justify-between sticky top-0 z-10 shadow">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="RMF" className="h-8 w-8 rounded-lg object-contain" />
          <span className="font-extrabold">RMF Micro Finance</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button onClick={logout} className="text-sm bg-brand-800 hover:bg-red-600 rounded-lg px-3 py-1.5 transition">
            লগআউট
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-4">{children}</main>

      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex z-10">
        {TABS.map((t) => {
          const active = t.href === "/customer" ? pathname === "/customer" : (pathname?.startsWith(t.href) ?? false);
          return (
            <Link key={t.href} href={t.href}
              className={`flex-1 flex flex-col items-center py-2.5 text-xs font-semibold ${active ? "text-brand-700" : "text-slate-400"}`}>
              <span className="text-lg">{t.icon}</span>
              {t.label}
            </Link>
          );
        })}
      </nav>
      {wa && (
        <a href={waLink(wa, "আসসালামু আলাইকুম, RMF Micro Finance সাপোর্ট-এর সাথে কথা বলতে চাই।")} target="_blank" rel="noreferrer" aria-label="WhatsApp Support" className="fixed bottom-20 right-4 z-20 grid h-14 w-14 place-items-center rounded-full bg-green-500 text-white shadow-lg hover:bg-green-600">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor" aria-hidden="true"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.057 5.335 5.392 0 11.958 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
        </a>
      )}
    </div>
  );
}
