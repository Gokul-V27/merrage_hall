import Link from "next/link"
import { Check, Crown, CalendarRange } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  DAY_ONE_PRICE,
  DAY_TWO_PRICE,
  ADDITIONAL_DAY_PRICE,
  formatINR,
} from "@/lib/pricing"

const PLANS = [
  {
    name: "Single Day",
    days: 1,
    price: formatINR(DAY_ONE_PRICE),
    period: "/ 1 day",
    description: "Perfect for a single ceremony, reception or meeting.",
    features: [
      "Full hall access (10 hrs)",
      "Basic lighting included",
      "On-site parking for guests",
      "Bridal / green room access",
      "Essential furniture & seating",
    ],
    highlight: false,
  },
  {
    name: "Two Days",
    days: 2,
    price: formatINR(DAY_TWO_PRICE),
    period: "/ 2 days",
    description: "Our best-value package for full wedding celebrations.",
    features: [
      "Everything in Single Day",
      "Priority decoration support",
      "Complimentary sound system",
      "Dedicated event coordinator",
      "Flexible setup & teardown times",
      `Save ${formatINR(DAY_ONE_PRICE * 2 - DAY_TWO_PRICE)} vs. two single days`,
    ],
    highlight: true,
  },
  {
    name: "Extended (3+ days)",
    days: 3,
    price: formatINR(ADDITIONAL_DAY_PRICE),
    period: "/ extra day",
    description: "For multi-day weddings, conferences & exhibitions.",
    features: [
      "Everything in Two Days",
      `Two-day base + ${formatINR(ADDITIONAL_DAY_PRICE)} per additional day`,
      "Up to 14 consecutive days",
      "Repeat and long-term discount options",
      "On-site storage between days",
      "Concierge for bulk guest logistics",
    ],
    highlight: false,
  },
]

export function PricingSection() {
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-4 md:px-8 py-20">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
          Simple Pricing
        </span>
        <h2 className="mt-3 font-serif text-3xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
          Transparent rates, flexible durations
        </h2>
        <p className="mt-4 text-ink-muted text-pretty">
          From a single ceremony to a two-week exhibition — pick exactly the number of days you need.
          Additional services are priced upfront with no hidden fees.
        </p>
      </div>

      <div className="mt-14 grid gap-8 md:grid-cols-3 max-w-6xl mx-auto">
        {PLANS.map((p) => (
          <div
            key={p.name}
            className={cn(
              "relative rounded-2xl bg-white border p-8 flex flex-col card-soft",
              p.highlight
                ? "border-[var(--maroon)] ring-4 ring-[var(--maroon)]/10"
                : "border-border",
            )}
          >
            {p.highlight && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold)] text-[var(--maroon-dark)] px-4 py-1.5 text-xs font-bold shadow-md">
                  <Crown className="h-3.5 w-3.5" />
                  BEST VALUE
                </div>
              </div>
            )}

            <h3 className="font-serif text-2xl font-bold text-[var(--maroon)]">{p.name}</h3>
            <p className="mt-1 text-sm text-ink-muted">{p.description}</p>

            <div className="mt-6 flex items-baseline gap-2">
              <span className="font-serif text-4xl font-bold text-[var(--maroon)]">{p.price}</span>
              <span className="text-sm text-ink-muted">{p.period}</span>
            </div>

            <ul className="mt-8 space-y-3 flex-1">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <span
                    className={cn(
                      "h-5 w-5 flex-shrink-0 rounded-full flex items-center justify-center",
                      p.highlight
                        ? "bg-[var(--gold)] text-white"
                        : "bg-[var(--cream-dark)] text-[var(--maroon)]",
                    )}
                  >
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span className="text-ink">{f}</span>
                </li>
              ))}
            </ul>

            <Button
              asChild
              className={cn(
                "mt-8 rounded-full h-11 font-semibold",
                p.highlight
                  ? "bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)]"
                  : "bg-white border-2 border-[var(--maroon)] text-[var(--maroon)] hover:bg-[var(--maroon)] hover:text-[var(--gold)]",
              )}
            >
              <Link href={`/booking?days=${p.days}`}>Book Now</Link>
            </Button>
          </div>
        ))}
      </div>

      <div className="mt-10 mx-auto max-w-3xl rounded-2xl bg-[var(--cream)] border border-[var(--gold)]/40 p-5 flex items-start gap-4">
        <CalendarRange className="h-6 w-6 text-[var(--maroon)] flex-shrink-0 mt-1" />
        <div className="text-sm text-ink">
          <span className="font-semibold text-[var(--maroon)]">Planning a long-term reservation?</span>{" "}
          Book up to 14 consecutive days online — or{" "}
          <Link href="/contact" className="text-[var(--maroon)] font-semibold underline">
            message our team
          </Link>{" "}
          for bespoke quotes on exhibitions, film shoots and recurring meetings.
        </div>
      </div>
    </section>
  )
}
