import PageHero from "@/components/PageHero";

export default function ShippingReturnsPage() {
  return (
    <>
      <PageHero
        eyebrow="Shipping & Returns"
        title="Shipping & Returns"
        subtitle="Fast, reliable nationwide delivery and a straightforward claims process for wholesale partners."
      />
      <section className="py-14">
        <div className="container-x grid gap-8 lg:grid-cols-2">
          <div className="rounded-3xl border border-ink-200 bg-white p-8 shadow-sm">
            <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-ink-900">
              <span className="text-2xl">🚚</span> Shipping
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-ink-700">
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Nationwide coverage:</strong> We deliver to all 64 districts of Bangladesh via trusted courier partners.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Dispatch time:</strong> Orders are quality-checked and dispatched within 24 hours of confirmation.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Free shipping:</strong> Wholesale orders over ৳20,000 qualify for free delivery.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Tracking:</strong> A tracking number is shared via SMS and email once your consignment ships.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Dhaka metro:</strong> Typical delivery 1–2 days. Outside Dhaka: 2–4 working days.</span></li>
            </ul>
          </div>

          <div className="rounded-3xl border border-ink-200 bg-white p-8 shadow-sm">
            <h2 className="flex items-center gap-3 font-display text-2xl font-bold text-ink-900">
              <span className="text-2xl">↩️</span> Returns & Claims
            </h2>
            <ul className="mt-5 space-y-4 text-sm text-ink-700">
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Damaged or defective items:</strong> Report within 48 hours of delivery with clear photo evidence.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Approved claims:</strong> Eligible items are replaced in your next order or credited to your B2B account.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Short shipments:</strong> Check quantities on arrival and report any shortage immediately.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>Bulk orders:</strong> Change-of-mind returns are not accepted for wholesale/bulk purchases.</span></li>
              <li className="flex gap-3"><span className="text-blush-600">●</span><span><strong>How to claim:</strong> Email wholesale@gardenia.com.bd or message us via live chat with your order number.</span></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
