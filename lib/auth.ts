import { cookies } from "next/headers"

export async function isAdminAuthed(): Promise<boolean> {
  const jar = await cookies()
  return jar.get("admin_session")?.value === "ok"
}

/** Alias kept for API routes written after the initial scaffold. */
export async function isAdmin(): Promise<boolean> {
  return isAdminAuthed()
}
