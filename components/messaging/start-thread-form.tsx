"use client"

import { useState } from "react"
import { Loader2, Send } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import type { MessageThread } from "@/lib/types"

export function StartThreadForm({
  onCreated,
  presetSubject,
}: {
  onCreated: (thread: MessageThread) => void
  presetSubject?: string
}) {
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: presetSubject || "",
    eventDate: "",
    durationDays: "",
    initialText: "",
  })
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.initialText.trim()) {
      toast.error("Please tell us your name and your message")
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          durationDays: form.durationDays ? Number(form.durationDays) : undefined,
          subject: form.subject.trim() || "New enquiry",
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed")
      onCreated(data)
      toast.success("Message sent — we will reply shortly")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white border border-border p-6 md:p-8 card-soft space-y-5"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Your name *</Label>
          <Input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Full name"
            className="mt-1.5"
            maxLength={80}
          />
        </div>
        <div>
          <Label>Phone (optional)</Label>
          <Input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
            placeholder="10-digit mobile"
            className="mt-1.5"
            maxLength={12}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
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
        <div>
          <Label>Subject</Label>
          <Input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g. Wedding on 12 Dec"
            className="mt-1.5"
            maxLength={120}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Tentative date (optional)</Label>
          <Input
            type="date"
            min={new Date().toISOString().slice(0, 10)}
            value={form.eventDate}
            onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label>Expected duration (days, optional)</Label>
          <Input
            type="number"
            min={1}
            max={30}
            value={form.durationDays}
            onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
            placeholder="e.g. 3"
            className="mt-1.5"
          />
        </div>
      </div>

      <div>
        <Label>Your message *</Label>
        <Textarea
          required
          rows={5}
          value={form.initialText}
          onChange={(e) => setForm({ ...form, initialText: e.target.value })}
          placeholder="Tell us about your event — guest count, preferences, anything we should know..."
          className="mt-1.5"
          maxLength={2000}
        />
        <p className="mt-1 text-xs text-ink-muted">
          {form.initialText.length}/2000 · we reply within 2 hours during business hours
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
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4 mr-2" />
            Start conversation
          </>
        )}
      </Button>
    </form>
  )
}
