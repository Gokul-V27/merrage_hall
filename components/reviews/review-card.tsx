import { Quote } from "lucide-react"
import { StarRating } from "./star-rating"
import type { Review } from "@/lib/types"

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="card-soft relative rounded-2xl bg-white border border-border p-6 md:p-7 flex flex-col">
      <Quote className="h-8 w-8 text-[var(--gold)]/40" fill="currentColor" />
      <p className="mt-3 text-ink leading-relaxed flex-1">&ldquo;{review.body}&rdquo;</p>

      {review.adminReply && (
        <div className="mt-4 rounded-lg bg-[var(--cream)] border border-[var(--gold)]/30 p-3 text-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--maroon)] mb-1">
            Reply from the hall
          </div>
          <p className="text-ink-muted leading-relaxed">{review.adminReply}</p>
        </div>
      )}

      <div className="mt-6 pt-5 border-t border-border flex items-center justify-between gap-4">
        <div>
          <StarRating value={review.rating} readOnly size={16} />
          <div className="mt-1 font-semibold text-[var(--maroon)]">{review.name}</div>
          <div className="text-xs text-ink-muted">
            {review.eventType ? `${review.eventType} · ` : ""}
            {formatDate(review.createdAt)}
          </div>
        </div>
      </div>
    </article>
  )
}
