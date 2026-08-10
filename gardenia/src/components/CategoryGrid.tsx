import Link from "next/link";
import { CATEGORIES } from "@/lib/data";

export default function CategoryGrid() {
  return (
    <section id="categories" className="bg-white py-16 sm:py-20">
      <div className="container-x">
        <div className="flex flex-col items-center text-center">
          <span className="eyebrow">Shop by Category</span>
          <h2 className="section-title mt-4">Curated for Bulk Buyers</h2>
          <p className="mt-3 max-w-2xl text-ink-700">
            Four hand-picked wholesale categories — everything a ladies&apos; fashion store needs to
            stock its shelves, all in one place.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat.id}
              href={cat.href}
              className="group relative overflow-hidden rounded-3xl bg-blush-50 card-hover"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="aspect-[4/5] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/75 via-ink-900/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <h3 className="font-display text-xl font-bold text-white sm:text-2xl">{cat.name}</h3>
                <p className="mt-0.5 text-xs text-white/80 sm:text-sm">{cat.blurb}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="chip bg-white/15 text-white backdrop-blur">
                    {cat.count} items
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-blush-600 shadow-sm transition-transform group-hover:translate-x-1">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
