"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { Booking } from "@/lib/types"
import { bookingDateRange } from "@/lib/types"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

function iso(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function AdminMonthCalendar({ bookings }: { bookings: Booking[] }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const map = useMemo(() => {
    const m = new Map<string, Booking>()
    for (const b of bookings) {
      if (b.status === "cancelled") continue
      for (const d of bookingDateRange(b.eventDate, b.days)) {
        m.set(d, b)
      }
    }
    return m
  }, [bookings])

  const weeks = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const first = new Date(year, month, 1)
    const startDay = first.getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const cells: (Date | null)[] = []
    for (let i = 0; i < startDay; i++) cells.push(null)
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d))
    while (cells.length % 7 !== 0) cells.push(null)
    return cells
  }, [cursor])

  return (
    <div className="rounded-xl bg-white border border-border p-6 card-soft">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
          className="h-9 w-9 rounded-full border border-border hover:bg-[var(--cream)] text-[var(--maroon)] flex items-center justify-center"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h3 className="font-serif text-xl font-bold text-[var(--maroon)]">
          {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
        </h3>
        <button
          onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
          className="h-9 w-9 rounded-full border border-border hover:bg-[var(--cream)] text-[var(--maroon)] flex items-center justify-center"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-2">
        {DAYS.map((d) => <div key={d}>{d}</div>)}
      </div>

      <TooltipProvider>
        <div className="grid grid-cols-7 gap-1">
          {weeks.map((d, i) => {
            if (!d) return <div key={i} />
            const key = iso(d)
            const booking = map.get(key)
            const isStart = booking && booking.eventDate === key
            const cell = (
              <div
                className={cn(
                  "aspect-square rounded-lg text-sm font-medium flex items-center justify-center transition relative",
                  booking
                    ? "bg-[var(--maroon)] text-[var(--gold)] cursor-help"
                    : "bg-[var(--cream)] text-ink hover:bg-[var(--cream-dark)]",
                )}
              >
                {d.getDate()}
                {isStart && booking.days > 1 && (
                  <span className="absolute -top-1 -right-1 text-[9px] bg-[var(--gold)] text-[var(--maroon-dark)] rounded-full px-1.5 font-bold">
                    {booking.days}d
                  </span>
                )}
              </div>
            )
            if (!booking) return <div key={i}>{cell}</div>
            return (
              <Tooltip key={i}>
                <TooltipTrigger asChild>{cell}</TooltipTrigger>
                <TooltipContent className="bg-[var(--maroon-dark)] text-white">
                  <div className="font-semibold">{booking.name}</div>
                  <div className="text-xs opacity-90">{booking.phone}</div>
                  <div className="text-xs opacity-90">{booking.eventType}</div>
                  <div className="text-xs opacity-75 mt-1">
                    {booking.days} day{booking.days > 1 ? "s" : ""} from {booking.eventDate}
                  </div>
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>
      </TooltipProvider>
    </div>
  )
}
