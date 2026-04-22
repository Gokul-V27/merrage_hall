import { redirect } from "next/navigation"
import { isAdminAuthed } from "@/lib/auth"
import { AdminShell } from "@/components/admin/admin-shell"

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const authed = await isAdminAuthed()
  if (!authed) redirect("/admin/login")
  return <AdminShell>{children}</AdminShell>
}
