import type { LucideIcon } from "lucide-react"

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="rounded-xl bg-white border border-border p-5 card-soft">
      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
        <Icon className="h-4 w-4 text-[var(--gold)]" />
        {label}
      </div>
      <div className="mt-3 font-serif text-3xl font-bold text-[var(--maroon)]">{value}</div>
      {sub && <div className="text-xs text-ink-muted mt-1">{sub}</div>}
    </div>
  )
}
