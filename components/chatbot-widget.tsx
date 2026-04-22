"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { MessageCircle, X, Send, Phone } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { HALL_INFO } from "@/lib/pricing"

type Msg = { id: string; from: "user" | "bot"; text: string; ts: number }

const QUICK_REPLIES = ["Pricing", "Check Availability", "How to Book", "Location"]

function fmt(ts: number) {
  const d = new Date(ts)
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

async function getBotReply(text: string): Promise<string> {
  const msg = text.toLowerCase()

  if (/(price|cost|rate|charge)/.test(msg)) {
    return `Here are our hall rates:

• 1 Day Booking: ₹75,000
• 2 Days Booking: ₹1,30,000 (Best Value — save ₹20,000!)
• Each additional day (3–14 days): +₹55,000

Great for multi-day weddings, conferences and exhibitions. Additional services like catering and decoration are priced separately. Want to check availability?`
  }

  if (/(free|available|vacant|open)/.test(msg)) {
    try {
      const res = await fetch("/api/availability")
      const data = await res.json()
      const booked: string[] = data.bookedDates || []
      const bookedSet = new Set(booked)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const available: string[] = []
      for (let i = 0; i < 60 && available.length < 5; i++) {
        const d = new Date(today)
        d.setDate(today.getDate() + i)
        const iso = d.toISOString().slice(0, 10)
        if (!bookedSet.has(iso)) available.push(iso)
      }
      return `Here are the next available dates:

${available.map((d) => `• ${fmtDate(d)}`).join("\n")}

Would you like to book one of these dates? Call us at ${HALL_INFO.phone} or fill the booking form!`
    } catch {
      return `I'm having trouble checking availability right now. Please call us at ${HALL_INFO.phone} and we'll help you immediately.`
    }
  }

  if (/(book|booking|reserve)/.test(msg)) {
    return `To book the hall, you can:

1. Fill our online form: /booking
2. Call us directly: ${HALL_INFO.phone}
3. WhatsApp us: ${HALL_INFO.whatsapp}

We will confirm your booking within 2 hours!`
  }

  if (/(capacity|guests|people)/.test(msg)) {
    return `Our hall can comfortably accommodate up to ${HALL_INFO.capacity} guests. We have separate seating arrangements for the main hall and dining area.`
  }

  if (/(location|address|where)/.test(msg)) {
    const a = HALL_INFO.address
    return `We are located at:

${a.line1}, ${a.line2}
${a.city}, ${a.state} — ${a.pin}
Landmark: Near ${a.landmark}

Google Maps: https://maps.google.com/?q=${encodeURIComponent(`${a.line1}, ${a.city}`)}`
  }

  if (/(time|hours|timing)/.test(msg)) {
    return `We are open ${HALL_INFO.hours}. Bookings can be made anytime online!`
  }

  return `I didn't quite understand that. You can ask me about pricing, availability, location, or how to book. Or call us directly at ${HALL_INFO.phone}!`
}

export function ChatbotWidget() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Msg[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  // Hide on admin pages
  const hidden = pathname?.startsWith("/admin")

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: "greet",
          from: "bot",
          text: `Namaste! Welcome to ${HALL_INFO.name}. I can help you with pricing, availability, and bookings. What would you like to know?`,
          ts: Date.now(),
        },
      ])
    }
  }, [open, messages.length])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, typing])

  const send = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    const userMsg: Msg = { id: `u${Date.now()}`, from: "user", text: trimmed, ts: Date.now() }
    setMessages((m) => [...m, userMsg])
    setInput("")
    setTyping(true)
    const reply = await getBotReply(trimmed)
    await new Promise((r) => setTimeout(r, 400))
    setMessages((m) => [
      ...m,
      { id: `b${Date.now()}`, from: "bot", text: reply, ts: Date.now() },
    ])
    setTyping(false)
  }

  if (hidden) return null

  return (
    <>
      {/* Floating bubble */}
      {!open && (
        <button
          aria-label="Open chat"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-[var(--maroon)] text-white shadow-lg shadow-[rgba(123,28,62,0.35)] hover:bg-[var(--maroon-dark)] transition flex items-center justify-center"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[var(--gold)] ring-2 ring-white" />
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          className={cn(
            "fixed z-50 bg-white shadow-2xl border border-border animate-slide-up",
            "bottom-0 right-0 w-full h-[100dvh] sm:bottom-6 sm:right-6 sm:w-[360px] sm:h-[520px] sm:rounded-2xl overflow-hidden flex flex-col",
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-[var(--maroon)] text-white">
            <div className="flex items-center gap-2">
              <div className="relative">
                <div className="h-9 w-9 rounded-full bg-[var(--gold)] text-[var(--maroon)] flex items-center justify-center font-bold">
                  SM
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-[var(--gold)] ring-2 ring-[var(--maroon)]" />
              </div>
              <div className="leading-tight">
                <div className="font-semibold text-sm">Hall Assistant</div>
                <div className="text-[11px] text-white/80">Online now</div>
              </div>
            </div>
            <button
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-4 bg-[var(--cream)] space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn("flex flex-col", m.from === "user" ? "items-end" : "items-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap break-words",
                    m.from === "user"
                      ? "bg-[var(--maroon)] text-white rounded-br-sm"
                      : "bg-white text-ink border border-border rounded-bl-sm",
                  )}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-ink-muted mt-1 px-1">{fmt(m.ts)}</span>
              </div>
            ))}
            {typing && (
              <div className="flex items-center gap-1 px-3 py-2 bg-white border border-border rounded-2xl w-fit">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--maroon)] animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--maroon)] animate-bounce" style={{ animationDelay: "120ms" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--maroon)] animate-bounce" style={{ animationDelay: "240ms" }} />
                <span className="text-xs text-ink-muted ml-2">Checking...</span>
              </div>
            )}
          </div>

          {/* Quick replies */}
          <div className="px-3 py-2 flex gap-2 overflow-x-auto bg-white border-t border-border">
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full bg-[var(--cream-dark)] text-[var(--maroon)] hover:bg-[var(--gold)] hover:text-white transition"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            className="flex items-center gap-2 p-3 bg-white border-t border-border"
            onSubmit={(e) => {
              e.preventDefault()
              send(input)
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-full border border-border bg-[var(--cream)] px-4 py-2 text-sm outline-none focus:border-[var(--gold)]"
            />
            <button
              type="submit"
              aria-label="Send"
              className="h-9 w-9 rounded-full bg-[var(--maroon)] text-white flex items-center justify-center hover:bg-[var(--maroon-dark)]"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

          {/* Call button */}
          <a
            href={`tel:${HALL_INFO.phoneRaw}`}
            className="flex items-center justify-center gap-2 bg-[var(--gold)] text-[var(--maroon-dark)] font-semibold text-sm py-3 hover:bg-[var(--gold-soft)] transition"
          >
            <Phone className="h-4 w-4" />
            Call Now {HALL_INFO.phone}
          </a>
        </div>
      )}
    </>
  )
}
