import { NextResponse } from "next/server"
import {
  getThreads,
  saveThreads,
  generateId,
  type MessageThread,
  type ChatMessage,
} from "@/lib/storage"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const name = String(body.name || "").trim()
    const subject = String(body.subject || "New enquiry").trim().slice(0, 120)
    const initialText = String(body.initialText || "").trim().slice(0, 2000)

    if (!name || !initialText) {
      return NextResponse.json(
        { error: "Name and message are required" },
        { status: 400 },
      )
    }

    const phone = body.phone ? String(body.phone).replace(/\D/g, "").slice(0, 12) : undefined
    const email = body.email ? String(body.email).trim().slice(0, 120) : undefined

    const now = new Date().toISOString()
    const firstMsg: ChatMessage = {
      id: generateId("m"),
      author: "user",
      text: initialText,
      createdAt: now,
      readByUser: true,
      readByAdmin: false,
    }

    const thread: MessageThread = {
      id: generateId("th"),
      name: name.slice(0, 80),
      phone,
      email,
      subject,
      eventDate: body.eventDate ? String(body.eventDate) : undefined,
      durationDays: body.durationDays ? Number(body.durationDays) : undefined,
      messages: [firstMsg],
      status: "open",
      createdAt: now,
      updatedAt: now,
    }

    const threads = await getThreads()
    threads.push(thread)
    await saveThreads(threads)

    return NextResponse.json(thread, { status: 201 })
  } catch (err) {
    console.log("[v0] message POST error:", err)
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
