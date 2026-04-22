"use client"

import { useEffect, useState, Suspense } from "react"
import { useSearchParams } from "next/navigation"
import { Phone, MessageCircle, MapPin, Clock } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ChatbotWidget } from "@/components/chatbot-widget"
import { StartThreadForm } from "@/components/messaging/start-thread-form"
import { ThreadView } from "@/components/messaging/thread-view"
import { HALL_INFO } from "@/lib/pricing"

const STORAGE_KEY = "smh_thread_id_v1"

function ContactPageInner() {
  const params = useSearchParams()
  const presetSubject = params.get("topic") || undefined

  const [threadId, setThreadId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY)
      if (existing) setThreadId(existing)
    } catch {}
    setReady(true)
  }, [])

  function saveThreadId(id: string) {
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {}
    setThreadId(id)
  }

  function clearThread() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {}
    setThreadId(null)
  }

  return (
    <>
      <Navbar />
      <main className="bg-[var(--cream)] min-h-screen">
        {/* Hero */}
        <section className="bg-[var(--maroon)] text-white py-14 md:py-20">
          <div className="mx-auto max-w-7xl px-4 md:px-8 text-center">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
              We&apos;re here to help
            </span>
            <h1 className="mt-3 font-serif text-4xl md:text-6xl font-bold text-balance">
              Message the team directly
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-white/80 text-pretty">
              Plan long-term reservations, discuss multi-day weddings, or ask any question.
              Our coordinators reply in real time during business hours.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 md:px-8 py-10 md:py-14">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.8fr] items-start">
            {/* Quick contact aside */}
            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-2xl bg-white border border-border p-5 card-soft">
                <h2 className="font-serif text-lg font-bold text-[var(--maroon)] mb-3">
                  Other ways to reach us
                </h2>
                <ul className="space-y-3 text-sm">
                  <li className="flex items-start gap-3">
                    <Phone className="h-4 w-4 text-[var(--maroon)] mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs uppercase text-ink-muted tracking-wider">Phone</div>
                      <a href={`tel:${HALL_INFO.phoneRaw}`} className="font-medium text-ink hover:text-[var(--maroon)]">
                        {HALL_INFO.phone}
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <MessageCircle className="h-4 w-4 text-[var(--maroon)] mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs uppercase text-ink-muted tracking-wider">WhatsApp</div>
                      <a
                        href={HALL_INFO.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-ink hover:text-[var(--maroon)]"
                      >
                        Chat on WhatsApp
                      </a>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-[var(--maroon)] mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs uppercase text-ink-muted tracking-wider">Address</div>
                      <div className="text-ink leading-relaxed">
                        {HALL_INFO.address.line1}, {HALL_INFO.address.line2}<br />
                        {HALL_INFO.address.city} — {HALL_INFO.address.pin}
                      </div>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <Clock className="h-4 w-4 text-[var(--maroon)] mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs uppercase text-ink-muted tracking-wider">Hours</div>
                      <div className="text-ink">{HALL_INFO.hours}</div>
                    </div>
                  </li>
                </ul>
              </div>

              {threadId && (
                <div className="rounded-2xl bg-[var(--maroon)] text-white p-5 card-soft">
                  <div className="text-xs uppercase tracking-wider text-[var(--gold)] mb-1">
                    Active conversation
                  </div>
                  <p className="text-sm text-white/85 leading-relaxed">
                    Your conversation is saved on this device. Come back anytime to check replies.
                  </p>
                  <button
                    onClick={clearThread}
                    className="mt-3 text-xs underline text-white/80 hover:text-white"
                  >
                    End this conversation &amp; start a new one
                  </button>
                </div>
              )}
            </aside>

            {/* Main panel */}
            <div>
              {!ready ? (
                <div className="rounded-2xl bg-white border border-border p-10 text-center text-ink-muted">
                  Loading...
                </div>
              ) : threadId ? (
                <ThreadView threadId={threadId} role="user" onExit={clearThread} />
              ) : (
                <StartThreadForm
                  presetSubject={presetSubject}
                  onCreated={(thread) => saveThreadId(thread.id)}
                />
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ChatbotWidget />
    </>
  )
}

export default function ContactPage() {
  return (
    <Suspense fallback={null}>
      <ContactPageInner />
    </Suspense>
  )
}
