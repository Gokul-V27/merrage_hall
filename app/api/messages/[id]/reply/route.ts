import { NextResponse } from "next/server"
import { getThreads, saveThreads, generateId, type ChatMessage } from "@/lib/storage"
import { isAdminAuthed } from "@/lib/auth"

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await req.json()
    const text = String(body.text || "").trim().slice(0, 2000)
    if (!text) return NextResponse.json({ error: "Message is empty" }, { status: 400 })

    const threads = await getThreads()
    const idx = threads.findIndex((t) => t.id === id)
    if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })

    const admin = await isAdminAuthed()
    const requestedAdmin = body.author === "admin"
    if (requestedAdmin && !admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    const author: "user" | "admin" = requestedAdmin ? "admin" : "user"

    const now = new Date().toISOString()
    const msg: ChatMessage = {
      id: generateId("m"),
      author,
      text,
      createdAt: now,
      readByUser: author === "user",
      readByAdmin: author === "admin",
    }
    threads[idx].messages.push(msg)
    threads[idx].updatedAt = now
    if (threads[idx].status === "closed") threads[idx].status = "open"

    await saveThreads(threads)
    return NextResponse.json(threads[idx], { status: 201 })
  } catch (err) {
    console.log("[v0] reply POST error:", err)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
