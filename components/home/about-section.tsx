import { Users, Calendar, Award } from "lucide-react"
import { HALL_INFO } from "@/lib/pricing"

const STATS = [
  { icon: Users, label: "Capacity", value: "500", sub: "Guests" },
  { icon: Calendar, label: "Est. Since", value: `${HALL_INFO.establishedYear}`, sub: "Years of trust" },
  { icon: Award, label: "Events Hosted", value: "2000+", sub: "Happy families" },
]

export function AboutSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 md:px-8 py-20">
      <div className="grid gap-12 md:grid-cols-2 items-center">
        <div>
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
            About Our Hall
          </span>
          <h2 className="mt-3 font-serif text-3xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
            A setting as timeless as your union
          </h2>
          <p className="mt-6 text-base md:text-lg text-ink-muted leading-relaxed text-pretty">
            Nestled in the heart of {HALL_INFO.city}, {HALL_INFO.name} has been home to over two thousand joyful celebrations. Our spacious, air-conditioned hall accommodates up to 500 guests and offers a warm, elegant atmosphere for weddings, receptions, and every sacred ritual.
          </p>
          <p className="mt-4 text-base md:text-lg text-ink-muted leading-relaxed text-pretty">
            From the floral mandap to the dining arrangements, every detail is crafted with care — so your family can focus on the memories, not the logistics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-4">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="card-soft rounded-xl bg-white border border-border p-6 flex items-center gap-5"
            >
              <div className="h-14 w-14 flex-shrink-0 rounded-full bg-[var(--cream-dark)] text-[var(--maroon)] flex items-center justify-center">
                <s.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  {s.label}
                </div>
                <div className="font-serif text-4xl font-bold text-[var(--maroon)]">{s.value}</div>
                <div className="text-xs text-ink-muted">{s.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
