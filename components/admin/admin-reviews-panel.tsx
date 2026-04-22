"use client"

import { useMemo, useState } from "react"
import useSWR from "swr"
import { Check, X, Trash2, MessageSquare, Loader2, Reply } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { StarRating } from "@/components/reviews/star-rating"
import { toast } from "sonner"
import type { Review } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  })
}

type Filter = "all" | "pending" | "approved" | "rejected"

export function AdminReviewsPanel() {
  const { data, mutate, isLoading } = useSWR<Review[]>(
    "/api/reviews?scope=all",
    fetcher,
    { refreshInterval: 10000 },
  )
  const [filter, setFilter] = useState<Filter>("pending")
  const [busy, setBusy] = useState<string | null>(null)
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({})

  const reviews = data || []
  const counts = {
    all: reviews.length,
    pending: reviews.filter((r) => r.status === "pending").length,
    approved: reviews.filter((r) => r.status === "approved").length,
    rejected: reviews.filter((r) => r.status === "rejected").length,
  }

  const filtered = useMemo(
    () => filter === "all" ? reviews : reviews.filter((r) => r.status === filter),
    [reviews, filter],
  )

  async function updateReview(id: string, patch: Partial<Review>) {
    setBusy(id)
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      })
      if (!res.ok) throw new Error()
      await mutate()
      toast.success("Review updated")
    } catch {
      toast.error("Could not update review")
    } finally {
      setBusy(null)
    }
  }

  async function deleteReview(id: string) {
    if (!confirm("Delete this review permanently?")) return
    setBusy(id)
    try {
      const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      await mutate()
      toast.success("Review deleted")
    } catch {
      toast.error("Could not delete")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(["pending", "approved", "rejected", "all"] as Filter[]).map((f) => (
          <Button
            key={f}
            onClick={() => setFilter(f)}
            variant="outline"
            className={cn(
              "rounded-full h-9 px-4 border-border capitalize",
              filter === f &&
                "bg-[var(--maroon)] text-[var(--gold)] border-[var(--maroon)] hover:bg-[var(--maroon-dark)] hover:text-[var(--gold)]",
            )}
          >
            {f} ({counts[f]})
          </Button>
        ))}
      </div>

      {isLoading && !data && (
        <div className="rounded-xl bg-white border border-border p-10 text-center text-ink-muted flex items-center justify-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading reviews...
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="rounded-xl bg-white border border-border p-10 text-center text-ink-muted">
          No reviews in this view.
        </div>
      )}

      <div className="grid gap-4">
        {filtered.map((r) => (
          <article
            key={r.id}
            className={cn(
              "rounded-xl bg-white border p-5 card-soft transition",
              r.status === "pending" ? "border-[var(--gold)]/60 ring-1 ring-[var(--gold)]/30" : "border-border",
            )}
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <StarRating value={r.rating} readOnly size={16} />
                  <span className="font-semibold text-[var(--maroon)]">{r.name}</span>
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize",
                    r.status === "approved" && "bg-green-100 text-green-800",
                    r.status === "pending" && "bg-yellow-100 text-yellow-800",
                    r.status === "rejected" && "bg-gray-100 text-gray-700",
                  )}>
                    {r.status}
                  </span>
                </div>
                <div className="text-xs text-ink-muted mt-1">
                  {r.eventType ? `${r.eventType} · ` : ""}{fmtDate(r.createdAt)}
                  {r.email ? ` · ${r.email}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {r.status !== "approved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === r.id}
                    onClick={() => updateReview(r.id, { status: "approved" })}
                    className="h-8 rounded-full border-green-600 text-green-700 hover:bg-green-600 hover:text-white"
                  >
                    <Check className="h-3.5 w-3.5 mr-1" /> Approve
                  </Button>
                )}
                {r.status !== "rejected" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === r.id}
                    onClick={() => updateReview(r.id, { status: "rejected" })}
                    className="h-8 rounded-full border-amber-300 text-amber-700 hover:bg-amber-600 hover:text-white hover:border-amber-600"
                  >
                    <X className="h-3.5 w-3.5 mr-1" /> Reject
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy === r.id}
                  onClick={() => deleteReview(r.id)}
                  className="h-8 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <p className="mt-3 text-ink leading-relaxed">&ldquo;{r.body}&rdquo;</p>

            {r.adminReply && (
              <div className="mt-3 rounded-lg bg-[var(--cream)] border border-[var(--gold)]/40 p-3 text-sm">
                <div className="text-xs font-semibold uppercase tracking-wider text-[var(--maroon)] mb-1">
                  Current reply
                </div>
                <p className="text-ink leading-relaxed">{r.adminReply}</p>
              </div>
            )}

            <div className="mt-4 flex items-start gap-2">
              <MessageSquare className="h-4 w-4 text-[var(--maroon)] flex-shrink-0 mt-2" />
              <div className="flex-1">
                <Textarea
                  rows={2}
                  value={replyDraft[r.id] ?? r.adminReply ?? ""}
                  onChange={(e) =>
                    setReplyDraft((d) => ({ ...d, [r.id]: e.target.value }))
                  }
                  placeholder="Reply publicly to this review..."
                  className="text-sm"
                />
              </div>
              <Button
                size="sm"
                disabled={busy === r.id}
                onClick={() =>
                  updateReview(r.id, {
                    adminReply: (replyDraft[r.id] ?? r.adminReply ?? "").trim(),
                  })
                }
                className="h-10 rounded-full bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)]"
              >
                <Reply className="h-3.5 w-3.5 mr-1" />
                Save reply
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
