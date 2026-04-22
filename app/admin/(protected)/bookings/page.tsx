import { AdminBookingsTable } from "@/components/admin/admin-bookings-table"
import { getBookings } from "@/lib/storage"

export default async function AdminBookingsPage() {
  const bookings = await getBookings()
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[var(--maroon)]">All Bookings</h1>
        <p className="text-sm text-ink-muted mt-1">
          Every booking request, newest events first.
        </p>
      </div>
      <AdminBookingsTable initialBookings={bookings} />
    </div>
  )
}
