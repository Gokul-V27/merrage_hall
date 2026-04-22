import { StarRating } from "./star-rating"
import type { Review } from "@/lib/types"

export function ReviewsSummary({ reviews }: { reviews: Review[] }) {
  const count = reviews.length
  const avg = count === 0
    ? 0
    : reviews.reduce((sum, r) => sum + r.rating, 0) / count

  const buckets = [5, 4, 3, 2, 1].map((n) => ({
    stars: n,
    count: reviews.filter((r) => r.rating === n).length,
    pct: count === 0 ? 0 : (reviews.filter((r) => r.rating === n).length / count) * 100,
  }))

  return (
    <div className="rounded-2xl bg-white border border-border p-6 md:p-8 card-soft">
      <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
        <div className="text-center md:text-left md:border-r md:border-border md:pr-8">
          <div className="font-serif text-5xl md:text-6xl font-bold text-[var(--maroon)]">
            {avg.toFixed(1)}
          </div>
          <div className="mt-2 flex justify-center md:justify-start">
            <StarRating value={avg} readOnly size={18} />
          </div>
          <div className="mt-2 text-xs text-ink-muted">
            Based on {count} verified review{count === 1 ? "" : "s"}
          </div>
        </div>

        <div className="space-y-2">
          {buckets.map((b) => (
            <div key={b.stars} className="flex items-center gap-3 text-sm">
              <span className="w-8 text-ink-muted">{b.stars}★</span>
              <div className="flex-1 h-2 rounded-full bg-[var(--cream)] overflow-hidden">
                <div
                  className="h-full bg-[var(--gold)] transition-all"
                  style={{ width: `${b.pct}%` }}
                />
              </div>
              <span className="w-10 text-right text-ink-muted tabular-nums">{b.count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
