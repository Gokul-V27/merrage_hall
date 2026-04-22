import Link from "next/link"
import { Flower2 } from "lucide-react"

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2 group">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--maroon)] text-[var(--gold)] shadow-sm">
        <Flower2 className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-tight">
          <span className="font-serif text-lg font-bold text-[var(--maroon)] tracking-tight">
            Sri Mahalakshmi
          </span>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--gold)] font-semibold">
            Marriage Hall
          </span>
        </span>
      )}
    </Link>
  )
}
