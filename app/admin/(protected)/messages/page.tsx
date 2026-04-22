import { AdminMessagesPanel } from "@/components/admin/admin-messages-panel"

export default function AdminMessagesPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-3xl md:text-4xl font-bold text-[var(--maroon)]">
          Messages
        </h1>
        <p className="text-ink-muted mt-1 text-sm">
          Real-time conversations with guests and prospective clients. Updates every few seconds.
        </p>
      </div>
      <AdminMessagesPanel />
    </div>
  )
}
