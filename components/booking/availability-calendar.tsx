"use client"

import { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

function toISO(d: Date) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function addDays(iso: string, n: number): string {
  const d = new Date(iso + "T00:00:00")
  d.setDate(d.getDate() + n)
  return toISO(d)
}

export function AvailabilityCalendar({
  bookedDates,
  selectedDate,
  durationDays = 1,
  onSelect,
}: {
  bookedDates: string[]
  selectedDate?: string
  durationDays?: number
  onSelect: (iso: string) => void
}) {
  const today = useMemo(() => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    return d
  }, [])

  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1))
  const [hover, setHover] = useState<string | null>(null)

  const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates])

  /** Given a start ISO date, would selecting it fit without overlapping booked dates? */
  function rangeFits(startISO: string, days: number): boolean {
    for (let i = 0; i < days; i++) {
      if (bookedSet.has(addDays(startISO, i))) return false
    }
    return true
  }

  /** Build highlighted set for the current hover/selection preview. */
  const previewSet = useMemo(() => {
    const start = hover || selectedDate
    if (!start) return new Set<string>()
    const out = new Set<string>()
    for (let i = 0; i < durationDays; i++) out.add(addDays(start, i))
    return out
  }, [hover, selectedDate, durationDays])

  const selectedSet = useMemo(() => {
    if (!selectedDate) return new Set<string>()
    const out = new Set<string>()
    for (let i = 0; i < durationDays; i++) out.add(addDays(selectedDate, i))
    return out
  }, [selectedDate, durationDays])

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

    const rows: (Date | null)[][] = []
    for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7))
    return rows
  }, [cursor])

  const prev = () => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))
  const next = () => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))

  return (
    <div className="rounded-2xl bg-white border border-border p-6 card-soft">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={prev}
          aria-label="Previous month"
          className="h-9 w-9 rounded-full border border-border hover:bg-[var(--cream)] text-[var(--maroon)] flex items-center justify-center"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <h3 className="font-serif text-xl font-bold text-[var(--maroon)]">
          {MONTHS[cursor.getMonth()]} {cursor.getFullYear()}
        </h3>
        <button
          onClick={next}
          aria-label="Next month"
          className="h-9 w-9 rounded-full border border-border hover:bg-[var(--cream)] text-[var(--maroon)] flex items-center justify-center"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-ink-muted uppercase tracking-wider mb-2">
        {DAYS.map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>

      <div
        className="grid grid-cols-7 gap-1"
        onMouseLeave={() => setHover(null)}
      >
        {weeks.flat().map((d, i) => {
          if (!d) return <div key={i} />
          const iso = toISO(d)
          const isPast = d < today
          const isBooked = bookedSet.has(iso)
          const fits = !isPast && !isBooked && rangeFits(iso, durationDays)
          const isSelectedStart = selectedDate === iso
          const isInSelectedSpan = selectedSet.has(iso)
          const isInPreview = previewSet.has(iso) && !isInSelectedSpan
          const isToday = iso === toISO(today)

          return (
            <button
              key={i}
              disabled={isPast || isBooked || !fits}
              onMouseEnter={() => fits && setHover(iso)}
              onFocus={() => fits && setHover(iso)}
              onClick={() => onSelect(iso)}
              className={cn(
                "aspect-square rounded-lg text-sm font-medium transition relative flex items-center justify-center",
                isPast && "text-ink-muted/40 cursor-not-allowed",
                !isPast && fits && !isInSelectedSpan && !isInPreview &&
                  "bg-green-50 text-green-800 hover:bg-green-100 border border-green-200",
                !isPast && !isBooked && !fits &&
                  "bg-amber-50 text-amber-700 border border-amber-200 cursor-not-allowed",
                isBooked && "bg-red-50 text-red-700 border border-red-200 cursor-not-allowed line-through",
                isInSelectedSpan && !isSelectedStart &&
                  "bg-[var(--maroon)]/70 text-[var(--gold)] border border-[var(--maroon)]",
                isSelectedStart &&
                  "bg-[var(--maroon)] text-[var(--gold)] border border-[var(--maroon)] ring-2 ring-[var(--gold)]",
                isInPreview && "bg-[var(--cream-dark)] text-[var(--maroon)] border border-[var(--gold)]",
                isToday && !isInSelectedSpan && "ring-2 ring-[var(--gold)] ring-offset-1",
              )}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs text-ink-muted">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-green-100 border border-green-200" /> Available
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-red-100 border border-red-200" /> Booked
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-amber-100 border border-amber-200" /> Too close to booked
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-[var(--maroon)]" /> Your selection
        </div>
      </div>

      {durationDays > 1 && (
        <p className="mt-3 text-xs text-ink-muted">
          Your selection spans {durationDays} consecutive days — the first day you click becomes the start.
        </p>
      )}
    </div>
  )
}
