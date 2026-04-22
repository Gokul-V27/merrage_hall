import { NextResponse } from "next/server"
import { getPhotos, savePhotos, generateId, type Photo } from "@/lib/storage"

export async function GET() {
  const photos = await getPhotos()
  return NextResponse.json(photos)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    if (!body.url || !body.title || !body.category) {
      return NextResponse.json({ error: "Missing url, title, or category" }, { status: 400 })
    }
    const photos = await getPhotos()
    const photo: Photo = {
      id: generateId("ph"),
      url: String(body.url),
      title: String(body.title),
      category: String(body.category),
      uploadedAt: new Date().toISOString(),
    }
    photos.unshift(photo)
    await savePhotos(photos)
    return NextResponse.json(photo, { status: 201 })
  } catch (err) {
    console.log("[v0] photo POST error:", err)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
