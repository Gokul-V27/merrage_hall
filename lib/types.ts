// Client-safe shared types and pure helpers.
// IMPORTANT: This file must NOT import `fs`, `path`, or any Node-only module.
// Both server routes and client components can import from here.

export type Booking = {
  id: string
  name: string
  phone: string
  whatsapp?: string
  email?: string
  eventType: string
  eventDate: string // ISO yyyy-mm-dd (start date)
  days: number // 1..14 — flexible duration in days
  guestCount: number
  services: string[]
  specialRequests?: string
  status: "pending" | "confirmed" | "cancelled"
  createdAt: string
}

export type Photo = {
  id: string
  url: string
  title: string
  category: string
  uploadedAt: string
}

export type Review = {
  id: string
  name: string
  email?: string
  rating: 1 | 2 | 3 | 4 | 5
  eventType?: string
  eventDate?: string
  body: string
  status: "pending" | "approved" | "rejected"
  createdAt: string
  adminReply?: string
  repliedAt?: string
}

export type ChatMessage = {
  id: string
  author: "user" | "admin"
  text: string
  createdAt: string
  readByUser: boolean
  readByAdmin: boolean
}

export type MessageThread = {
  id: string
  name: string
  phone?: string
  email?: string
  subject: string
  eventDate?: string
  durationDays?: number
  messages: ChatMessage[]
  status: "open" | "closed"
  createdAt: string
  updatedAt: string
}

/** Generate a compact, URL-safe unique id. Safe to call on server or client. */
export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

/** Expand a booking into its individual blocked ISO dates (yyyy-mm-dd). */
export function bookingDateRange(startISO: string, days: number): string[] {
  const out: string[] = []
  const start = new Date(startISO + "T00:00:00")
  for (let i = 0; i < Math.max(1, days); i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    out.push(d.toISOString().slice(0, 10))
  }
  return out
}
