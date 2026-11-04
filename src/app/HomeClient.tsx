"use client";

import Link from "next/link";
import "./home.css";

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

const PHONES = ["01890047742", "09649997742", "01334432534"];

export default function HomeClient() {
  return (
    <div className="rmf-home-page">
      <main className="rmf-homepage">
        <header className="rmf-topbar rmf-topbar--clean">
          <div className="rmf-header-brand" aria-label="RMF Micro Finance">
            <img src="/rmf-logo.png" alt="RMF Micro Finance" className="rmf-header-logo" />
          </div>
        </header>

        <section className="rmf-customer-hero" aria-labelledby="customer-login-title">
          <div className="rmf-customer-row">
            <div>
              <h1 className="rmf-hero-title">ক্ষুদ্র ব্যবসায়ীদের জন্য দ্রুত লোন ও সঞ্চয়</h1>
              <p className="rmf-hero-sub">ছোট ব্যবসা এগিয়ে নিতে সহজ কিস্তি, স্বচ্ছ হিসাব আর নিয়মিত সঞ্চয়ের সুবিধা — এক জায়গায়।</p>
              <Link href="/customer/login" className="rmf-customer-card">
                <span className="rmf-customer-avatar">
                  <UserIcon />
                </span>
                <span className="rmf-customer-copy">
                  <strong id="customer-login-title">Customer Login</strong>
                  <span>গ্রাহক লগইন করুন</span>
                </span>
                <span className="rmf-customer-arrow" aria-hidden="true">
                  <ArrowIcon />
                </span>
              </Link>
            </div>
            <div className="rmf-shop-picture">
              <img src="/home-shops.png" alt="Local shops" />
            </div>
          </div>
        </section>

        <section className="rmf-main-content">
          <section className="rmf-about" aria-labelledby="about-title">
            <h2 id="about-title">আমাদের সম্পর্কে</h2>
            <p>
              আরএমএফ মাইক্রো ফাইন্যান্স ক্ষুদ্র ব্যবসায়ীদের পাশে থাকে। দোকানদার, ছোট ব্যবসায়ী ও উদ্যোক্তাদের
              আমরা খুব দ্রুত লোন প্রদান করি, যাতে ব্যবসার জরুরি প্রয়োজনে অপেক্ষা করতে না হয়।
            </p>
            <p>
              কিস্তি পরিশোধে রয়েছে দৈনিক, সাপ্তাহিক ও মাসিক সুবিধা — ব্যবসার ধরন ও আয়ের সঙ্গে মিলিয়ে
              সুবিধামতো কিস্তি বেছে নেওয়া যায়। লোনের হিসাব স্বচ্ছভাবে রাখা হয়, আর গ্রাহক নিজের লোন ও
              সঞ্চয়ের তথ্য Customer Login থেকে দেখতে পারেন।
            </p>
            <p>
              শুধু লোন নয়, সঞ্চয়ও আমাদের সেবার একটি বড় অংশ। চাইলে যে কেউ নিয়মিত সঞ্চয় জমা করতে পারেন
              এবং ছোট ছোট জমা দিয়ে ভবিষ্যতের জন্য সঞ্চয় গড়ে তুলতে পারেন।
            </p>
            <p className="rmf-about-note">প্রতি শুক্রবার আমাদের কার্যক্রম বন্ধ থাকে।</p>
          </section>

          <section className="rmf-services" aria-labelledby="services-title">
            <h2 id="services-title">আমাদের সেবা</h2>
            <div className="rmf-service-grid">
              <article className="rmf-service-card">
                <strong>দ্রুত লোন</strong>
                <p>ক্ষুদ্র ব্যবসায়ীদের জন্য দ্রুত লোন প্রদান।</p>
              </article>
              <article className="rmf-service-card">
                <strong>দৈনিক / সাপ্তাহিক / মাসিক কিস্তি</strong>
                <p>সুবিধামতো কিস্তির ধরন বেছে নেওয়ার সুযোগ।</p>
              </article>
              <article className="rmf-service-card">
                <strong>সঞ্চয় জমা</strong>
                <p>যে কেউ নিয়মিত সঞ্চয় জমা করতে পারেন।</p>
              </article>
            </div>
          </section>

          <section className="rmf-contact" aria-labelledby="contact-title">
            <h2 id="contact-title">যোগাযোগ</h2>
            <p>
              <strong>ঠিকানা:</strong> বশির ভিলা শাপলা সড়ক বাধ ঘাট পটুয়াখালী ৮৬০০
            </p>
            <p>
              <a href="https://maps.app.goo.gl/3ts9fkEPyT3Gsj4Z8" target="_blank" rel="noreferrer">
                গুগল ম্যাপে ঠিকানা দেখুন
              </a>
            </p>
            <ul className="rmf-phone-list">
              {PHONES.map((phone) => (
                <li key={phone}>
                  <a href={`tel:${phone}`}>{phone}</a>
                </li>
              ))}
            </ul>
            <p>
              <strong>ওয়েবসাইট:</strong> <a href="https://rmfbd.online">rmfbd.online</a>
            </p>
            <p className="rmf-social-links">
              <a href="https://www.facebook.com/share/1Jf9MxRL63/" target="_blank" rel="noreferrer">Facebook পেজ দেখুন</a>
            </p>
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
              <strong>ওয়েবসাইট</strong>
              <a href="https://rmfbd.online">rmfbd.online</a>
            </div>
            <div className="rmf-footer-item">
              <span className="rmf-footer-symbol" aria-hidden="true">☎</span>
              <strong>হটলাইন</strong>
              {PHONES.map((phone) => (
                <a key={phone} href={`tel:${phone}`}>{phone}</a>
              ))}
              <a href="https://www.facebook.com/share/1Jf9MxRL63/" target="_blank" rel="noreferrer">Facebook</a>
            </div>
            <div className="rmf-footer-item">
              <span className="rmf-footer-symbol rmf-footer-star" aria-hidden="true">✦</span>
              <strong>আমাদের ঠিকানা</strong>
              <span>বশির ভিলা শাপলা সড়ক বাধ ঘাট পটুয়াখালী ৮৬০০</span>
              <a href="https://maps.app.goo.gl/3ts9fkEPyT3Gsj4Z8" target="_blank" rel="noreferrer">Google Maps</a>
            </div>
          </div>
          <div className="rmf-copyright">© 2026 RMF Micro Finance <span aria-hidden="true">•</span> সর্বস্বত্ব সংরক্ষিত</div>
        </footer>
      </main>
    </div>
  );
}
