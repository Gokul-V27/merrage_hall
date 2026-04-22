import {
  CalendarCheck,
  CalendarClock,
  Images,
  CalendarDays,
  MessageSquare,
  Star,
} from "lucide-react"
import { StatCard } from "@/components/admin/stat-card"
import { AdminBookingsTable } from "@/components/admin/admin-bookings-table"
import { AdminMonthCalendar } from "@/components/admin/admin-month-calendar"
import {
  getBookings,
  getPhotos,
  getReviews,
  getThreads,
  bookingDateRange,
} from "@/lib/storage"

function isoDate(d: Date) {
  return d.toISOString().slice(0, 10)
}
function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
function fmt(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default async function AdminDashboardPage() {
  const [bookings, photos, reviews, threads] = await Promise.all([
    getBookings(),
    getPhotos(),
    getReviews(),
    getThreads(),
  ])

  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const activeBookings = bookings.filter((b) => b.status !== "cancelled")

  const thisMonth = activeBookings.filter((b) => {
    const d = new Date(b.eventDate)
    return d >= monthStart && d <= monthEnd
  })
  const upcoming = activeBookings
    .filter((b) => new Date(b.eventDate) >= now && new Date(b.eventDate) <= addDays(now, 30))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))

  const bookedSet = new Set<string>()
  for (const b of activeBookings) {
    for (const d of bookingDateRange(b.eventDate, b.days)) bookedSet.add(d)
  }

  let nextAvailable = isoDate(now)
  for (let i = 0; i < 365; i++) {
    const d = addDays(now, i)
    if (!bookedSet.has(isoDate(d))) {
      nextAvailable = isoDate(d)
      break
    }
  }

  const pendingReviews = reviews.filter((r) => r.status === "pending").length
  const unreadMessages = threads.reduce(
    (sum, t) => sum + t.messages.filter((m) => m.author === "user" && !m.readByAdmin).length,
    0,
  )
  const openThreads = threads.filter((t) => t.status === "open").length

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[var(--maroon)]">Dashboard</h1>
        <p className="text-sm text-ink-muted mt-1">
          Overview of bookings, photos, reviews and conversations.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={CalendarCheck}
          label="Bookings This Month"
          value={thisMonth.length}
          sub={`in ${monthStart.toLocaleDateString("en-IN", { month: "long" })}`}
        />
        <StatCard
          icon={CalendarClock}
          label="Upcoming (30d)"
          value={upcoming.length}
          sub="Confirmed + Pending"
        />
        <StatCard
          icon={MessageSquare}
          label="Unread messages"
          value={unreadMessages}
          sub={`${openThreads} open conversation${openThreads === 1 ? "" : "s"}`}
        />
        <StatCard
          icon={Star}
          label="Pending reviews"
          value={pendingReviews}
          sub={`${reviews.length} total`}
        />
        <StatCard icon={Images} label="Gallery Photos" value={photos.length} sub="Live on site" />
        <StatCard icon={CalendarDays} label="Next Available" value={fmt(nextAvailable)} />
      </div>

      <div>
        <h2 className="font-serif text-2xl font-bold text-[var(--maroon)] mb-4">
          Upcoming Bookings
        </h2>
        <AdminBookingsTable initialBookings={upcoming} />
      </div>

      <div>
        <h2 className="font-serif text-2xl font-bold text-[var(--maroon)] mb-4">
          Monthly Calendar
        </h2>
        <AdminMonthCalendar bookings={activeBookings} />
      </div>
    </div>
  )
}
