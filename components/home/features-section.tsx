import {
  Snowflake,
  UtensilsCrossed,
  Car,
  Sparkles,
  Flower2,
  Music,
} from "lucide-react"

const FEATURES = [
  {
    icon: Snowflake,
    title: "Air-conditioned Hall",
    desc: "Whisper-quiet climate control keeps every guest comfortable through long ceremonies.",
  },
  {
    icon: UtensilsCrossed,
    title: "Catering Services",
    desc: "Trusted in-house and partner caterers offering authentic South Indian, North Indian, and custom menus.",
  },
  {
    icon: Car,
    title: "Ample Parking",
    desc: "Spacious on-site parking for over 150 vehicles, with dedicated valet support.",
  },
  {
    icon: Sparkles,
    title: "Bridal Room Included",
    desc: "A private, beautifully appointed suite for the bride and family to freshen up and relax.",
  },
  {
    icon: Flower2,
    title: "Decoration Support",
    desc: "From traditional floral mandaps to modern minimalist themes — we coordinate it all.",
  },
  {
    icon: Music,
    title: "Sound & Lighting",
    desc: "Professional-grade audio, stage lighting, and microphones included in every booking.",
  },
]

export function FeaturesSection() {
  return (
    <section className="bg-white border-y border-border">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
            What We Offer
          </span>
          <h2 className="mt-3 font-serif text-3xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
            Everything for a perfect celebration
          </h2>
          <p className="mt-4 text-ink-muted text-pretty">
            Every booking includes thoughtful amenities so you can focus on what matters most — being present with loved ones.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="card-soft group rounded-xl bg-[var(--cream)] border border-border p-6"
            >
              <div className="h-12 w-12 rounded-full bg-white border border-[var(--gold)]/40 text-[var(--gold)] flex items-center justify-center group-hover:bg-[var(--gold)] group-hover:text-white transition">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 font-serif text-xl font-bold text-[var(--maroon)]">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
