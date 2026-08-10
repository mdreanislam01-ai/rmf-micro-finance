import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Background decorations */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-blush-50 via-white to-lavender-50" />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-blush-200/50 blur-3xl" />
        <div className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-peach-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-lavender-200/40 blur-3xl" />
      </div>

      <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-2 lg:gap-8 lg:py-20">
        {/* Copy */}
        <div className="animate-fade-up text-center lg:text-left">
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-blush-500" />
            Bangladesh&apos;s B2B Wholesale Marketplace
          </span>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl text-balance">
            Premium Ladies Collection at{" "}
            <span className="bg-gradient-to-r from-blush-600 via-blush-500 to-peach-500 bg-clip-text text-transparent">
              Wholesale Prices
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-700 sm:text-lg lg:mx-0">
            Register as a B2B partner for exclusive bulk discounts on apparel, cosmetics, jewelry,
            bags &amp; shoes — with transparent tiered pricing and nationwide delivery.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
            <Link href="/wholesale-register" className="btn-primary w-full px-7 py-3.5 text-base sm:w-auto">
              Apply for Wholesale Account
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link href="/shop" className="btn-outline w-full px-7 py-3.5 text-base sm:w-auto">
              Browse Catalog
            </Link>
          </div>

          {/* Trust row */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-semibold text-ink-700 lg:justify-start">
            <span className="inline-flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm">✅</span>
              Verified Resellers
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm">💰</span>
              MOQ from 6 pcs
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white shadow-sm">🔒</span>
              Secure B2B Portal
            </span>
          </div>
        </div>

        {/* Image */}
        <div className="relative animate-fade-up [animation-delay:150ms]">
          <div className="relative mx-auto max-w-lg">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-blush-200/60 via-peach-200/40 to-lavender-200/60 blur-2xl" />
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-card">
              <img
                src="/gardenia/hero.jpg"
                alt="Elegant ladies fashion collection — apparel, cosmetics, jewelry, bags and shoes"
                className="h-full w-full object-cover"
              />
            </div>

            {/* Floating price card */}
            <div className="absolute -bottom-5 -left-3 hidden animate-float rounded-2xl border border-blush-100 bg-white/95 p-4 shadow-card backdrop-blur sm:block">
              <p className="text-[10px] font-bold uppercase tracking-widest text-blush-500">Bulk Price</p>
              <p className="font-display text-2xl font-bold text-ink-900">৳180<span className="text-sm font-medium text-ink-700">/pc</span></p>
              <p className="text-[11px] text-ink-700">50+ pcs · Scarves</p>
            </div>

            {/* Floating MOQ badge */}
            <div className="absolute -right-3 top-6 hidden animate-float [animation-delay:1.5s] rounded-2xl border border-peach-100 bg-white/95 p-3.5 shadow-card backdrop-blur sm:block">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink-900">
                <span className="text-peach-500">📦</span> MOQ 6 Pcs
              </p>
              <p className="mt-0.5 text-[11px] text-ink-700">Start small, scale fast</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
