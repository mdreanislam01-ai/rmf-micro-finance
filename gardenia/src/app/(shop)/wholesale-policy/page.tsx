import PageHero from "@/components/PageHero";

const SECTIONS = [
  {
    title: "Minimum Order Quantity (MOQ)",
    body: "All wholesale orders have a minimum order quantity. Most products start at an MOQ of 6 pieces per SKU. Product cards and catalog pages clearly display the MOQ for each item.",
  },
  {
    title: "Tiered Pricing",
    body: "Prices decrease as order volume increases. Each product shows transparent tiered pricing — for example 6–49 pcs at ৳200/pc and 50+ pcs at ৳180/pc. The applicable rate is automatically applied at checkout based on quantity.",
  },
  {
    title: "B2B Account Verification",
    body: "To access wholesale pricing, businesses must register and be verified. Verification typically takes under 24 hours and may require a trade license or business identification.",
  },
  {
    title: "Payment Terms",
    body: "New wholesale orders are paid in advance via bKash, Nagad, bank transfer or card. Established partners with a consistent order history may apply for credit terms subject to approval.",
  },
  {
    title: "Shipping & Delivery",
    body: "Orders are quality-checked, packed and dispatched within 24 hours of confirmation. Nationwide delivery is available across all 64 districts via trusted courier partners. Free shipping applies to orders over ৳20,000.",
  },
  {
    title: "Returns & Quality Claims",
    body: "Damaged or defective items must be reported within 48 hours of delivery with photo evidence. Approved claims are replaced or credited. Change-of-mind returns are not accepted for bulk/wholesale orders.",
  },
];

export default function WholesalePolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Wholesale Policy"
        title="Wholesale Policy"
        subtitle="Clear, fair and transparent terms for our B2B partners. Please review the policy below before placing wholesale orders."
      />
      <section className="py-14">
        <div className="container-x max-w-3xl">
          <ol className="space-y-4">
            {SECTIONS.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-ink-200 bg-white p-6 shadow-sm">
                <h2 className="flex items-center gap-3 font-display text-xl font-bold text-ink-900">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-blush-100 text-sm font-bold text-blush-700">
                    {i + 1}
                  </span>
                  {s.title}
                </h2>
                <p className="mt-3 pl-11 text-sm leading-relaxed text-ink-700">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
