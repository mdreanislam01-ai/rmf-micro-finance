"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { waLink } from "@/lib/contact";
import NavProgress from "./NavProgress";
import LanguageToggle from "./LanguageToggle";
import { t } from "@/lib/i18n";

const TABS = [
  { href: "/customer", label: t("হোম"), icon: "🏠" },
  { href: "/customer/pay", label: t("লেনদেন"), icon: "💳" },
  { href: "/customer?tab=passbook", label: t("পাসবুক"), icon: "📖" },
  { href: "/customer?tab=profile", label: t("প্রোফাইল"), icon: "👤" },
];

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [wa, setWa] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch("/api/public/about")
      .then((r) => r.json())
      .then((d) => setWa(d?.about?.whatsapp || "01700000000"))
      .catch(() => {});
  }, []);

  // Login page is standalone
  if (pathname?.startsWith("/customer/login")) return <>{children}</>;

  async function logout() {
    await fetch("/api/auth/customer/logout", { method: "POST" });
    router.push("/customer/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#f4faf7] pb-24 text-[#173b34]">
      <NavProgress />
      
      {/* Top Bar matching Screen 2 Mockup */}
      <header className="bg-[#087f5b] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-10 h-10 rounded-xl hover:bg-white/10 flex items-center justify-center text-xl transition"
            aria-label="Menu"
          >
            ≡
          </button>
          <Link href="/customer" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-white text-[#087f5b] flex items-center justify-center text-xs font-black shadow-sm">
              RMF
            </div>
            <div>
              <div className="font-black text-sm tracking-tight leading-tight">RMF</div>
              <div className="text-[9px] text-emerald-100 uppercase tracking-wider -mt-0.5">Micro Finance</div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/customer/tickets"
            className="w-9 h-9 rounded-xl hover:bg-white/10 flex items-center justify-center text-base"
            title={t("নোটিফিকেশন ও মেসেজ")}
          >
            🔔
          </Link>
          <LanguageToggle compact />
          <button
            onClick={logout}
            className="text-xs font-bold bg-white/15 hover:bg-red-600 rounded-xl px-3 py-1.5 transition text-white"
          >
            {t("লগআউট")}
          </button>
        </div>
      </header>

      {/* Slide-out Menu Drawer for Mobile */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setMenuOpen(false)} />
          <div className="relative w-72 max-w-[80vw] bg-white h-full shadow-2xl p-5 flex flex-col justify-between z-10">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#edf3f0]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#087f5b] text-white grid place-items-center text-xs font-black">
                    RMF
                  </div>
                  <div>
                    <strong className="block text-sm font-bold text-[#103c32]">RMF Micro Finance</strong>
                    <small className="text-[11px] text-[#70827d]">{t("কাস্টমার মেনু")}</small>
                  </div>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#f4faf7] text-[#70827d] flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="py-4 space-y-1">
                <Link
                  href="/customer"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>🏠</span>
                  <span>{t("হোম ড্যাশবোর্ড")}</span>
                </Link>
                <Link
                  href="/customer?tab=loan"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>📄</span>
                  <span>{t("ঋণ তথ্য")}</span>
                </Link>
                <Link
                  href="/customer?tab=savings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>🏦</span>
                  <span>{t("সঞ্চয় হিসাব")}</span>
                </Link>
                <Link
                  href="/customer?tab=passbook"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>📖</span>
                  <span>{t("পাসবুক ও স্টেটমেন্ট")}</span>
                </Link>
                <Link
                  href="/customer/pay"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>💳</span>
                  <span>{t("অনলাইন পেমেন্ট")}</span>
                </Link>
                <Link
                  href="/customer/tickets"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>💬</span>
                  <span>{t("সাপোর্ট ও মেসেজ")}</span>
                </Link>
                <Link
                  href="/customer/about"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-[#173b34] hover:bg-[#e9f8f1] hover:text-[#087f5b] transition"
                >
                  <span>ℹ️</span>
                  <span>{t("আমাদের সম্পর্কে")}</span>
                </Link>
              </div>
            </div>

            <div className="pt-4 border-t border-[#edf3f0]">
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#fff0f0] text-[#b82e2e] py-2.5 text-xs font-bold hover:bg-[#fee2e2] transition"
              >
                <span>🚪</span>
                <span>{t("লগআউট করুন")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-2xl mx-auto p-4 sm:p-5">{children}</main>

      {/* Bottom Navigation Bar matching Screen 2 Mockup */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-[#dceae5] flex items-center justify-around z-30 py-2 shadow-lg">
        {TABS.map((tab) => {
          const active =
            tab.href === "/customer"
              ? pathname === "/customer"
              : (pathname?.startsWith(tab.href) ?? false);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex-1 flex flex-col items-center justify-center py-1 text-[11px] font-bold transition ${
                active ? "text-[#087f5b]" : "text-[#70827d] hover:text-[#087f5b]"
              }`}
            >
              <span className="text-xl mb-0.5">{tab.icon}</span>
              <span>{t(tab.label)}</span>
            </Link>
          );
        })}
      </nav>

      {/* WhatsApp Quick Chat Button */}
      {wa && (
        <a
          href={waLink(wa, t("আসসালামু আলাইকুম, RMF Micro Finance হেল্পলাইনে যোগাযোগ করতে চাই।"))}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp Support"
          className="fixed bottom-20 right-4 z-20 grid h-13 w-13 place-items-center rounded-full bg-[#087f5b] text-white shadow-xl hover:bg-[#06684b] hover:scale-105 transition"
        >
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
            <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.057 5.335 5.392 0 11.958 0a11.82 11.82 0 018.413 3.488 11.82 11.82 0 013.48 8.414c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>
        </a>
      )}
    </div>
  );
}
