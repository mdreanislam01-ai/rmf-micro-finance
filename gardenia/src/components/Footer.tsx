"use client";

import Link from "next/link";

const NAV = {
  Company: [
    { label: "About Us", href: "/about" },
    { label: "Wholesale Policy", href: "/wholesale-policy" },
    { label: "Shipping & Returns", href: "/shipping-returns" },
    { label: "Contact", href: "/contact" },
  ],
  Shop: [
    { label: "All Products", href: "/shop" },
    { label: "Apparel", href: "/shop?cat=apparel" },
    { label: "Cosmetics", href: "/shop?cat=cosmetics" },
    { label: "Jewelry", href: "/shop?cat=jewelry" },
    { label: "Bags & Shoes", href: "/shop?cat=bags-shoes" },
  ],
  Support: [
    { label: "B2B Login / Register", href: "/wholesale-register" },
    { label: "Track Order", href: "/track-order" },
    { label: "FAQs", href: "/faq" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
};

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink-900 text-white">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-blush-600/20 blur-3xl" aria-hidden="true" />

      {/* Newsletter */}
      <div className="relative border-b border-white/10">
        <div className="container-x flex flex-col items-start justify-between gap-5 py-10 md:flex-row md:items-center">
          <div>
            <h3 className="font-display text-2xl font-bold">Join our B2B newsletter</h3>
            <p className="mt-1 text-sm text-white/70">
              New arrivals, restock alerts and exclusive wholesale offers — straight to your inbox.
            </p>
          </div>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-md items-center gap-2 rounded-full bg-white/10 p-1.5 ring-1 ring-white/15 backdrop-blur"
          >
            <input
              type="email"
              required
              placeholder="your@business.com"
              className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/50 outline-none"
            />
            <button className="rounded-full bg-blush-500 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blush-400">
              Subscribe
            </button>
          </form>
        </div>
      </div>

      {/* Main */}
      <div className="container-x grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <img src="/gardenia/logo.svg" alt="Gardenia" className="h-9 w-auto brightness-0 invert" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            Gardenia is Bangladesh&apos;s B2B wholesale marketplace for premium women&apos;s fashion,
            cosmetics, jewelry, bags and shoes — built for retailers who demand quality and value.
          </p>

          <div className="mt-5 space-y-2 text-sm text-white/80">
            <p className="flex items-start gap-2.5">
              <span className="mt-0.5">📍</span>
              <span>House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</span>
            </p>
            <p className="flex items-center gap-2.5">
              <span>📞</span>
              <a href="tel:+8809649997742" className="hover:text-blush-300">+880 9649 997 742</a>
            </p>
            <p className="flex items-center gap-2.5">
              <span>✉️</span>
              <a href="mailto:wholesale@gardenia.com.bd" className="hover:text-blush-300">wholesale@gardenia.com.bd</a>
            </p>
          </div>

          <div className="mt-5 flex gap-2">
            {["facebook", "instagram", "whatsapp", "youtube"].map((s) => (
              <a
                key={s}
                href={`https://${s}.com`}
                target="_blank"
                rel="noreferrer"
                aria-label={s}
                className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-blush-500"
              >
                <SocialIcon name={s} />
              </a>
            ))}
          </div>
        </div>

        {Object.entries(NAV).map(([title, links]) => (
          <div key={title}>
            <h4 className="text-sm font-bold uppercase tracking-wider text-blush-300">{title}</h4>
            <ul className="mt-4 space-y-2.5">
              {links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-white/75 transition hover:text-white hover:translate-x-0.5 inline-block">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom bar */}
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-5 text-xs text-white/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Gardenia (gardenia.com.bd). All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" /> Secure B2B Checkout
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ name }: { name: string }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "currentColor" } as const;
  if (name === "facebook")
    return (<svg {...common}><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>);
  if (name === "instagram")
    return (<svg {...common} fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>);
  if (name === "whatsapp")
    return (<svg {...common}><path d="M17.5 14.4c-.3-.15-1.76-.87-2.03-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.68-1.63-.93-2.23-.24-.58-.49-.5-.68-.51l-.58-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12 2a10 10 0 0 0-8.5 15.27L2 22l4.85-1.27A10 10 0 1 0 12 2z"/></svg>);
  return (<svg {...common}><path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 5 12 5 12 5s-7 0-8.9.4A3 3 0 0 0 1 7.5C.6 9.4.6 12 .6 12s0 2.6.4 4.5A3 3 0 0 0 3.1 18.6C5 19 12 19 12 19s7 0 8.9-.4a3 3 0 0 0 2.1-2.1c.4-1.9.4-4.5.4-4.5s0-2.6-.4-4.5zM9.8 15.3V8.7l5.7 3.3-5.7 3.3z"/></svg>);
}
