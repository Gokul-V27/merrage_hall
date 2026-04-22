import { NextResponse } from "next/server"
import { getReviews, saveReviews, generateId, type Review } from "@/lib/storage"
import { isAdmin } from "@/lib/auth"

export async function GET(req: Request) {
  const url = new URL(req.url)
  const scope = url.searchParams.get("scope") // "all" requires admin
  const reviews = await getReviews()

  if (scope === "all") {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.json(
      [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    )
  }

  const approved = reviews
    .filter((r) => r.status === "approved")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return NextResponse.json(approved)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    if (!body.name || !body.body || !body.rating) {
      return NextResponse.json(
        { error: "Name, rating and review text are required" },
        { status: 400 },
      )
    }
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 0)) as Review["rating"]

    const reviews = await getReviews()
    const newReview: Review = {
      id: generateId("rv"),
      name: String(body.name).trim().slice(0, 80),
      email: body.email ? String(body.email).trim().slice(0, 120) : undefined,
      rating,
      eventType: body.eventType ? String(body.eventType) : undefined,
      eventDate: body.eventDate ? String(body.eventDate) : undefined,
      body: String(body.body).trim().slice(0, 2000),
      status: "pending",
      createdAt: new Date().toISOString(),
    }
    reviews.push(newReview)
    await saveReviews(reviews)
    return NextResponse.json(newReview, { status: 201 })
  } catch (err) {
    console.log("[v0] reviews POST error:", err)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
