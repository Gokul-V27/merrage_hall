"use client"

import Link from "next/link"
import { useEffect, useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { HALL_INFO } from "@/lib/pricing"
import { Play } from "lucide-react"
import { cn } from "@/lib/utils"
import useEmblaCarousel from "embla-carousel-react"

const HERO_IMAGES = [
  "/image/Whisk_a0316931c1d261593514fe8152dc8fdbdr.jpeg",
  "/image/Whisk_a735f0b70147f15a2a7434095cc58e9adr.jpeg",
]

export function HeroSection() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, duration: 30 })
  const [selectedIndex, setSelectedIndex] = useState(0)

  const onSelect = useCallback(() => {
    if (!emblaApi) return
    setSelectedIndex(emblaApi.selectedScrollSnap())
  }, [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
    onSelect()
    emblaApi.on("select", onSelect)
    emblaApi.on("reInit", onSelect)
  }, [emblaApi, onSelect])

  useEffect(() => {
    if (!emblaApi) return
    const timer = setInterval(() => {
      emblaApi.scrollNext()
    }, 5000)
    return () => clearInterval(timer)
  }, [emblaApi])

  const scrollTo = useCallback((index: number) => {
    if (!emblaApi) return
    emblaApi.scrollTo(index)
  }, [emblaApi])

  return (
    <section className="relative w-full overflow-hidden">
      <div className="relative h-[640px] md:h-[720px] w-full" ref={emblaRef}>
        <div className="flex h-full">
          {HERO_IMAGES.map((src, idx) => (
            <div key={src} className="relative flex-[0_0_100%] min-w-0 h-full">
              <img
                src={src}
                alt="Premium Marriage Hall Interior"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
              <div className="absolute inset-0 bg-gradient-to-r from-[var(--maroon-dark)]/40 via-transparent to-transparent" />
            </div>
          ))}
        </div>

        <div className="absolute inset-0 pointer-events-none z-10 mx-auto max-w-7xl px-4 md:px-8 h-full flex flex-col items-center justify-center text-center text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/60 bg-black/30 px-4 py-1.5 text-xs font-medium tracking-[0.2em] uppercase text-[var(--gold)] backdrop-blur mb-6 animate-fade-in">
            Est. {HALL_INFO.establishedYear} · {HALL_INFO.city}
          </div>
          <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-balance leading-[1.05] max-w-4xl animate-fade-in">
            Where Memories Are <span className="text-[var(--gold)] italic">Made Forever</span>
          </h1>
          <p className="mt-6 text-base md:text-xl text-white/90 max-w-2xl text-pretty animate-fade-in">
            Premium Marriage Hall in {HALL_INFO.city}. A graceful space designed for ceremonies, receptions, and the moments you&apos;ll cherish for a lifetime.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4 animate-fade-in pointer-events-auto">
            <div className="flex gap-2 mb-4 sm:mb-0 sm:absolute sm:bottom-10 sm:left-1/2 sm:-translate-x-1/2">
              {HERO_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => scrollTo(i)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    selectedIndex === i ? "w-8 bg-[var(--gold)]" : "w-2 bg-white/40"
                  )}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>

            <Button
              asChild
              size="lg"
              className="bg-[var(--gold)] hover:bg-[var(--gold-soft)] text-[var(--maroon-dark)] font-semibold rounded-full px-8 h-12"
            >
              <Link href="/booking">Book Your Date</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/80 border-2 text-white bg-white/10 hover:bg-white hover:text-[var(--maroon)] rounded-full px-8 h-12 backdrop-blur"
            >
              <Link href="/gallery">
                <Play className="h-4 w-4 mr-2" fill="currentColor" />
                Take a Virtual Tour
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}


