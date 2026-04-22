"use client"

import { useEffect, useMemo, useState } from "react"
import useSWR from "swr"
import { ChevronLeft, ChevronRight, X, ZoomIn, Camera } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Photo } from "@/lib/types"

const CATEGORIES = ["All", "Hall Interior", "Ceremony", "Reception", "Decoration"]

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function GalleryGrid() {
  const { data: photos, isLoading } = useSWR<Photo[]>("/api/photos", fetcher, {
    fallbackData: [],
  })
  const [category, setCategory] = useState("All")
  const [openIdx, setOpenIdx] = useState<number | null>(null)

  const filtered = useMemo(() => {
    if (!photos) return []
    return category === "All" ? photos : photos.filter((p) => p.category === category)
  }, [photos, category])

  useEffect(() => {
    if (openIdx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIdx(null)
      if (e.key === "ArrowRight") setOpenIdx((i) => (i === null ? 0 : (i + 1) % filtered.length))
      if (e.key === "ArrowLeft")
        setOpenIdx((i) => (i === null ? 0 : (i - 1 + filtered.length) % filtered.length))
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [openIdx, filtered.length])

  if (isLoading) {
    return (
      <div className="masonry">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-xl bg-[var(--cream-dark)] animate-pulse" style={{ height: 240 + (i % 3) * 80 }} />
        ))}
      </div>
    )
  }

  if (!filtered.length) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="h-20 w-20 rounded-full bg-[var(--cream-dark)] text-[var(--maroon)] flex items-center justify-center mb-4">
          <Camera className="h-9 w-9" />
        </div>
        <h3 className="font-serif text-2xl font-bold text-[var(--maroon)]">
          Photos coming soon
        </h3>
        <p className="mt-2 text-ink-muted">Check back later — we&apos;re adding new memories every week.</p>
      </div>
    )
  }

  return (
    <>
      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-medium transition border",
              category === c
                ? "bg-[var(--maroon)] text-[var(--gold)] border-[var(--maroon)]"
                : "bg-white text-ink border-border hover:border-[var(--maroon)] hover:text-[var(--maroon)]",
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Masonry grid */}
      <div className="masonry animate-fade-in" key={category}>
        {filtered.map((p, idx) => (
          <button
            key={p.id}
            onClick={() => setOpenIdx(idx)}
            className="group relative block w-full overflow-hidden rounded-xl bg-white card-soft text-left"
          >
            <img
              src={p.url || "/placeholder.svg"}
              alt={p.title}
              className="w-full h-auto object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition flex items-end p-4">
              <div className="flex items-center justify-between w-full text-white">
                <div>
                  <div className="font-semibold text-sm">{p.title}</div>
                  <div className="text-xs text-white/80">{p.category}</div>
                </div>
                <div className="h-9 w-9 rounded-full bg-[var(--gold)] text-[var(--maroon)] flex items-center justify-center">
                  <ZoomIn className="h-4 w-4" />
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {openIdx !== null && filtered[openIdx] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 animate-fade-in flex items-center justify-center p-4"
          onClick={() => setOpenIdx(null)}
        >
          <button
            aria-label="Close"
            onClick={() => setOpenIdx(null)}
            className="absolute top-4 right-4 h-11 w-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <X className="h-5 w-5" />
          </button>
          <button
            aria-label="Previous"
            onClick={(e) => {
              e.stopPropagation()
              setOpenIdx((i) => (i === null ? 0 : (i - 1 + filtered.length) % filtered.length))
            }}
            className="absolute left-4 md:left-8 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            aria-label="Next"
            onClick={(e) => {
              e.stopPropagation()
              setOpenIdx((i) => (i === null ? 0 : (i + 1) % filtered.length))
            }}
            className="absolute right-4 md:right-8 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div
            className="relative max-w-5xl max-h-[85vh] w-full flex flex-col animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={filtered[openIdx].url || "/placeholder.svg"}
              alt={filtered[openIdx].title}
              className="mx-auto max-h-[75vh] w-auto rounded-xl object-contain"
            />
            <div className="mt-4 text-center text-white">
              <div className="font-serif text-xl font-bold">{filtered[openIdx].title}</div>
              <div className="text-sm text-white/70">
                {filtered[openIdx].category} · {openIdx + 1} of {filtered.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
