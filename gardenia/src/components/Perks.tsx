import { PERKS, STATS } from "@/lib/data";

export default function Perks() {
  return (
    <section className="bg-white py-14">
      <div className="container-x">
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {PERKS.map((p) => (
            <div
              key={p.title}
              className="rounded-3xl border border-ink-200 bg-blush-50/40 p-5 transition hover:border-blush-200 hover:bg-blush-50"
            >
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-2xl shadow-sm ring-1 ring-blush-100">
                {p.icon}
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-ink-900">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-700">{p.text}</p>
            </div>
          ))}
        </div>

        {/* Stats band */}
        <div className="mt-10 overflow-hidden rounded-3xl bg-gradient-to-r from-blush-600 via-blush-500 to-peach-500 p-8 text-white shadow-soft sm:p-10">
          <div className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-display text-4xl font-bold sm:text-5xl">{s.value}</p>
                <p className="mt-1 text-sm font-medium text-white/85">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
