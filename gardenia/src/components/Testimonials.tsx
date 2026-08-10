const REVIEWS = [
  {
    name: "Tasnim Akter",
    store: "Tasnim Fashion House, Chattogram",
    text: "Gardenia's tiered pricing and consistent quality have made them my primary supplier. Orders arrive on time, every time.",
    avatar: "TA",
  },
  {
    name: "Rafiqul Islam",
    store: "Beauty Bela Cosmetics, Dhaka",
    text: "The MOQ of just 6 pieces lets me test new cosmetics without risk. My margins have never looked better.",
    avatar: "RI",
  },
  {
    name: "Nusrat Jahan",
    store: "Glam Corner, Sylhet",
    text: "Their B2B portal is so easy to use, and the support team responds within minutes. Highly recommended for retailers.",
    avatar: "NJ",
  },
];

export default function Testimonials() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-x">
        <div className="flex flex-col items-center text-center">
          <span className="eyebrow">Trusted by Retailers</span>
          <h2 className="section-title mt-4">What Our B2B Partners Say</h2>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure
              key={r.name}
              className="flex flex-col rounded-3xl border border-ink-200 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-800">
                “{r.text}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-ink-200 pt-4">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-blush-500 to-peach-500 text-sm font-bold text-white">
                  {r.avatar}
                </span>
                <span>
                  <span className="block text-sm font-bold text-ink-900">{r.name}</span>
                  <span className="block text-xs text-ink-700">{r.store}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
