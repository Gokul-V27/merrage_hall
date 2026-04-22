"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ChatbotWidget } from "@/components/chatbot-widget"
import { ReviewCard } from "@/components/reviews/review-card"
import { ReviewForm } from "@/components/reviews/review-form"
import { ReviewsSummary } from "@/components/reviews/reviews-summary"
import { StarRating } from "@/components/reviews/star-rating"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Review } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function ReviewsPage() {
  const { data, mutate, isLoading } = useSWR<Review[]>("/api/reviews", fetcher, {
    fallbackData: [],
  })
  const reviews = data || []
  const [filter, setFilter] = useState<number | "all">("all")

  const filtered = useMemo(
    () =>
      filter === "all" ? reviews : reviews.filter((r) => r.rating === filter),
    [reviews, filter],
  )

  return (
    <>
      <Navbar />
      <main className="bg-[var(--cream)] min-h-screen">
        {/* Hero */}
        <section className="bg-[var(--maroon)] text-white py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-4 md:px-8 text-center">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
              Real families, real words
            </span>
            <h1 className="mt-3 font-serif text-4xl md:text-6xl font-bold text-balance">
              Reviews &amp; testimonials
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-white/80 text-pretty">
              Read what our couples, families and corporate guests have shared about their celebrations at the hall. And if you&apos;ve hosted an event with us, we&apos;d love to hear from you.
            </p>
          </div>
        </section>

        {/* Summary + filters */}
        <section className="mx-auto max-w-7xl px-4 md:px-8 py-10 md:py-14">
          <ReviewsSummary reviews={reviews} />

          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-ink-muted mr-2">Filter:</span>
            <Button
              variant="outline"
              onClick={() => setFilter("all")}
              className={cn(
                "rounded-full h-9 px-4 border-border",
                filter === "all" &&
                  "bg-[var(--maroon)] text-[var(--gold)] border-[var(--maroon)] hover:bg-[var(--maroon-dark)] hover:text-[var(--gold)]",
              )}
            >
              All ({reviews.length})
            </Button>
            {[5, 4, 3, 2, 1].map((n) => {
              const count = reviews.filter((r) => r.rating === n).length
              if (count === 0) return null
              return (
                <Button
                  key={n}
                  variant="outline"
                  onClick={() => setFilter(n)}
                  className={cn(
                    "rounded-full h-9 px-4 border-border gap-2",
                    filter === n &&
                      "bg-[var(--maroon)] text-[var(--gold)] border-[var(--maroon)] hover:bg-[var(--maroon-dark)] hover:text-[var(--gold)]",
                  )}
                >
                  <StarRating value={n} readOnly size={14} />
                  <span>({count})</span>
                </Button>
              )
            })}
          </div>

          {/* List */}
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isLoading && reviews.length === 0 && (
              <div className="col-span-full rounded-2xl bg-white border border-border p-10 text-center text-ink-muted">
                Loading reviews...
              </div>
            )}
            {!isLoading && filtered.length === 0 && (
              <div className="col-span-full rounded-2xl bg-white border border-border p-10 text-center text-ink-muted">
                No reviews match this filter yet.
              </div>
            )}
            {filtered.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        </section>

        {/* Write a review */}
        <section className="mx-auto max-w-3xl px-4 md:px-8 pb-20">
          <div className="text-center mb-8">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
              Your turn
            </span>
            <h2 className="mt-2 font-serif text-3xl md:text-4xl font-bold text-[var(--maroon)]">
              Share your experience
            </h2>
          </div>
          <ReviewForm onSubmitted={() => mutate()} />
        </section>
      </main>
      <Footer />
      <ChatbotWidget />
    </>
  )
}
