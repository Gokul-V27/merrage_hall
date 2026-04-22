"use client"

import { useState } from "react"
import useSWR from "swr"
import { Inbox, MessageSquareOff, Phone, Mail, Loader2, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ThreadView } from "@/components/messaging/thread-view"
import { toast } from "sonner"

type Summary = {
  id: string
  name: string
  phone?: string
  email?: string
  subject: string
  status: "open" | "closed"
  createdAt: string
  updatedAt: string
  messageCount: number
  unreadByAdmin: number
  lastMessage: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function fmtRel(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return "just now"
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export function AdminMessagesPanel() {
  const { data, mutate, isLoading } = useSWR<Summary[]>("/api/admin/messages", fetcher, {
    refreshInterval: 5000,
  })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const threads = data || []
  const selected = threads.find((t) => t.id === selectedId)
  const totalUnread = threads.reduce((s, t) => s + t.unreadByAdmin, 0)

  async function deleteThread(id: string) {
    if (!confirm("Delete this conversation permanently?")) return
    setBusy(true)
    try {
      const res = await fetch(`/api/messages/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error()
      if (selectedId === id) setSelectedId(null)
      await mutate()
      toast.success("Conversation deleted")
    } catch {
      toast.error("Could not delete")
    } finally {
      setBusy(false)
    }
  }

  async function toggleStatus(id: string, next: "open" | "closed") {
    try {
      const res = await fetch(`/api/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      })
      if (!res.ok) throw new Error()
      await mutate()
    } catch {
      toast.error("Could not update status")
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr] min-h-[70vh]">
      {/* Thread list */}
      <div className="rounded-xl bg-white border border-border overflow-hidden flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-[var(--cream)]">
          <div className="flex items-center gap-2">
            <Inbox className="h-4 w-4 text-[var(--maroon)]" />
            <span className="font-serif font-bold text-[var(--maroon)]">Inbox</span>
          </div>
          {totalUnread > 0 && (
            <span className="bg-[var(--maroon)] text-[var(--gold)] text-xs font-bold rounded-full px-2 py-0.5">
              {totalUnread} new
            </span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoading && !data && (
            <div className="p-6 text-center text-ink-muted flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading...
            </div>
          )}
          {!isLoading && threads.length === 0 && (
            <div className="p-8 text-center text-ink-muted">
              <MessageSquareOff className="h-8 w-8 mx-auto text-ink-muted/60 mb-2" />
              <div className="text-sm">No conversations yet.</div>
              <div className="text-xs mt-1">Messages from /contact will appear here.</div>
            </div>
          )}
          <ul>
            {threads.map((t) => {
              const active = t.id === selectedId
              return (
                <li key={t.id}>
                  <button
                    onClick={() => setSelectedId(t.id)}
                    className={cn(
                      "w-full text-left px-4 py-3 border-b border-border transition flex flex-col gap-1",
                      active
                        ? "bg-[var(--maroon)] text-white"
                        : "hover:bg-[var(--cream)]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={cn("font-semibold truncate", active ? "text-white" : "text-[var(--maroon)]")}>
                        {t.name}
                      </span>
                      <span className={cn("text-[10px] flex-shrink-0", active ? "text-white/70" : "text-ink-muted")}>
                        {fmtRel(t.updatedAt)}
                      </span>
                    </div>
                    <div className={cn("text-xs truncate", active ? "text-white/85" : "text-ink-muted")}>
                      {t.subject}
                    </div>
                    <div className={cn("text-xs truncate", active ? "text-white/70" : "text-ink")}>
                      {t.lastMessage}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      {t.unreadByAdmin > 0 && !active && (
                        <span className="bg-[var(--gold)] text-[var(--maroon-dark)] text-[10px] font-bold rounded-full px-2 py-0.5">
                          {t.unreadByAdmin} unread
                        </span>
                      )}
                      <span className={cn(
                        "text-[10px] capitalize",
                        active ? "text-white/70" : t.status === "open" ? "text-green-700" : "text-ink-muted",
                      )}>
                        {t.status}
                      </span>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Thread view */}
      <div className="flex flex-col gap-3">
        {selected ? (
          <>
            <div className="rounded-xl bg-white border border-border p-4 flex flex-wrap items-center gap-3 justify-between">
              <div className="min-w-0">
                <div className="font-semibold text-[var(--maroon)]">{selected.name}</div>
                <div className="text-xs text-ink-muted flex flex-wrap gap-x-3">
                  {selected.phone && (
                    <a href={`tel:${selected.phone}`} className="inline-flex items-center gap-1 hover:text-[var(--maroon)]">
                      <Phone className="h-3 w-3" /> {selected.phone}
                    </a>
                  )}
                  {selected.email && (
                    <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-1 hover:text-[var(--maroon)]">
                      <Mail className="h-3 w-3" /> {selected.email}
                    </a>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => toggleStatus(selected.id, selected.status === "open" ? "closed" : "open")}
                  className="rounded-full h-8 text-xs border-border"
                >
                  Mark {selected.status === "open" ? "closed" : "open"}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() => deleteThread(selected.id)}
                  className="h-8 rounded-full border-red-300 text-red-600 hover:bg-red-600 hover:text-white hover:border-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <ThreadView threadId={selected.id} role="admin" />
          </>
        ) : (
          <div className="rounded-xl bg-white border border-border p-16 text-center text-ink-muted">
            <Inbox className="h-8 w-8 mx-auto mb-3 text-ink-muted/60" />
            <p>Select a conversation from the list to view messages and reply.</p>
          </div>
        )}
      </div>
    </div>
  )
}
