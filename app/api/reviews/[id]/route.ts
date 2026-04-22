import { NextResponse } from "next/server"
import { getReviews, saveReviews } from "@/lib/storage"
import { isAdmin } from "@/lib/auth"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const reviews = await getReviews()
  const idx = reviews.findIndex((r) => r.id === id)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (body.status && ["pending", "approved", "rejected"].includes(body.status)) {
    reviews[idx].status = body.status
  }
  if (typeof body.adminReply === "string") {
    reviews[idx].adminReply = body.adminReply.trim() || undefined
    reviews[idx].repliedAt = reviews[idx].adminReply ? new Date().toISOString() : undefined
  }

  await saveReviews(reviews)
  return NextResponse.json(reviews[idx])
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const reviews = await getReviews()
  const next = reviews.filter((r) => r.id !== id)
  if (next.length === reviews.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  await saveReviews(next)
  return NextResponse.json({ ok: true })
}
