"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, Images, Calendar, MessageSquare, Star, LogOut } from "lucide-react"
import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: Calendar },
  { href: "/admin/messages", label: "Messages", icon: MessageSquare },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/photos", label: "Photos", icon: Images },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" })
    router.push("/")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-[var(--cream)]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-border">
        <div className="flex items-center justify-between px-4 md:px-8 h-16">
          <div className="flex items-center gap-4">
            <Logo compact />
            <div className="hidden md:block text-sm text-ink-muted">
              Admin Panel — Sri Mahalakshmi Marriage Hall
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-[var(--maroon)] hover:bg-[var(--maroon)] hover:text-[var(--gold)] transition"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden md:flex w-60 flex-col border-r border-border bg-white min-h-[calc(100vh-64px)]">
          <nav className="p-4 flex flex-col gap-1">
            {NAV.map((n) => {
              const active = pathname === n.href
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-[var(--maroon)] text-[var(--gold)]"
                      : "text-ink hover:bg-[var(--cream)] hover:text-[var(--maroon)]",
                  )}
                >
                  <n.icon className="h-4 w-4" />
                  {n.label}
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Mobile nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white border-t border-border flex">
          {NAV.map((n) => {
            const active = pathname === n.href
            return (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "flex-1 flex flex-col items-center gap-1 py-3 text-[11px] font-medium",
                  active ? "text-[var(--maroon)]" : "text-ink-muted",
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            )
          })}
        </nav>

        <main className="flex-1 p-4 md:p-8 pb-24 md:pb-8">{children}</main>
      </div>
    </div>
  )
}
