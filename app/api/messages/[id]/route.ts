import { NextResponse } from "next/server"
import { getThreads, saveThreads } from "@/lib/storage"
import { isAdminAuthed } from "@/lib/auth"

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const threads = await getThreads()
  const idx = threads.findIndex((t) => t.id === id)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const admin = await isAdminAuthed()
  const url = new URL(req.url)
  const markRead = url.searchParams.get("markRead") === "1"

  if (markRead) {
    let dirty = false
    for (const m of threads[idx].messages) {
      if (admin && !m.readByAdmin && m.author === "user") {
        m.readByAdmin = true
        dirty = true
      }
      if (!admin && !m.readByUser && m.author === "admin") {
        m.readByUser = true
        dirty = true
      }
    }
    if (dirty) await saveThreads(threads)
  }

  return NextResponse.json(threads[idx])
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const threads = await getThreads()
  const idx = threads.findIndex((t) => t.id === id)
  if (idx === -1) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (body.status && ["open", "closed"].includes(body.status)) {
    threads[idx].status = body.status
    threads[idx].updatedAt = new Date().toISOString()
  }
  await saveThreads(threads)
  return NextResponse.json(threads[idx])
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthed())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const { id } = await params
  const threads = await getThreads()
  const next = threads.filter((t) => t.id !== id)
  if (next.length === threads.length) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }
  await saveThreads(next)
  return NextResponse.json({ ok: true })
}
