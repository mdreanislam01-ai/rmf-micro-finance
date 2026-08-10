const STEPS = [
  {
    n: "01",
    title: "Apply for a B2B Account",
    text: "Register your business with your trade license and store details. Verification typically takes under 24 hours.",
    icon: "📝",
  },
  {
    n: "02",
    title: "Browse & Add to Cart",
    text: "Explore wholesale pricing and MOQs. Add bulk quantities to instantly see your tiered rate per piece.",
    icon: "🛒",
  },
  {
    n: "03",
    title: "Get Quotation & Pay",
    text: "Receive a confirmed wholesale quotation with shipping, then pay securely through bKash, Nagad, bank or card.",
    icon: "💳",
  },
  {
    n: "04",
    title: "Fast Nationwide Delivery",
    text: "Your consignment is quality-checked, packed and dispatched within 24 hours to your doorstep.",
    icon: "🚚",
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-x">
        <div className="flex flex-col items-center text-center">
          <span className="eyebrow">How It Works</span>
          <h2 className="section-title mt-4">Buying Wholesale in 4 Easy Steps</h2>
          <p className="mt-3 max-w-2xl text-ink-700">
            From application to doorstep delivery — Gardenia makes bulk sourcing simple, transparent
            and reliable for retailers across Bangladesh.
          </p>
        </div>

        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <li
              key={s.n}
              className="relative rounded-3xl border border-ink-200 bg-gradient-to-b from-white to-blush-50/50 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-blush-100">
                  {s.icon}
                </span>
                <span className="font-display text-3xl font-bold text-blush-200">{s.n}</span>
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink-900">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{s.text}</p>
              {i < STEPS.length - 1 && (
                <span className="absolute -right-3 top-1/2 hidden -translate-y-1/2 text-blush-300 lg:block">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
