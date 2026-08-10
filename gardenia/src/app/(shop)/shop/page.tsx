"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS } from "@/lib/data";

const CATS = ["All", "Apparel", "Cosmetics", "Jewelry", "Bags & Shoes"];

export default function ShopPage() {
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("featured");

  const products = useMemo(() => {
    let list = cat === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat);
    list = [...list].sort((a, b) => {
      if (sort === "price-low") return a.tiers[0].price - b.tiers[0].price;
      if (sort === "price-high") return b.tiers[0].price - a.tiers[0].price;
      if (sort === "rating") return b.rating - a.rating;
      return 0;
    });
    return list;
  }, [cat, sort]);

  return (
    <>
      <section className="relative overflow-hidden border-b border-blush-100 bg-gradient-to-br from-blush-50 via-white to-lavender-50 py-12 sm:py-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-blush-200/50 blur-3xl" aria-hidden="true" />
        <div className="container-x relative">
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">
            Wholesale Catalog
          </h1>
          <p className="mt-3 max-w-2xl text-ink-700">
            Browse our full range of premium ladies&apos; products with clear MOQs and transparent
            tiered wholesale pricing.
          </p>
        </div>
      </section>

      <section className="py-10">
        <div className="container-x">
          {/* Filters */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {CATS.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    cat === c
                      ? "bg-blush-600 text-white shadow-soft"
                      : "border border-ink-200 bg-white text-ink-800 hover:border-blush-300 hover:text-blush-700"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-ink-700">
              Sort by
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-900 outline-none focus:border-blush-400 focus:ring-4 focus:ring-blush-100"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>

          {/* Grid */}
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>

          {products.length === 0 && (
            <p className="mt-12 text-center text-ink-700">No products found in this category.</p>
          )}
        </div>
      </section>
    </>
  );
}
