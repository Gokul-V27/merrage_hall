import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"
import { getPhotos } from "@/lib/storage"

export async function GalleryPreview() {
  const photos = (await getPhotos()).slice(0, 6)

  return (
    <section className="bg-[var(--cream-dark)]/60">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
              Gallery
            </span>
            <h2 className="mt-3 font-serif text-3xl md:text-5xl font-bold text-[var(--maroon)] text-balance">
              A glimpse of our moments
            </h2>
            <p className="mt-4 text-ink-muted text-pretty">
              Every photograph tells the story of a family&apos;s happiest day. Explore our gallery for inspiration.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="self-start border-[var(--maroon)] text-[var(--maroon)] hover:bg-[var(--maroon)] hover:text-[var(--gold)] rounded-full"
          >
            <Link href="/gallery">
              View Full Gallery <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="masonry">
          {photos.map((p) => (
            <div key={p.id} className="group relative overflow-hidden rounded-xl bg-white card-soft">
              <img
                src={p.url || "/placeholder.svg"}
                alt={p.title}
                className="w-full h-auto object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition">
                <div className="text-white text-sm font-semibold">{p.title}</div>
                <div className="text-white/80 text-xs">{p.category}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
