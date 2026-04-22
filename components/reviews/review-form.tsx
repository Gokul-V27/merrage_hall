"use client"

import { useState } from "react"
import { Loader2, CheckCircle2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { StarRating } from "./star-rating"
import { toast } from "sonner"

const EVENT_TYPES = [
  "Wedding Ceremony",
  "Reception",
  "Engagement",
  "Birthday",
  "Corporate Event",
  "Meeting",
  "Other",
]

export function ReviewForm({ onSubmitted }: { onSubmitted?: () => void }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    rating: 5,
    eventType: "Wedding Ceremony",
    eventDate: "",
    body: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.body.trim()) {
      toast.error("Please fill in your name and review")
      return
    }
    if (form.body.trim().length < 20) {
      toast.error("Please write at least 20 characters")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || "Failed to submit")
      }
      setDone(true)
      onSubmitted?.()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white border border-[var(--gold)]/40 p-10 text-center card-soft animate-scale-in">
        <div className="mx-auto h-16 w-16 rounded-full bg-[var(--gold)] text-white flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="mt-5 font-serif text-2xl font-bold text-[var(--maroon)]">
          Thank you for your review!
        </h3>
        <p className="mt-2 text-ink-muted text-sm max-w-sm mx-auto text-pretty">
          Your review has been submitted and will appear once our team approves it.
        </p>
        <Button
          className="mt-6 rounded-full bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)]"
          onClick={() => {
            setDone(false)
            setForm({ name: "", email: "", rating: 5, eventType: "Wedding Ceremony", eventDate: "", body: "" })
          }}
        >
          Write another review
        </Button>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-border p-6 md:p-8 card-soft space-y-5"
    >
      <div>
        <Label className="mb-2 block">Your rating *</Label>
        <StarRating
          value={form.rating}
          onChange={(n) => setForm({ ...form, rating: n })}
          size={28}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Full name *</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
            className="mt-1.5"
            maxLength={80}
          />
        </div>
        <div>
          <Label>Email (optional)</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@example.com"
            className="mt-1.5"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Event type</Label>
          <Select
            value={form.eventType}
            onValueChange={(v) => setForm({ ...form, eventType: v })}
          >
            <SelectTrigger className="mt-1.5 w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVENT_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Event date (optional)</Label>
          <Input
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            className="mt-1.5"
          />
        </div>
      </div>

      <div>
        <Label>Your review *</Label>
        <Textarea
          required
          rows={5}
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          placeholder="Tell other families about your experience at our hall..."
          className="mt-1.5"
          maxLength={2000}
        />
        <p className="mt-1 text-xs text-ink-muted">
          {form.body.length}/2000 characters · reviews are moderated before appearing publicly
        </p>
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full rounded-full h-12 bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] font-semibold"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Review"
        )}
      </Button>
    </form>
  )
}
