import { NextResponse } from "next/server"
import { getBookings, bookingDateRange } from "@/lib/storage"

export async function GET() {
  const bookings = await getBookings()
  const bookedDates = new Set<string>()
  for (const b of bookings) {
    if (b.status === "cancelled") continue
    for (const d of bookingDateRange(b.eventDate, b.days)) {
      bookedDates.add(d)
    }
  }
  return NextResponse.json({ bookedDates: Array.from(bookedDates).sort() })
}
