import { NextResponse } from "next/server"
import { getPhotos, savePhotos } from "@/lib/storage"

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const photos = await getPhotos()
  const idx = photos.findIndex((p) => p.id === id)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })
  if (body.title) photos[idx].title = String(body.title)
  if (body.category) photos[idx].category = String(body.category)
  await savePhotos(photos)
  return NextResponse.json(photos[idx])
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const photos = await getPhotos()
  const next = photos.filter((p) => p.id !== id)
  if (next.length === photos.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  await savePhotos(next)
  return NextResponse.json({ ok: true })
}
