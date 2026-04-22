import { NextResponse } from "next/server"
import { getBookings, saveBookings } from "@/lib/storage"
import { isAdminAuthed } from "@/lib/auth"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const bookings = await getBookings()
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (body.status && ["pending", "confirmed", "cancelled"].includes(body.status)) {
    bookings[idx].status = body.status
  }
  await saveBookings(bookings)
  return NextResponse.json(bookings[idx])
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const bookings = await getBookings()
  const next = bookings.filter((b) => b.id !== id)
  if (next.length === bookings.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  await saveBookings(next)
  return NextResponse.json({ ok: true })
}
