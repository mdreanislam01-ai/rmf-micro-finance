"use client";

import Link from "next/link";
import { t, useLang } from "@/lib/i18n";
import "./home.css";

const LOGIN_TILES = [
  {
    href: "/admin/login?role=admin",
    title: "অ্যাকাউন্ট লগইন",
    desc: "সম্পূর্ণ অ্যাক্সেস ও নিয়ন্ত্রণ",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5.5 19c1.2-3.2 3.3-4.8 6.5-4.8S17.8 15.8 19 19" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/admin/login?role=field",
    title: "কালেকশন অফিসার",
    desc: "কিস্তি সংগ্রহ ও ফিল্ড কাজ",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <path d="M3 10h18" />
        <path d="M7 15h4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/admin/login?role=manager",
    title: "ম্যানেজার লগইন",
    desc: "রিপোর্ট ও মনিটরিং",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19V10M10 19V6M16 19v-7M20 19H3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/customer/login",
    title: "কাস্টমার লগইন",
    desc: "নিজের তথ্য দেখুন",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 19V9l8-5 8 5v10" strokeLinejoin="round" />
        <path d="M9 19v-6h6v6" />
      </svg>
    ),
  },
];

const INFO_TILES = [
  {
    title: "সহজ ব্যবহার",
    desc: "সহজ ও দ্রুত অভিজ্ঞতা",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="7" y="3" width="10" height="18" rx="2" />
        <path d="M11 17h2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: "নিরাপদ ডেটা",
    desc: "এনক্রিপ্টেড ও সুরক্ষিত তথ্য",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 3l8 3v6c0 5-3.4 8.4-8 9.5C7.4 20.4 4 17 4 12V6l8-3z" />
        <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "বাংলা ভাষা সাপোর্ট",
    desc: "সহজ ভাষায় সেবা নিন",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M4 14a8 8 0 0116 0" />
        <path d="M8 14v1a4 4 0 008 0v-1" />
        <circle cx="12" cy="7" r="2.2" />
      </svg>
    ),
  },
  {
    title: "সব রিপোর্ট",
    desc: "মোবাইল, ট্যাব ও ডেস্কটপে",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="6" y="3" width="12" height="18" rx="2" />
        <path d="M9 8h6M9 12h6M9 16h3" strokeLinecap="round" />
      </svg>
    ),
  },
];

function ShopMark({ size = 42 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="12" y="28" width="40" height="24" rx="3" fill="#006b50" />
      <path d="M8 28 L32 12 L56 28 Z" fill="#006b50" />
      <rect x="18" y="34" width="10" height="8" rx="1" fill="#c8e86a" />
      <rect x="36" y="34" width="10" height="18" rx="1" fill="#c8e86a" />
      <text x="32" y="25" textAnchor="middle" fontSize="9" fontWeight="800" fill="#eaf8f2">
        RMF
      </text>
    </svg>
  );
}

export default function HomeClient() {
  const { lang, setLang } = useLang();

  return (
    <div className="rmf-home-page">
      <main className="rmf-homepage">
        <section className="rmf-hero">
          <div className="rmf-topbar">
            <a href="#rmf-services" className="rmf-iconbtn" aria-label={t("মেনু")}>
              ☰
            </a>
            <span className="rmf-iconbtn" aria-hidden>
              🔔
            </span>
          </div>

          <div className="rmf-brand">
            <div className="rmf-logo">
              <ShopMark />
            </div>
            <div className="rmf-name">RMF</div>
            <div className="rmf-sub">MICRO FINANCE</div>
            <div className="rmf-slogan">
              {t("ছোট সাহায্য")}
              <br />
              {t("বড় স্বপ্নের পথে")}
            </div>
            <div className="rmf-heart">♥</div>
          </div>
          <div className="rmf-leaf" aria-hidden>
            🌿
          </div>
        </section>

        <section className="rmf-action-wrap">
          <div className="rmf-shop">
            <img src="/home-shops.png" alt="RMF Micro Finance" />
          </div>
          <div className="rmf-action-col">
            <Link href="/apply" className="rmf-action-card">
              <div className="rmf-action-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M4 6l8 6 8-6" />
                  <rect x="4" y="6" width="16" height="12" rx="2" />
                </svg>
              </div>
              <div className="rmf-action-title">{t("নতুন খাতের অনলাইন আবেদন করুন")}</div>
              <div className="rmf-arrow">›</div>
            </Link>
            <div className="rmf-safe">🔒 {t("নিরাপদ, বিশ্বাসযোগ্য, আপনার পাশে")}</div>
          </div>
        </section>

        <section className="rmf-services" id="rmf-services">
          <div className="rmf-kicker">RMF Micro Finance</div>
          <div className="rmf-question">{t("আপনি কী করতে চান?")}</div>

          <div className="rmf-grid">
            {LOGIN_TILES.map((tile) => (
              <Link key={tile.href} href={tile.href} className="rmf-tile">
                <div className="rmf-tile-icon">{tile.icon}</div>
                <b>{t(tile.title)}</b>
                <small>{t(tile.desc)}</small>
              </Link>
            ))}
            {INFO_TILES.map((tile) => (
              <div key={tile.title} className="rmf-tile">
                <div className="rmf-tile-icon">{tile.icon}</div>
                <b>{t(tile.title)}</b>
                <small>{t(tile.desc)}</small>
              </div>
            ))}
          </div>

          <div className="rmf-language">
            <div className="rmf-language-title">Language Support</div>
            <div className="rmf-lang-row">
              <button
                type="button"
                className={`rmf-lang${lang === "bn" ? " is-on" : ""}`}
                onClick={() => setLang("bn")}
                aria-pressed={lang === "bn"}
              >
                <div className="rmf-lang-badge">অ</div>
                <div>
                  <strong>{t("বাংলা সাপোর্ট")}</strong>
                  <span>{t("বাংলা ভাষায় ব্যবহার")}</span>
                </div>
                <em>›</em>
              </button>
              <button
                type="button"
                className={`rmf-lang${lang === "en" ? " is-on" : ""}`}
                onClick={() => setLang("en")}
                aria-pressed={lang === "en"}
              >
                <div className="rmf-lang-badge">A</div>
                <div>
                  <strong>English Support</strong>
                  <span>{lang === "en" ? "Use in English" : t("English সাপোর্ট")}</span>
                </div>
                <em>›</em>
              </button>
            </div>
          </div>
        </section>

        <footer className="rmf-footer">
          <div className="rmf-footer-grid">
            <div className="rmf-foot-item">
              <div className="rmf-foot-logo">
                <ShopMark size={28} />
              </div>
              MICRO FINANCE
            </div>
            <div className="rmf-foot-item">
              🌐
              <strong>{t("ওয়েবসাইট")}</strong>
              rmfbd.online
            </div>
            <div className="rmf-foot-item">
              ☎
              <strong>{t("হটলাইন")}</strong>
              09649997742
            </div>
            <div className="rmf-foot-item">
              ⌖
              <strong>{t("আমাদের ঠিকানা")}</strong>
              {t("আপনার পাশে, সবসময়")}
            </div>
          </div>
          <div className="rmf-copy">© {new Date().getFullYear()} RMF Micro Finance • {t("সর্বস্বত্ব সংরক্ষিত")}</div>
        </footer>
      </main>
    </div>
  );
}
