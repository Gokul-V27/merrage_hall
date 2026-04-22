"use client"

import { useState } from "react"
import { Phone, MessageCircle, MapPin, Clock, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { HALL_INFO } from "@/lib/pricing"

export function ContactSection() {
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)

    const payload = {
      name: String(fd.get("name") || ""),
      phone: String(fd.get("phone") || ""),
      eventDate: String(fd.get("eventDate") || ""),
      specialRequests: String(fd.get("message") || ""),
      eventType: "Wedding Ceremony",
      days: 1,
      guestCount: 100,
      services: [],
    }

    if (!payload.name || !payload.phone || !payload.eventDate) {
      toast.error("Please fill all required fields")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to submit")
      }
      setDone(true)
      form.reset()
      toast.success("Inquiry sent! We'll call you back shortly.")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="contact" className="bg-white border-t border-border">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
            Get in Touch
          </span>
          <h2 className="mt-3 font-serif text-3xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
            We&apos;d love to hear from you
          </h2>
        </div>

        <div className="grid gap-10 md:grid-cols-2 items-start">
          {/* Contact details */}
          <div className="rounded-2xl bg-[var(--cream)] border border-border p-8">
            <h3 className="font-serif text-2xl font-bold text-[var(--maroon)] mb-6">
              Reach us directly
            </h3>

            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 flex-shrink-0 rounded-full bg-[var(--maroon)] text-[var(--gold)] flex items-center justify-center">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                    Call us
                  </div>
                  <a
                    href={`tel:${HALL_INFO.phoneRaw}`}
                    className="block font-serif text-2xl font-bold text-[var(--maroon)] hover:text-[var(--gold)] transition"
                  >
                    {HALL_INFO.phone}
                  </a>
                </div>
              </div>

              <a
                href={HALL_INFO.whatsapp}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 w-full bg-[#25D366] hover:bg-[#1ebe57] text-white rounded-full py-3 font-semibold transition"
              >
                <MessageCircle className="h-5 w-5" />
                Chat on WhatsApp
              </a>

              <div className="flex items-start gap-4 pt-4 border-t border-border">
                <div className="h-12 w-12 flex-shrink-0 rounded-full bg-white border border-border text-[var(--maroon)] flex items-center justify-center">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                    Address
                  </div>
                  <div className="text-sm text-ink leading-relaxed">
                    {HALL_INFO.address.line1}, {HALL_INFO.address.line2}<br />
                    {HALL_INFO.address.city}, {HALL_INFO.address.state} — {HALL_INFO.address.pin}<br />
                    <span className="text-ink-muted">Landmark: Near {HALL_INFO.address.landmark}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-lg overflow-hidden border border-border h-40 bg-[var(--cream-dark)] flex items-center justify-center relative">
                <img
                  src="https://picsum.photos/seed/mapview/800/320"
                  alt="Map to the hall"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
                <div className="relative z-10 flex flex-col items-center text-[var(--maroon)]">
                  <MapPin className="h-8 w-8" />
                  <span className="text-xs font-semibold mt-1">View on Google Maps</span>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-4 border-t border-border">
                <div className="h-12 w-12 flex-shrink-0 rounded-full bg-white border border-border text-[var(--maroon)] flex items-center justify-center">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-ink-muted font-semibold">
                    Hours
                  </div>
                  <div className="text-sm text-ink">{HALL_INFO.hours}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick inquiry form */}
          <div className="rounded-2xl bg-white border border-border p-8 card-soft">
            <h3 className="font-serif text-2xl font-bold text-[var(--maroon)] mb-6">
              Send a quick inquiry
            </h3>

            {done ? (
              <div className="rounded-xl bg-[var(--cream)] border border-[var(--gold)]/40 p-8 text-center animate-scale-in">
                <div className="mx-auto h-16 w-16 rounded-full bg-[var(--gold)] text-white flex items-center justify-center">
                  <Send className="h-7 w-7" />
                </div>
                <h4 className="mt-4 font-serif text-xl font-bold text-[var(--maroon)]">
                  Thank you! Inquiry received.
                </h4>
                <p className="mt-2 text-sm text-ink-muted">
                  We&apos;ll call you within 2 hours to confirm details.
                </p>
                <Button
                  className="mt-6 rounded-full bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)]"
                  onClick={() => setDone(false)}
                >
                  Send another
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                  <Input id="name" name="name" required placeholder="Your name" className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-sm font-medium">Phone Number *</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    placeholder="10-digit mobile"
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label htmlFor="eventDate" className="text-sm font-medium">Event Date *</Label>
                  <Input
                    id="eventDate"
                    name="eventDate"
                    type="date"
                    required
                    className="mt-1.5"
                    min={new Date().toISOString().slice(0, 10)}
                  />
                </div>
                <div>
                  <Label htmlFor="message" className="text-sm font-medium">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Tell us about your event..."
                    className="mt-1.5"
                    rows={4}
                  />
                </div>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full h-11 bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] font-semibold"
                >
                  {submitting ? "Sending..." : "Send Inquiry"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
