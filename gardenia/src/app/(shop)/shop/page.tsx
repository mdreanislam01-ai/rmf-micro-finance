"use client";

import { useMemo, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { PRODUCTS, CATEGORIES } from "@/lib/data";
import { useI18n } from "@/lib/i18n";

export default function ShopPage() {
  const { t, lang } = useI18n();
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("featured");

  const tabs = [{ id: "all", label: t("common.all") }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.name[lang] }))];

  const products = useMemo(() => {
    let list = cat === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.categoryId === cat);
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
          <h1 className="font-display text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl">{t("shop.title")}</h1>
          <p className="mt-3 max-w-2xl text-ink-700">{t("shop.sub")}</p>
        </div>
      </section>

      <section className="py-10">
        <div className="container-x">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {tabs.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCat(c.id)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                    cat === c.id ? "bg-blush-600 text-white shadow-soft" : "border border-ink-200 bg-white text-ink-800 hover:border-blush-300 hover:text-blush-700"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-ink-700">
              {t("shop.sortBy")}
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-semibold text-ink-900 outline-none focus:border-blush-400 focus:ring-4 focus:ring-blush-100">
                <option value="featured">{t("shop.featured")}</option>
                <option value="price-low">{t("shop.priceLow")}</option>
                <option value="price-high">{t("shop.priceHigh")}</option>
                <option value="rating">{t("shop.rating")}</option>
              </select>
            </label>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p) => (<ProductCard key={p.id} product={p} />))}
          </div>

          {products.length === 0 && <p className="mt-12 text-center text-ink-700">{t("shop.noProducts")}</p>}
        </div>
      </section>
    </>
  );
}
