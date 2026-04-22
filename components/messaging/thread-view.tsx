"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import useSWR from "swr"
import { Send, Loader2, CheckCheck, Circle, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import type { MessageThread } from "@/lib/types"

const fetcher = (url: string) => fetch(url).then((r) => {
  if (!r.ok) throw new Error("fetch_failed")
  return r.json()
})

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}
function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
}

export function ThreadView({
  threadId,
  role,
  onExit,
}: {
  threadId: string
  role: "user" | "admin"
  onExit?: () => void
}) {
  const { data: thread, mutate, error } = useSWR<MessageThread>(
    `/api/messages/${threadId}?markRead=1`,
    fetcher,
    { refreshInterval: 4000, revalidateOnFocus: true },
  )
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [thread?.messages.length])

  const groupedDays = useMemo(() => {
    if (!thread) return [] as { date: string; items: typeof thread.messages }[]
    const map = new Map<string, typeof thread.messages>()
    for (const m of thread.messages) {
      const key = m.createdAt.slice(0, 10)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(m)
    }
    return Array.from(map.entries()).map(([date, items]) => ({ date, items }))
  }, [thread])

  async function send() {
    const text = input.trim()
    if (!text || !thread) return
    setSending(true)
    try {
      const res = await fetch(`/api/messages/${thread.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, author: role }),
      })
      if (!res.ok) throw new Error("send_failed")
      const updated: MessageThread = await res.json()
      await mutate(updated, { revalidate: false })
      setInput("")
    } catch {
      // retry signal - leave text in input
    } finally {
      setSending(false)
    }
  }

  if (error) {
    return (
      <div className="rounded-2xl bg-white border border-border p-8 text-center text-ink-muted">
        Couldn&apos;t load this conversation. It may have been closed or removed.
        {onExit && (
          <div className="mt-4">
            <Button onClick={onExit} variant="outline" className="rounded-full">
              Start a new conversation
            </Button>
          </div>
        )}
      </div>
    )
  }

  if (!thread) {
    return (
      <div className="rounded-2xl bg-white border border-border p-10 text-center text-ink-muted">
        <Loader2 className="h-5 w-5 animate-spin mx-auto" />
        <div className="mt-2 text-sm">Loading conversation...</div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-border card-soft overflow-hidden flex flex-col h-[70vh] min-h-[480px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 px-5 py-4 bg-[var(--maroon)] text-white">
        <div className="min-w-0">
          <div className="font-semibold truncate">{thread.subject}</div>
          <div className="text-xs text-white/80 truncate">
            {role === "admin" ? thread.name : "Hall team"}
            {role === "admin" && thread.phone && ` · ${thread.phone}`}
            {thread.eventDate && ` · ${fmtDate(thread.eventDate)}`}
            {thread.durationDays && ` · ${thread.durationDays} day${thread.durationDays > 1 ? "s" : ""}`}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn(
            "inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full",
            thread.status === "open" ? "bg-[var(--gold)] text-[var(--maroon-dark)]" : "bg-white/20 text-white",
          )}>
            <Circle className="h-2 w-2 fill-current" />
            {thread.status}
          </span>
          {onExit && (
            <button
              onClick={onExit}
              aria-label="Close"
              className="h-8 w-8 rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto bg-[var(--cream)] px-4 py-5 space-y-5">
        {groupedDays.map(({ date, items }) => (
          <div key={date} className="space-y-2">
            <div className="flex items-center justify-center">
              <span className="text-[10px] uppercase tracking-wider text-ink-muted bg-white px-3 py-1 rounded-full border border-border">
                {fmtDate(date)}
              </span>
            </div>
            {items.map((m) => {
              const mine = m.author === role
              return (
                <div
                  key={m.id}
                  className={cn("flex flex-col", mine ? "items-end" : "items-start")}
                >
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap break-words",
                      mine
                        ? "bg-[var(--maroon)] text-white rounded-br-sm"
                        : "bg-white text-ink border border-border rounded-bl-sm",
                    )}
                  >
                    {m.text}
                  </div>
                  <div className={cn(
                    "flex items-center gap-1 mt-1 text-[10px] text-ink-muted px-1",
                    mine ? "" : "",
                  )}>
                    <span>{fmtTime(m.createdAt)}</span>
                    {mine && (
                      <CheckCheck className={cn(
                        "h-3 w-3",
                        (role === "user" ? m.readByAdmin : m.readByUser)
                          ? "text-[var(--maroon)]"
                          : "text-ink-muted/50",
                      )} />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Composer */}
      <form
        className="flex items-end gap-2 p-3 bg-white border-t border-border"
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              send()
            }
          }}
          rows={1}
          placeholder={`Reply as ${role === "admin" ? "the hall" : "yourself"}...`}
          className="flex-1 resize-none max-h-32 rounded-2xl border border-border bg-[var(--cream)] px-4 py-2.5 text-sm outline-none focus:border-[var(--gold)]"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={sending || !input.trim()}
          className="h-11 w-11 rounded-full bg-[var(--maroon)] text-white flex items-center justify-center hover:bg-[var(--maroon-dark)] disabled:opacity-50"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </form>
    </div>
  )
}
