"use client";

import { useState } from "react";
import { useCart, formatBDT } from "@/components/CartContext";
import { useI18n, bnDigits } from "@/lib/i18n";
import type { Product } from "@/lib/data";

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${rating} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg
          key={i}
          width="13" height="13" viewBox="0 0 24 24"
          fill={i < Math.round(rating) ? "currentColor" : "none"}
          stroke="currentColor" strokeWidth="1.5"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const { add, lastAdded } = useCart();
  const { t, lang } = useI18n();
  const [added, setAdded] = useState(false);
  const fromPrice = product.tiers[0].price;
  const isJustAdded = lastAdded === product.id;

  const handleAdd = () => {
    add(product, product.moq);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-ink-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-blush-200 hover:shadow-card">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-blush-50">
        <img
          src={product.image}
          alt={product.title[lang]}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute left-3 top-3 chip bg-white/95 text-blush-700 shadow-sm backdrop-blur">
            {product.badge[lang]}
          </span>
        )}
        <span className="absolute right-3 top-3 chip bg-blush-600 text-white shadow-sm">
          {t("prod.moq")} {bnDigits(product.moq, lang)} {t("prod.pcs")}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-blush-500">
            {product.category[lang]}
          </span>
          <div className="flex items-center gap-1">
            <Stars rating={product.rating} />
            <span className="text-[11px] font-semibold text-ink-700">({product.reviews})</span>
          </div>
        </div>

        <h3 className="mt-1.5 line-clamp-1 font-display text-lg font-bold text-ink-900">
          {product.title[lang]}
        </h3>
        <p className="text-xs text-ink-700">SKU: {product.sku}</p>

        {/* Tiered pricing */}
        <div className="mt-3 space-y-1.5 rounded-2xl bg-blush-50/70 p-3 ring-1 ring-blush-100">
          <p className="text-[10px] font-bold uppercase tracking-widest text-blush-600">
            {t("prod.tiered")}
          </p>
          {product.tiers.map((ti, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <span className="font-medium text-ink-700">{ti.label[lang]}:</span>
              <span className="font-bold text-ink-900">
                {formatBDT(ti.price)}
                <span className="font-medium text-ink-700">{t("prod.perPc")}</span>
              </span>
            </div>
          ))}
        </div>

        {/* Price + CTA */}
        <div className="mt-4 flex items-end justify-between gap-3 pt-1">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-700">{t("prod.from")}</p>
            <p className="font-display text-2xl font-bold text-blush-700">
              {formatBDT(fromPrice)}
              <span className="text-xs font-medium text-ink-700">{t("prod.perPc")}</span>
            </p>
          </div>
          <button
            onClick={handleAdd}
            className={`btn px-4 py-2.5 text-xs ${
              added || isJustAdded
                ? "bg-green-600 text-white"
                : "bg-ink-900 text-white hover:bg-blush-600"
            }`}
            aria-label={`Quick add ${product.title[lang]} to cart`}
          >
            {added || isJustAdded ? (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {t("prod.added")}
              </>
            ) : (
              <>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                {t("prod.quickAdd")}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
