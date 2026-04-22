import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }))
  const expected = process.env.ADMIN_PASSWORD || "admin123"
  if (password !== expected) {
    return NextResponse.json({ error: "Incorrect password. Please try again." }, { status: 401 })
  }
  const jar = await cookies()
  jar.set("admin_session", "ok", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  })
  return NextResponse.json({ ok: true })
}

export async function DELETE() {
  const jar = await cookies()
  jar.delete("admin_session")
  return NextResponse.json({ ok: true })
}
