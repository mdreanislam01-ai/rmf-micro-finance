import PageHero from "@/components/PageHero";
import { STATS } from "@/lib/data";

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Us"
        title="The Story of Gardenia"
        subtitle="Empowering retailers across Bangladesh with premium ladies' products at honest wholesale prices."
      />
      <section className="py-14">
        <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="eyebrow">Who we are</span>
            <h2 className="section-title mt-4">Built for retailers, trusted by thousands</h2>
            <p className="mt-4 text-ink-700 leading-relaxed">
              Gardenia began with a simple idea: every boutique and store in Bangladesh deserves
              access to premium, on-trend ladies&apos; fashion without the markup of middlemen. Today
              we are a dedicated B2B wholesale marketplace connecting verified retailers with
              quality apparel, cosmetics, jewelry, bags and shoes.
            </p>
            <p className="mt-3 text-ink-700 leading-relaxed">
              From our Dhaka warehouse we quality-check every batch, offer transparent tiered
              pricing with low MOQs, and deliver to all 64 districts — so you can focus on growing
              your business.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {STATS.map((s) => (
                <div key={s.label} className="rounded-2xl bg-blush-50 p-4 text-center ring-1 ring-blush-100">
                  <p className="font-display text-2xl font-bold text-blush-700">{s.value}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-ink-700">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="overflow-hidden rounded-[2rem] border-4 border-white shadow-card">
            <img src="/gardenia/hero.jpg" alt="Gardenia wholesale collection" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </>
  );
}
