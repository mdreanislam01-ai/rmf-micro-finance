"use client";

import Link from "next/link";
import { useLang } from "@/lib/i18n";
import "./home.css";

type PortalIconName = "admin" | "collection" | "manager" | "reports";
type InfoIconName = "mobile" | "shield" | "language" | "document";

const LOGIN_TILES: Array<{
  href: string;
  title: string;
  icon: PortalIconName;
}> = [
  {
    href: "/admin/login?role=admin",
    title: "Admin Login",
    icon: "admin",
  },
  {
    href: "/admin/login?role=field",
    title: "Collection Officer",
    icon: "collection",
  },
  {
    href: "/admin/login?role=manager",
    title: "Manager Login",
    icon: "manager",
  },
  {
    href: "/admin/login?role=admin",
    title: "Reports",
    icon: "reports",
  },
];

const INFO_TILES: Array<{
  title: string;
  description: string;
  icon: InfoIconName;
}> = [
  {
    title: "সহজ ব্যবহার",
    description: "সহজ ও দ্রুত অভিজ্ঞতা",
    icon: "mobile",
  },
  {
    title: "নিরাপদ ডেটা",
    description: "এনক্রিপ্টেড ও সুরক্ষিত তথ্য",
    icon: "shield",
  },
  {
    title: "বাংলা ভাষা সাপোর্ট",
    description: "সহজ ভাষায় সেবা নিন",
    icon: "language",
  },
  {
    title: "সব রিপোর্ট",
    description: "মোবাইল, ট্যাব ও ডেস্কটপে",
    icon: "document",
  },
];

function HouseLogo() {
  return (
    <svg className="rmf-house-logo" viewBox="0 0 78 72" aria-hidden="true">
      <path d="M7 31 39 5l32 26h-8v34H15V31H7Z" fill="#068b45" />
      <path d="M39 5 7 31h64L39 5Z" fill="#07994d" />
      <path d="M25 40h13v12H25z" fill="#c8e647" />
      <path d="M45 39h10v26H45z" fill="#c8e647" />
      <path d="M49 45h6" stroke="#068b45" strokeWidth="2" />
      <text x="39" y="26" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="800">
        RMF
      </text>
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M4 8h24M4 16h24M4 24h24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M7 23h18l-2.4-3.2v-7.1A6.7 6.7 0 0 0 16 6a6.7 6.7 0 0 0-6.6 6.7v7.1L7 23Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M13 26c.7 1.2 1.7 1.8 3 1.8s2.3-.6 3-1.8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 3v3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="16" r="9" fill="currentColor" />
      <path d="M9.5 41c.9-10 6-15 14.5-15s13.6 5 14.5 15h-29Z" fill="currentColor" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M6 16h19M18 8l8 8-8 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PortalIcon({ name }: { name: PortalIconName }) {
  if (name === "admin") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="15" r="9" fill="currentColor" />
        <path d="M9 41c1-10.5 6-16 15-16s14 5.5 15 16H9Z" fill="currentColor" />
      </svg>
    );
  }

  if (name === "collection") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M18 13v-3.5C18 7.6 19.6 6 21.5 6h5C28.4 6 30 7.6 30 9.5V13" fill="none" stroke="currentColor" strokeWidth="3.4" />
        <rect x="6" y="13" width="36" height="27" rx="5" fill="currentColor" />
        <path d="M6 24h36" stroke="#fff" strokeWidth="2.4" opacity=".8" />
        <rect x="20" y="21" width="8" height="7" rx="2" fill="#fff" />
      </svg>
    );
  }

  if (name === "manager") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M8 41h34" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <rect x="11" y="24" width="7" height="14" rx="2" fill="currentColor" />
        <rect x="21" y="12" width="7" height="26" rx="2" fill="currentColor" />
        <rect x="31" y="18" width="7" height="20" rx="2" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 5h19l8 8v30H12a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4Z" fill="currentColor" />
      <path d="M30 5v10h9" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" opacity=".9" />
      <path d="M16 22h15M16 28h15M16 34h11" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

function InfoIcon({ name }: { name: InfoIconName }) {
  if (name === "mobile") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="14" y="5" width="20" height="38" rx="5" fill="none" stroke="currentColor" strokeWidth="3.2" />
        <path d="M21 10h6M22 37h4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (name === "shield") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 4 40 10v11c0 10-6.2 18.1-16 22C14.2 39.1 8 31 8 21V10l16-6Z" fill="none" stroke="currentColor" strokeWidth="3.1" strokeLinejoin="round" />
        <path d="m16 23 5 5 11-12" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name === "language") {
    return (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M8 28v-4a16 16 0 0 1 32 0v4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <rect x="5" y="24" width="8" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <rect x="35" y="24" width="8" height="13" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M35 37c-2 4-5.7 6-11 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="24" cy="43" r="2.5" fill="currentColor" />
        <path d="M20 8c0 3 1.4 5 4 5s4-2 4-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="11" y="5" width="26" height="38" rx="4" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <path d="M18 15h12M18 22h12M18 29h12M18 36h7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 3 27 7v8c0 7-4.2 11.7-11 14-6.8-2.3-11-7-11-14V7l11-4Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="m11 16 3 3 7-8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="currentColor" />
      <path d="m9.5 16 4.2 4.2 8.8-9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16 27S5 20.5 5 12.5A6.5 6.5 0 0 1 16 7.8a6.5 6.5 0 0 1 11 4.7C27 20.5 16 27 16 27Z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
    </svg>
  );
}

export default function HomeClient() {
  const { lang, setLang, t } = useLang();

  return (
    <div className="rmf-home-page">
      <main className="rmf-homepage">
        <header className="rmf-topbar">
          <a className="rmf-menu-button" href="#login-portals" aria-label={t("মেনু")}>
            <MenuIcon />
          </a>

          <div className="rmf-header-brand" aria-label="RMF Micro Finance">
            <HouseLogo />
            <div className="rmf-header-brand-copy">
              <strong>RMF</strong>
              <span>MICRO FINANCE</span>
            </div>
          </div>

          <div className="rmf-notification" aria-label={t("নোটিফিকেশন")}>
            <BellIcon />
            <span className="rmf-notification-badge">3</span>
          </div>
        </header>

        <section className="rmf-customer-hero" aria-labelledby="customer-login-title">
          <span className="rmf-hero-leaf" aria-hidden="true">
            🌿
          </span>

          <div className="rmf-customer-row">
            <Link href="/customer/login" className="rmf-customer-card">
              <span className="rmf-customer-avatar">
                <UserIcon />
              </span>
              <span className="rmf-customer-copy">
                <strong id="customer-login-title">Customer Login</strong>
                <span>{t("গ্রাহক লগইন করুন")}</span>
              </span>
              <span className="rmf-customer-arrow" aria-hidden="true">
                <ArrowIcon />
              </span>
            </Link>

            <div className="rmf-shop-picture">
              <img src="/home-shops.png" alt="Local shops" />
            </div>
          </div>

          <div className="rmf-trust-strip" aria-label="Safe, trusted and always with you">
            <div className="rmf-trust-item">
              <ShieldCheckIcon />
              <span>Safe &amp; Secure</span>
            </div>
            <div className="rmf-trust-item">
              <CheckIcon />
              <span>Trusted</span>
            </div>
            <div className="rmf-trust-item">
              <HeartIcon />
              <span>Always with you</span>
            </div>
          </div>
        </section>

        <section className="rmf-main-content" id="login-portals">
          <div className="rmf-login-grid">
            {LOGIN_TILES.map((tile) => (
              <Link key={tile.title} href={tile.href} className={`rmf-login-tile rmf-login-tile--${tile.icon}`}>
                <span className="rmf-login-icon">
                  <PortalIcon name={tile.icon} />
                </span>
                <strong>{tile.title}</strong>
              </Link>
            ))}
          </div>

          <div className="rmf-info-grid">
            {INFO_TILES.map((tile) => (
              <article key={tile.title} className="rmf-info-tile">
                <span className="rmf-info-icon">
                  <InfoIcon name={tile.icon} />
                </span>
                <strong>{t(tile.title)}</strong>
                <p>{t(tile.description)}</p>
              </article>
            ))}
          </div>

          <section className="rmf-language-panel" aria-labelledby="language-support-title">
            <h2 id="language-support-title">
              <span aria-hidden="true">✦</span> Language Support <span aria-hidden="true">✦</span>
            </h2>

            <div className="rmf-language-options">
              <button
                type="button"
                className={`rmf-language-card rmf-language-card--bn${lang === "bn" ? " is-active" : ""}`}
                onClick={() => setLang("bn")}
                aria-pressed={lang === "bn"}
              >
                <span className="rmf-language-badge">অ</span>
                <span className="rmf-language-copy">
                  <strong>{t("বাংলা সাপোর্ট")}</strong>
                  <small>{t("বাংলা ভাষায় ব্যবহার")}</small>
                </span>
                <span className="rmf-language-arrow" aria-hidden="true">›</span>
              </button>

              <button
                type="button"
                className={`rmf-language-card rmf-language-card--en${lang === "en" ? " is-active" : ""}`}
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
              >
                <span className="rmf-language-badge">A</span>
                <span className="rmf-language-copy">
                  <strong>English Support</strong>
                  <small>{t("English সাপোর্ট")}</small>
                </span>
                <span className="rmf-language-arrow" aria-hidden="true">›</span>
              </button>
            </div>
          </section>
        </section>

        <footer className="rmf-footer">
          <div className="rmf-footer-grid">
            <div className="rmf-footer-brand">
              <span className="rmf-footer-logo">
                <HouseLogo />
              </span>
              <strong>MICRO</strong>
              <span>FINANCE</span>
            </div>

            <div className="rmf-footer-item">
              <span className="rmf-footer-symbol" aria-hidden="true">🌐</span>
              <strong>{t("ওয়েবসাইট")}</strong>
              <a href="https://rmfbd.online">rmfbd.online</a>
            </div>

            <div className="rmf-footer-item">
              <span className="rmf-footer-symbol" aria-hidden="true">☎</span>
              <strong>{t("হটলাইন")}</strong>
              <a href="tel:09649997742">09649997742</a>
              <a href="tel:01890047742">01890047742</a>
            </div>

            <div className="rmf-footer-item">
              <span className="rmf-footer-symbol rmf-footer-star" aria-hidden="true">✦</span>
              <strong>{t("আমাদের ঠিকানা")}</strong>
              <span>{t("আপনার পাশে, সবসময়")}</span>
            </div>
          </div>

          <div className="rmf-copyright">
            © 2026 RMF Micro Finance <span aria-hidden="true">•</span> {t("সর্বস্বত্ব সংরক্ষিত")}
          </div>
        </footer>
      </main>
    </div>
  );
}
