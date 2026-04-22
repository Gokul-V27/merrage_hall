// SERVER-ONLY: JSON file storage. Uses `fs` and must never be imported by a
// client component. Shared types and pure helpers live in `@/lib/types`.
import "server-only"
import { promises as fs } from "fs"
import path from "path"
import type { Booking, Photo, Review, MessageThread } from "@/lib/types"

// Re-export types so existing server code can still do `from "@/lib/storage"`.
export type { Booking, Photo, Review, MessageThread, ChatMessage } from "@/lib/types"
export { generateId, bookingDateRange } from "@/lib/types"

const DATA_DIR = path.join(process.cwd(), "data")

async function ensureDir() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
  } catch {}
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  await ensureDir()
  const fp = path.join(DATA_DIR, file)
  try {
    const raw = await fs.readFile(fp, "utf-8")
    return JSON.parse(raw) as T
  } catch {
    await fs.writeFile(fp, JSON.stringify(fallback, null, 2), "utf-8")
    return fallback
  }
}

async function writeJson<T>(file: string, data: T): Promise<void> {
  await ensureDir()
  const fp = path.join(DATA_DIR, file)
  await fs.writeFile(fp, JSON.stringify(data, null, 2), "utf-8")
}

export async function getBookings(): Promise<Booking[]> {
  return readJson<Booking[]>("appointments.json", [])
}
export async function saveBookings(bookings: Booking[]): Promise<void> {
  await writeJson("appointments.json", bookings)
}

export async function getPhotos(): Promise<Photo[]> {
  return readJson<Photo[]>("photos.json", [])
}
export async function savePhotos(photos: Photo[]): Promise<void> {
  await writeJson("photos.json", photos)
}

export async function getReviews(): Promise<Review[]> {
  return readJson<Review[]>("reviews.json", [])
}
export async function saveReviews(reviews: Review[]): Promise<void> {
  await writeJson("reviews.json", reviews)
}

export async function getThreads(): Promise<MessageThread[]> {
  return readJson<MessageThread[]>("messages.json", [])
}
export async function saveThreads(threads: MessageThread[]): Promise<void> {
  await writeJson("messages.json", threads)
}
