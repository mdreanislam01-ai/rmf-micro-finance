"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCart } from "@/components/CartContext";
import { CartDrawer } from "@/components/CartDrawer";
import { useI18n } from "@/lib/i18n";
import LanguageToggle from "@/components/LanguageToggle";

export default function Header() {
  const { t } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { count, setOpen } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const NAV = [
    { label: t("nav.home"), href: "/" },
    { label: t("nav.shop"), href: "/shop" },
    { label: t("nav.categories"), href: "/#categories" },
    { label: t("nav.policy"), href: "/wholesale-policy" },
    { label: t("nav.contact"), href: "/contact" },
  ];

  return (
    <>
      {/* Announcement bar */}
      <div className="bg-gradient-to-r from-blush-600 via-blush-500 to-peach-500 text-white">
        <div className="container-x flex h-9 items-center justify-center gap-2 text-center text-[11px] font-semibold tracking-wide sm:text-xs">
          <span className="hidden sm:inline">🚚 {t("announce.freeShip")}</span>
          <span className="sm:hidden">🚚 {t("announce.freeShip")}</span>
          <span className="opacity-60">•</span>
          <span className="hidden md:inline">{t("announce.register")}</span>
        </div>
      </div>

      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-blush-100 bg-white/85 shadow-sm backdrop-blur-xl"
            : "bg-white/60 backdrop-blur-md"
        }`}
      >
        <div className="container-x flex h-16 items-center gap-3 lg:h-20">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-full text-ink-800 hover:bg-blush-50 lg:hidden"
            aria-label="Toggle menu"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {mobileOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </>
              )}
            </svg>
          </button>

          {/* Logo */}
          <Link href="/" className="flex shrink-0 items-center" aria-label="Gardenia home">
            <img src="/gardenia/logo.svg" alt="Gardenia" className="h-8 w-auto lg:h-10" />
          </Link>

          {/* Search (desktop) */}
          <div className="mx-auto hidden w-full max-w-xl lg:block">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                window.location.href = `/shop?q=${encodeURIComponent(query)}`;
              }}
              className="group relative"
            >
              <svg
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blush-400"
                width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              >
                <circle cx="11" cy="11" r="7" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("search.placeholder")}
                className="w-full rounded-full border border-ink-200 bg-blush-50/60 py-2.5 pl-11 pr-24 text-sm outline-none transition focus:border-blush-400 focus:bg-white focus:ring-4 focus:ring-blush-100"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-blush-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-blush-700"
              >
                {t("search.btn")}
              </button>
            </form>
          </div>

          {/* Right actions */}
          <div className="ml-auto flex items-center gap-1.5 lg:gap-2">
            <LanguageToggle />
            <Link
              href="/wholesale-register"
              className="hidden items-center gap-2 rounded-full border border-blush-200 px-4 py-2 text-sm font-semibold text-blush-700 transition hover:border-blush-300 hover:bg-blush-50 sm:inline-flex"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {t("b2b.login")}
            </Link>

            <button
              onClick={() => setOpen(true)}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-blush-50 text-blush-700 transition hover:bg-blush-100"
              aria-label={`Cart with ${count} items`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-peach-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search (mobile) */}
        <div className="px-4 pb-3 lg:hidden">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = `/shop?q=${encodeURIComponent(query)}`;
            }}
            className="relative"
          >
            <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-blush-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("search.placeholder")}
              className="w-full rounded-full border border-ink-200 bg-white py-2.5 pl-11 pr-4 text-sm outline-none focus:border-blush-400 focus:ring-4 focus:ring-blush-100"
            />
          </form>
        </div>

        {/* Desktop nav */}
        <nav className="hidden border-t border-blush-100/70 lg:block">
          <div className="container-x flex items-center gap-1">
            {NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="relative px-4 py-3 text-sm font-semibold text-ink-800 transition hover:text-blush-600"
              >
                {item.label}
              </Link>
            ))}
            <span className="ml-auto chip bg-blush-50 text-blush-700 ring-1 ring-blush-100">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
              {t("b2b.portal")}
            </span>
          </div>
        </nav>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="border-t border-blush-100 bg-white lg:hidden">
            <nav className="container-x flex flex-col py-2">
              {NAV.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold text-ink-800 hover:bg-blush-50 hover:text-blush-700"
                >
                  {item.label}
                </Link>
              ))}
              <div className="my-2 flex items-center justify-between px-3">
                <span className="text-xs font-bold text-ink-700">🌐 ভাষা / Language</span>
                <LanguageToggle />
              </div>
              <Link
                href="/wholesale-register"
                onClick={() => setMobileOpen(false)}
                className="mt-2 btn-primary"
              >
                {t("b2b.login")}
              </Link>
            </nav>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  );
}
