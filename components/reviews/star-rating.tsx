"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

export function StarRating({
  value,
  onChange,
  size = 20,
  readOnly = false,
  label = "Rating",
}: {
  value: number
  onChange?: (n: number) => void
  size?: number
  readOnly?: boolean
  label?: string
}) {
  return (
    <div
      className="inline-flex items-center gap-1"
      role={readOnly ? "img" : "radiogroup"}
      aria-label={readOnly ? `${value} out of 5 stars` : label}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value)
        const Cmp = readOnly ? "span" : "button"
        return (
          <Cmp
            key={n}
            type={readOnly ? undefined : "button"}
            role={readOnly ? undefined : "radio"}
            aria-checked={!readOnly && value === n ? true : undefined}
            aria-label={readOnly ? undefined : `${n} star${n > 1 ? "s" : ""}`}
            onClick={readOnly ? undefined : () => onChange?.(n)}
            className={cn(
              "text-[var(--gold)] leading-none",
              !readOnly && "transition-transform hover:scale-110 cursor-pointer",
            )}
          >
            <Star
              style={{ width: size, height: size }}
              fill={filled ? "currentColor" : "none"}
              className={filled ? "text-[var(--gold)]" : "text-[var(--gold)]/40"}
              strokeWidth={1.6}
            />
          </Cmp>
        )
      })}
    </div>
  )
}
