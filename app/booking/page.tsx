import { Suspense } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { BookingForm } from "@/components/booking/booking-form"

export const metadata = {
  title: "Check Availability & Book — Sri Mahalakshmi Marriage Hall",
  description: "Check live availability and submit your booking request in minutes.",
}

export default function BookingPage() {
  return (
    <main className="min-h-screen bg-cream">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
            Book Your Celebration
          </span>
          <h1 className="mt-3 font-serif text-4xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
            Check Availability &amp; Book
          </h1>
          <p className="mt-4 text-ink-muted text-pretty">
            Fill the form below and we&apos;ll call you back to confirm your booking within 2 hours.
          </p>
        </div>

        <Suspense fallback={<div className="text-center text-ink-muted">Loading form...</div>}>
          <BookingForm />
        </Suspense>
      </section>
      <Footer />
    </main>
  )
}
