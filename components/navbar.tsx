"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { Menu, X, ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/reviews", label: "Reviews" },
  { href: "/booking", label: "Booking" },
  { href: "/contact", label: "Contact" },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-200",
        scrolled
          ? "bg-white/95 backdrop-blur shadow-[0_2px_16px_rgba(0,0,0,0.06)]"
          : "bg-white/80 backdrop-blur-sm",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <Logo />

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-medium text-ink hover:text-[var(--maroon)] transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            className="hidden md:inline-flex text-[var(--maroon)] hover:text-[var(--maroon-dark)] hover:bg-cream/50 font-medium"
          >
            <Link href="/admin" className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          </Button>
          <Button
            asChild
            className="hidden md:inline-flex bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] rounded-full px-6 font-semibold"
          >
            <Link href="/booking">Book Now</Link>
          </Button>
          <button
            aria-label="Toggle menu"
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-[var(--maroon)]"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-border bg-white animate-fade-in">
          <nav className="flex flex-col px-4 py-3">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="py-3 text-base font-medium text-ink hover:text-[var(--maroon)]"
              >
                {l.label}
              </Link>
            ))}
            <div className="flex flex-col gap-2 pt-2">
              <Button
                asChild
                variant="outline"
                className="border-[var(--maroon)] text-[var(--maroon)] hover:bg-cream/50 rounded-full font-semibold"
              >
                <Link href="/admin" onClick={() => setOpen(false)}>
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Admin Portal
                </Link>
              </Button>
              <Button
                asChild
                className="bg-[var(--maroon)] hover:bg-[var(--maroon-dark)] text-[var(--gold)] rounded-full font-semibold"
              >
                <Link href="/booking" onClick={() => setOpen(false)}>
                  Book Now
                </Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
