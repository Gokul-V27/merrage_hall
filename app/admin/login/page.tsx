"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Lock, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/logo"

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState("admin123")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleLogin(pwd: string = password) {
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pwd }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.error || "Incorrect password. Please try again.")
      }
      router.push("/admin")
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setSubmitting(false)
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    await handleLogin()
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[var(--maroon-dark)] via-[var(--maroon)] to-[var(--maroon-dark)]">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl animate-scale-in">
        <div className="flex flex-col items-center">
          <div className="rounded-full bg-[var(--cream)] p-3 mb-4 border border-[var(--gold)]/20 shadow-inner">
            <Logo compact />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[var(--maroon)]">Admin Panel</h1>
          <p className="text-sm text-ink-muted mt-1 text-center italic">Manage your grand hall bookings & events</p>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="password" className="text-[var(--maroon-dark)] font-medium">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--maroon)]/40" />
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="pl-9 h-12 border-border focus:border-[var(--maroon)] focus:ring-[var(--maroon)]/20 transition-all rounded-xl"
                autoFocus
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm px-4 py-3 animate-shake">
              {error}
            </div>
          )}

          <div className="grid gap-3">
            <Button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] font-bold text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70"
            >
              {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Login Now"}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              onClick={() => handleLogin("admin123")}
              disabled={submitting}
              className="w-full h-12 rounded-xl border-2 border-[var(--maroon)]/20 text-[var(--maroon)] hover:bg-cream/50 font-semibold transition-all group"
            >
              <span className="flex items-center gap-2 group-hover:scale-105 transition-transform">
                Auto-fill & Enter Admin
              </span>
            </Button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-dashed border-border flex flex-col items-center gap-2">
          <p className="text-xs text-ink-muted text-center leading-relaxed">
            Authorized access only. Use the default dev password <code className="bg-cream px-2 py-0.5 rounded text-[var(--maroon-dark)] font-mono font-bold">admin123</code> for testing.
          </p>
        </div>
      </div>
    </main>
  )
}
