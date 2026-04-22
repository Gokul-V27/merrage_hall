import { NextResponse } from "next/server"
import {
  getBookings,
  saveBookings,
  generateId,
  bookingDateRange,
  type Booking,
} from "@/lib/storage"
import { MAX_BOOKING_DAYS } from "@/lib/pricing"

export async function GET() {
  const bookings = await getBookings()
  return NextResponse.json(bookings)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const required = ["name", "phone", "eventType", "eventDate", "days", "guestCount"]
    for (const key of required) {
      if (!body[key]) {
        return NextResponse.json({ error: `Missing field: ${key}` }, { status: 400 })
      }
    }

    const days = Math.min(
      MAX_BOOKING_DAYS,
      Math.max(1, Math.floor(Number(body.days) || 1)),
    )

    const bookings = await getBookings()

    // Overlap check — any day in the requested span collides with an active booking.
    const requestedRange = new Set(bookingDateRange(String(body.eventDate), days))
    const clash = bookings.find((b) => {
      if (b.status === "cancelled") return false
      const existing = bookingDateRange(b.eventDate, b.days)
      return existing.some((d) => requestedRange.has(d))
    })
    if (clash) {
      return NextResponse.json(
        {
          error:
            "Your chosen dates overlap an existing booking. Please pick a different start date or shorter duration.",
        },
        { status: 409 },
      )
    }

    const newBooking: Booking = {
      id: generateId("bk"),
      name: String(body.name),
      phone: String(body.phone),
      whatsapp: body.whatsapp ? String(body.whatsapp) : undefined,
      email: body.email ? String(body.email) : undefined,
      eventType: String(body.eventType),
      eventDate: String(body.eventDate),
      days,
      guestCount: Number(body.guestCount) || 0,
      services: Array.isArray(body.services) ? body.services : [],
      specialRequests: body.specialRequests ? String(body.specialRequests) : undefined,
      status: "pending",
      createdAt: new Date().toISOString(),
    }

    bookings.push(newBooking)
    await saveBookings(bookings)

    return NextResponse.json(newBooking, { status: 201 })
  } catch (err) {
    console.log("[v0] booking POST error:", err)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
