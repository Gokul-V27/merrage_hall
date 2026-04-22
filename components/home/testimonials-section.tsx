"use client"

import Link from "next/link"
import useSWR from "swr"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ReviewCard } from "@/components/reviews/review-card"
import { StarRating } from "@/components/reviews/star-rating"
import type { Review } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function TestimonialsSection() {
  const { data } = useSWR<Review[]>("/api/reviews", fetcher, {
    fallbackData: [],
    revalidateOnFocus: false,
  })
  const reviews = (data || []).slice(0, 3)
  const count = data?.length || 0
  const avg = count === 0
    ? 0
    : (data || []).reduce((sum, r) => sum + r.rating, 0) / count

  return (
    <section className="mx-auto max-w-7xl px-4 md:px-8 py-20">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
          Love Letters
        </span>
        <h2 className="mt-3 font-serif text-3xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
          Words from our families
        </h2>
        {count > 0 && (
          <div className="mt-4 inline-flex items-center gap-3 rounded-full bg-white border border-[var(--gold)]/40 px-4 py-2 card-soft">
            <StarRating value={avg} readOnly size={16} />
            <span className="text-sm font-semibold text-[var(--maroon)]">
              {avg.toFixed(1)} · {count} review{count === 1 ? "" : "s"}
            </span>
          </div>
        )}
      </div>

      {reviews.length > 0 ? (
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      ) : (
        <div className="mt-14 rounded-2xl bg-white border border-border p-10 text-center text-ink-muted">
          Be the first to share your experience with us.
        </div>
      )}

      <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          asChild
          variant="outline"
          className="rounded-full h-11 px-6 border-[var(--maroon)] text-[var(--maroon)] hover:bg-[var(--maroon)] hover:text-[var(--gold)]"
        >
          <Link href="/reviews">
            Read all reviews
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
        <Button
          asChild
          className="rounded-full h-11 px-6 bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] font-semibold"
        >
          <Link href="/reviews#write">Write a review</Link>
        </Button>
      </div>
    </section>
  )
}
