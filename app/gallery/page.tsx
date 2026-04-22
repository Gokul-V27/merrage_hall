import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { GalleryGrid } from "@/components/gallery/gallery-grid"

export const metadata = {
  title: "Gallery — Sri Mahalakshmi Marriage Hall",
  description: "A visual tour through our hall, ceremonies, and celebrations.",
}

export default function GalleryPage() {
  return (
    <main className="min-h-screen bg-cream">
      <Navbar />
      <section className="mx-auto max-w-7xl px-4 md:px-8 py-16 md:py-24">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold tracking-[0.25em] uppercase text-[var(--gold)]">
            Our Gallery
          </span>
          <h1 className="mt-3 font-serif text-4xl md:text-6xl font-bold text-[var(--maroon)] text-balance">
            Our Beautiful Hall
          </h1>
          <p className="mt-4 text-ink-muted text-lg text-pretty">
            Every corner tells a story.
          </p>
        </div>
        <GalleryGrid />
      </section>
      <Footer />
    </main>
  )
}
