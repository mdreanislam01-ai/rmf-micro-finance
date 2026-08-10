import PageHero from "@/components/PageHero";

const FAQS = [
  { q: "What does MOQ mean?", a: "MOQ stands for Minimum Order Quantity — the fewest number of pieces you must order per SKU. Most Gardenia products have an MOQ of 6 pieces." },
  { q: "How does tiered pricing work?", a: "The price per piece drops as you order more. Each product lists its price tiers; the correct rate is applied automatically at checkout based on quantity." },
  { q: "How long does B2B verification take?", a: "Most applications are reviewed and approved within 24 working hours." },
  { q: "What payment methods do you accept?", a: "We accept bKash, Nagad, bank transfer and card payments for wholesale orders." },
  { q: "Do you deliver outside Dhaka?", a: "Yes — we deliver to all 64 districts of Bangladesh." },
  { q: "Is there free shipping?", a: "Wholesale orders over ৳20,000 qualify for free nationwide delivery." },
];

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="FAQ" title="Frequently Asked Questions" subtitle="Quick answers to common questions from our wholesale partners." />
      <section className="py-14">
        <div className="container-x max-w-3xl space-y-3">
          {FAQS.map((f, i) => (
            <details key={i} className="group rounded-2xl border border-ink-200 bg-white p-5 shadow-sm [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink-900">
                {f.q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-blush-50 text-blush-600 transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-700">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
