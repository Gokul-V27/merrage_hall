import Link from "next/link"
import { Facebook, Instagram, Youtube, Phone, Mail, MapPin } from "lucide-react"
import { Logo } from "@/components/logo"
import { HALL_INFO } from "@/lib/pricing"

export function Footer() {
  return (
    <footer className="relative mt-16 bg-[var(--maroon-dark)] text-white/90 overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <img
          src="/image/Whisk_b2b01ec1f0134bdb65845b329919112ddr.jpeg"
          alt=""
          className="w-full h-full object-cover opacity-15 grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--maroon-dark)]/90 via-[var(--maroon-dark)]/95 to-[var(--maroon-dark)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 md:px-8 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="bg-white rounded-xl p-3 inline-block">
            <Logo />
          </div>
          <p className="mt-4 text-sm text-white/80 leading-relaxed">
            Creating timeless moments in a setting that blends tradition, elegance, and warmth since {HALL_INFO.establishedYear}.
          </p>
        </div>

        <div>
          <h4 className="font-serif text-lg font-bold text-[var(--gold)] mb-4">Quick Links</h4>
          <ul className="flex flex-col gap-2 text-sm">
            <li><Link href="/" className="hover:text-[var(--gold)]">Home</Link></li>
            <li><Link href="/gallery" className="hover:text-[var(--gold)]">Gallery</Link></li>
            <li><Link href="/booking" className="hover:text-[var(--gold)]">Book Now</Link></li>
            <li><Link href="/#contact" className="hover:text-[var(--gold)]">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-bold text-[var(--gold)] mb-4">Get in Touch</h4>
          <ul className="flex flex-col gap-3 text-sm">
            <li className="flex items-start gap-2">
              <Phone className="h-4 w-4 mt-0.5 text-[var(--gold)]" />
              <a href={`tel:${HALL_INFO.phoneRaw}`} className="hover:text-[var(--gold)]">{HALL_INFO.phone}</a>
            </li>
            <li className="flex items-start gap-2">
              <Mail className="h-4 w-4 mt-0.5 text-[var(--gold)]" />
              <a href={`mailto:${HALL_INFO.email}`} className="hover:text-[var(--gold)]">{HALL_INFO.email}</a>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 text-[var(--gold)]" />
              <span>
                {HALL_INFO.address.line1}, {HALL_INFO.address.line2}<br />
                {HALL_INFO.address.city}, {HALL_INFO.address.state} — {HALL_INFO.address.pin}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-serif text-lg font-bold text-[var(--gold)] mb-4">Follow Us</h4>
          <div className="flex gap-3">
            <a href="#" aria-label="Facebook" className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[var(--gold)] hover:text-[var(--maroon)] transition">
              <Facebook className="h-4 w-4" />
            </a>
            <a href="#" aria-label="Instagram" className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[var(--gold)] hover:text-[var(--maroon)] transition">
              <Instagram className="h-4 w-4" />
            </a>
            <a href="#" aria-label="YouTube" className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-[var(--gold)] hover:text-[var(--maroon)] transition">
              <Youtube className="h-4 w-4" />
            </a>
          </div>
          <p className="mt-6 text-xs text-white/60">
            Open {HALL_INFO.hours}
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-5 text-xs text-white/60 flex flex-col md:flex-row items-center justify-between gap-2">
          <p>© {new Date().getFullYear()} {HALL_INFO.name}. All rights reserved.</p>
          <p>Crafted with love for your special day.</p>
        </div>
      </div>
    </footer>
  )
}
