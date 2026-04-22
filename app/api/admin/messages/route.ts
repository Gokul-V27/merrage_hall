import { NextResponse } from "next/server"
import { getThreads } from "@/lib/storage"
import { isAdminAuthed } from "@/lib/auth"

export async function GET() {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const threads = await getThreads()
  const sorted = [...threads].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const summaries = sorted.map((t) => ({
    id: t.id,
    name: t.name,
    phone: t.phone,
    email: t.email,
    subject: t.subject,
    status: t.status,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
    messageCount: t.messages.length,
    unreadByAdmin: t.messages.filter((m) => m.author === "user" && !m.readByAdmin).length,
    lastMessage: t.messages[t.messages.length - 1]?.text.slice(0, 120) || "",
  }))
  return NextResponse.json(summaries)
}
