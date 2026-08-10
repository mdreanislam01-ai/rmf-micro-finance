import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/data";

export default function FeaturedProducts() {
  return (
    <section id="featured" className="relative py-16 sm:py-20">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-blush-50/60 to-white" aria-hidden="true" />
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">Featured Wholesale</span>
            <h2 className="section-title mt-4">Trending Bulk Products</h2>
            <p className="mt-3 max-w-2xl text-ink-700">
              Hand-picked bestsellers with clear MOQs and volume pricing — add multiples to instantly
              unlock lower per-piece rates.
            </p>
          </div>
          <Link
            href="/shop"
            className="btn-outline shrink-0"
          >
            View all products
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
          {PRODUCTS.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </section>
  );
}
