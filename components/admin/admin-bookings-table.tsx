"use client"

import { useState } from "react"
import useSWR from "swr"
import { Check, Trash2, MessageSquare, X as XIcon } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { Booking } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function fmtRange(startISO: string, days: number) {
  if (days <= 1) return fmt(startISO)
  const end = new Date(startISO + "T00:00:00")
  end.setDate(end.getDate() + days - 1)
  return `${fmt(startISO)} → ${fmt(end.toISOString().slice(0, 10))}`
}

export function AdminBookingsTable({ initialBookings }: { initialBookings: Booking[] }) {
  const { data: bookings, mutate } = useSWR<Booking[]>("/api/bookings", fetcher, {
    fallbackData: initialBookings,
    refreshInterval: 15000,
  })
  const [busy, setBusy] = useState<string | null>(null)

  async function patchBooking(id: string, status: Booking["status"]) {
    setBusy(id)
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Failed")
      await mutate()
      toast.success(`Booking ${status}`)
    } catch {
      toast.error("Could not update booking")
    } finally {
      setBusy(null)
    }
  }

  async function deleteBooking(id: string) {
    if (!confirm("Delete this booking? This cannot be undone.")) return
    setBusy(id)
    try {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed")
      await mutate()
      toast.success("Booking deleted")
    } catch {
      toast.error("Could not delete")
    } finally {
      setBusy(null)
    }
  }

  const rows = (bookings || []).sort((a, b) => a.eventDate.localeCompare(b.eventDate))

  if (!rows.length) {
    return (
      <div className="rounded-xl bg-white border border-border p-10 text-center text-ink-muted">
        No bookings yet.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl bg-white border border-border">
      <table className="w-full text-sm">
        <thead className="bg-[var(--cream)] text-xs uppercase tracking-wider text-ink-muted">
          <tr>
            <th className="text-left px-4 py-3 font-semibold">Name</th>
            <th className="text-left px-4 py-3 font-semibold">Contact</th>
            <th className="text-left px-4 py-3 font-semibold">Dates</th>
            <th className="text-left px-4 py-3 font-semibold">Days</th>
            <th className="text-left px-4 py-3 font-semibold">Event</th>
            <th className="text-left px-4 py-3 font-semibold">Status</th>
            <th className="text-right px-4 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((b) => (
            <tr key={b.id} className="border-t border-border hover:bg-[var(--cream)]/50 align-top">
              <td className="px-4 py-3 font-medium">
                {b.name}
                <div className="text-xs text-ink-muted font-normal">
                  {b.guestCount} guests
                </div>
              </td>
              <td className="px-4 py-3">
                <a href={`tel:${b.phone}`} className="text-[var(--maroon)] hover:underline block">
                  {b.phone}
                </a>
                {b.email && (
                  <div className="text-xs text-ink-muted truncate max-w-[180px]">{b.email}</div>
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">{fmtRange(b.eventDate, b.days)}</td>
              <td className="px-4 py-3 tabular-nums">{b.days}</td>
              <td className="px-4 py-3">
                {b.eventType}
                {b.services.length > 0 && (
                  <div className="text-xs text-ink-muted max-w-[200px] truncate">
                    {b.services.join(", ")}
                  </div>
                )}
              </td>
              <td className="px-4 py-3">
                <Badge
                  className={cn(
                    "rounded-full capitalize",
                    b.status === "confirmed"
                      ? "bg-green-100 text-green-800 hover:bg-green-100 border-green-200"
                      : b.status === "cancelled"
                      ? "bg-gray-100 text-gray-700 hover:bg-gray-100 border-gray-200"
                      : "bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200",
                  )}
                >
                  {b.status}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2 flex-wrap">
                  {b.status === "pending" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy === b.id}
                      onClick={() => patchBooking(b.id, "confirmed")}
                      className="h-8 rounded-full border-green-600 text-green-700 hover:bg-green-600 hover:text-white"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Confirm
                    </Button>
                  )}
                  {b.status !== "cancelled" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy === b.id}
                      onClick={() => patchBooking(b.id, "cancelled")}
                      className="h-8 rounded-full border-amber-300 text-amber-700 hover:bg-amber-600 hover:text-white hover:border-amber-600"
                    >
                      <XIcon className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    asChild
                    className="h-8 rounded-full border-[var(--maroon)] text-[var(--maroon)] hover:bg-[var(--maroon)] hover:text-[var(--gold)]"
                  >
                    <Link href="/admin/messages">
                      <MessageSquare className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy === b.id}
                    onClick={() => deleteBooking(b.id)}
                    className="h-8 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
