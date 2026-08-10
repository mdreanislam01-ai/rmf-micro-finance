import Link from "next/link";

export default function WholesaleCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-ink-900 via-blush-800 to-blush-600 px-6 py-14 text-center text-white shadow-soft sm:px-12 sm:py-16">
          {/* Decorative */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-blush-400/30 blur-3xl" />
            <div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-peach-400/30 blur-3xl" />
            <div className="absolute inset-0 bg-grid opacity-20" />
          </div>

          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur ring-1 ring-white/20">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-peach-300" />
              Become a B2B Partner
            </span>
            <h2 className="mt-5 font-display text-3xl font-bold leading-tight sm:text-4xl text-balance">
              Ready to stock your store with premium ladies&apos; items?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/85">
              Apply today and unlock exclusive wholesale pricing, flexible MOQs starting at just 6
              pieces, and a dedicated account manager for your business.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/wholesale-register"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-base font-bold text-blush-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-blush-50"
              >
                Apply for Wholesale Account
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </Link>
              <Link
                href="/wholesale-policy"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Read Wholesale Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
