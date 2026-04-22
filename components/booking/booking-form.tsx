"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import useSWR from "swr"
import { CheckCircle2, Loader2, Minus, Plus, MessageSquare } from "lucide-react"
import { AvailabilityCalendar } from "@/components/booking/availability-calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import {
  SERVICE_ADDONS,
  MAX_BOOKING_DAYS,
  calculatePrice,
  formatINR,
} from "@/lib/pricing"
import { toast } from "sonner"

const EVENT_CATEGORIES = [
  { value: "Wedding Ceremony", suggestedDays: 1 },
  { value: "Reception", suggestedDays: 1 },
  { value: "Engagement", suggestedDays: 1 },
  { value: "Multi-day Wedding", suggestedDays: 3 },
  { value: "Birthday", suggestedDays: 1 },
  { value: "Corporate Event", suggestedDays: 1 },
  { value: "Business Meeting", suggestedDays: 1 },
  { value: "Conference / Workshop", suggestedDays: 2 },
  { value: "Exhibition", suggestedDays: 5 },
  { value: "Other", suggestedDays: 1 },
]

const SERVICES = Object.keys(SERVICE_ADDONS)

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function fmtRange(startISO: string, days: number) {
  if (!startISO) return ""
  const start = new Date(startISO + "T00:00:00")
  const end = new Date(start)
  end.setDate(start.getDate() + days - 1)
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }
  if (days <= 1) return start.toLocaleDateString("en-IN", opts)
  return `${start.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${end.toLocaleDateString("en-IN", opts)}`
}

export function BookingForm() {
  const params = useSearchParams()
  const initialDays = (() => {
    const n = Number(params.get("days") || "1")
    return Number.isFinite(n) ? Math.min(MAX_BOOKING_DAYS, Math.max(1, Math.floor(n))) : 1
  })()

  const { data: availability } = useSWR<{ bookedDates: string[] }>(
    "/api/availability",
    fetcher,
    { fallbackData: { bookedDates: [] }, refreshInterval: 15000 },
  )
  const bookedDates = availability?.bookedDates || []

  const [form, setForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    sameAsPhone: true,
    email: "",
    eventType: "Wedding Ceremony",
    eventDate: "",
    days: initialDays,
    guestCount: 100,
    services: [] as string[],
    specialRequests: "",
  })
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<{ name: string; bookingId: string } | null>(null)

  useEffect(() => {
    if (form.sameAsPhone) setForm((f) => ({ ...f, whatsapp: f.phone }))
  }, [form.phone, form.sameAsPhone])

  const price = useMemo(
    () => calculatePrice(form.days, form.services),
    [form.days, form.services],
  )

  function toggleService(s: string) {
    setForm((f) => ({
      ...f,
      services: f.services.includes(s)
        ? f.services.filter((x) => x !== s)
        : [...f.services, s],
    }))
  }

  function onEventTypeChange(v: string) {
    const cat = EVENT_CATEGORIES.find((c) => c.value === v)
    setForm((f) => ({
      ...f,
      eventType: v,
      // Auto-suggest duration only if user is still on default (1) or the previous suggestion
      days: cat ? cat.suggestedDays : f.days,
    }))
  }

  function setDays(next: number) {
    const clamped = Math.min(MAX_BOOKING_DAYS, Math.max(1, Math.floor(next)))
    setForm((f) => ({ ...f, days: clamped }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.eventDate) {
      toast.error("Please select a start date")
      return
    }
    if (!/^\d{10}$/.test(form.phone)) {
      toast.error("Please enter a valid 10-digit phone number")
      return
    }
    if (form.guestCount > 500) {
      toast.error("Our maximum capacity is 500 guests")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          whatsapp: form.sameAsPhone ? form.phone : form.whatsapp,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Failed to submit")
      setSuccess({ name: form.name, bookingId: data.id })
      window.scrollTo({ top: 0, behavior: "smooth" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="rounded-2xl bg-white border border-[var(--gold)]/40 p-12 text-center card-soft animate-scale-in">
        <div className="mx-auto h-20 w-20 rounded-full bg-[var(--gold)] text-white flex items-center justify-center">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="mt-6 font-serif text-3xl md:text-4xl font-bold text-[var(--maroon)]">
          Thank you, {success.name}!
        </h2>
        <p className="mt-3 text-ink-muted max-w-md mx-auto text-pretty">
          We have received your booking request. Our team will call you within 2 hours to confirm the details of your celebration.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            asChild
            className="rounded-full bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] px-6 h-11"
          >
            <Link href={`/contact?topic=${encodeURIComponent(`Booking ${success.bookingId}`)}`}>
              <MessageSquare className="h-4 w-4 mr-2" />
              Message the team
            </Link>
          </Button>
          <Button
            variant="outline"
            className="rounded-full border-[var(--maroon)] text-[var(--maroon)] hover:bg-[var(--maroon)] hover:text-[var(--gold)] px-6 h-11"
            onClick={() => {
              setSuccess(null)
              setForm((f) => ({
                ...f,
                name: "", phone: "", whatsapp: "", email: "",
                specialRequests: "", eventDate: "",
              }))
            }}
          >
            Submit another request
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] items-start">
      {/* Calendar */}
      <div className="lg:sticky lg:top-24">
        <h3 className="font-serif text-xl font-bold text-[var(--maroon)] mb-4">
          Pick your start date
        </h3>
        <AvailabilityCalendar
          bookedDates={bookedDates}
          selectedDate={form.eventDate}
          durationDays={form.days}
          onSelect={(iso) => setForm((f) => ({ ...f, eventDate: iso }))}
        />
        {form.eventDate && (
          <div className="mt-4 rounded-xl bg-[var(--maroon)] text-white p-4 card-soft">
            <div className="text-xs uppercase tracking-wider text-[var(--gold)]">
              Your reservation
            </div>
            <div className="mt-1 font-serif text-lg font-bold">
              {fmtRange(form.eventDate, form.days)}
            </div>
            <div className="text-xs text-white/80 mt-1">
              {form.days} day{form.days > 1 ? "s" : ""} · {form.eventType}
            </div>
          </div>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-border p-6 md:p-8 card-soft space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>Full Name *</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label>Phone Number *</Label>
            <Input
              required
              type="tel"
              pattern="[0-9]{10}"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
              placeholder="10-digit mobile"
              className="mt-1.5"
              maxLength={10}
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <Label>WhatsApp Number</Label>
            <Input
              disabled={form.sameAsPhone}
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value.replace(/\D/g, "") })}
              placeholder="10-digit WhatsApp"
              className="mt-1.5"
              maxLength={10}
            />
            <label className="mt-2 flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
              <Checkbox
                checked={form.sameAsPhone}
                onCheckedChange={(c) => setForm({ ...form, sameAsPhone: !!c })}
              />
              Same as phone number
            </label>
          </div>
          <div>
            <Label>Email Address</Label>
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
            <Label>Event Category *</Label>
            <Select value={form.eventType} onValueChange={onEventTypeChange}>
              <SelectTrigger className="mt-1.5 w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_CATEGORIES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>{t.value}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-ink-muted mt-1">
              Duration auto-suggests based on category — you can always adjust it below.
            </p>
          </div>
          <div>
            <Label>Start Date *</Label>
            <Input
              required
              type="date"
              min={new Date().toISOString().slice(0, 10)}
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              className="mt-1.5"
            />
            {form.eventDate && bookedDates.includes(form.eventDate) && (
              <p className="text-xs text-red-600 mt-1">This date is already booked.</p>
            )}
          </div>
        </div>

        {/* Flexible duration */}
        <div>
          <Label>Duration *</Label>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              aria-label="Decrease days"
              onClick={() => setDays(form.days - 1)}
              disabled={form.days <= 1}
              className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-[var(--maroon)] disabled:opacity-40 hover:bg-[var(--cream)]"
            >
              <Minus className="h-4 w-4" />
            </button>
            <div className="flex-1 rounded-xl bg-[var(--cream)] border border-[var(--gold)]/40 px-4 py-3 text-center">
              <div className="font-serif text-3xl font-bold text-[var(--maroon)] tabular-nums">
                {form.days} <span className="text-lg font-sans font-medium">day{form.days > 1 ? "s" : ""}</span>
              </div>
              <div className="text-[11px] uppercase tracking-wider text-ink-muted mt-0.5">
                Reservation length
              </div>
            </div>
            <button
              type="button"
              aria-label="Increase days"
              onClick={() => setDays(form.days + 1)}
              disabled={form.days >= MAX_BOOKING_DAYS}
              className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-[var(--maroon)] disabled:opacity-40 hover:bg-[var(--cream)]"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <input
            type="range"
            min={1}
            max={MAX_BOOKING_DAYS}
            value={form.days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--maroon)]"
            aria-label="Duration in days"
          />
          <div className="flex justify-between text-[11px] text-ink-muted tabular-nums">
            <span>1</span>
            <span>{MAX_BOOKING_DAYS} max</span>
          </div>
        </div>

        <div>
          <Label>Expected Guest Count *</Label>
          <Input
            required
            type="number"
            min={1}
            max={500}
            value={form.guestCount}
            onChange={(e) => setForm({ ...form, guestCount: Number(e.target.value) })}
            className="mt-1.5 md:max-w-xs"
          />
          <p className="text-xs text-ink-muted mt-1">Max capacity: 500 guests</p>
        </div>

        <div>
          <Label>Additional Services</Label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {SERVICES.map((s) => (
              <label
                key={s}
                className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition ${form.services.includes(s) ? "border-[var(--maroon)] bg-[var(--cream)]" : "border-border"}`}
              >
                <Checkbox
                  checked={form.services.includes(s)}
                  onCheckedChange={() => toggleService(s)}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium">{s}</div>
                  {SERVICE_ADDONS[s] > 0 && (
                    <div className="text-xs text-ink-muted">+{formatINR(SERVICE_ADDONS[s])}</div>
                  )}
                  {SERVICE_ADDONS[s] === 0 && (
                    <div className="text-xs text-[var(--gold)]">Included</div>
                  )}
                </div>
              </label>
            ))}
          </div>
        </div>

        <div>
          <Label>Special Requests</Label>
          <Textarea
            rows={3}
            value={form.specialRequests}
            onChange={(e) => setForm({ ...form, specialRequests: e.target.value })}
            placeholder="Dietary preferences, decoration theme, meeting layout, etc."
            className="mt-1.5"
          />
        </div>

        {/* Price preview */}
        <div className="rounded-xl bg-[var(--cream)] border border-[var(--gold)]/40 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Estimated Price
            </span>
            <span className="font-serif text-3xl font-bold text-[var(--maroon)]">
              {formatINR(price.total)}
            </span>
          </div>
          <div className="text-xs space-y-1 text-ink-muted">
            <div className="flex justify-between">
              <span>Hall ({form.days} day{form.days > 1 ? "s" : ""})</span>
              <span>{formatINR(price.base)}</span>
            </div>
            {form.services.map((s) =>
              SERVICE_ADDONS[s] > 0 ? (
                <div key={s} className="flex justify-between">
                  <span>{s}</span>
                  <span>+{formatINR(SERVICE_ADDONS[s])}</span>
                </div>
              ) : null,
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-4 flex items-start gap-3">
          <MessageSquare className="h-5 w-5 text-[var(--maroon)] flex-shrink-0 mt-0.5" />
          <div className="text-sm text-ink-muted">
            Need to discuss custom dates, bulk bookings, or a recurring arrangement?{" "}
            <Link href="/contact" className="text-[var(--maroon)] font-semibold hover:underline">
              Message our team directly
            </Link>{" "}
            for personalized help.
          </div>
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full h-12 bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] font-semibold text-base"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Booking Request"
          )}
        </Button>
      </form>
    </div>
  )
}
