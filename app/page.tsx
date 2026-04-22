import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { HeroSection } from "@/components/home/hero-section"
import { AboutSection } from "@/components/home/about-section"
import { FeaturesSection } from "@/components/home/features-section"
import { PricingSection } from "@/components/home/pricing-section"
import { GalleryPreview } from "@/components/home/gallery-preview"
import { TestimonialsSection } from "@/components/home/testimonials-section"
import { ContactSection } from "@/components/home/contact-section"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-cream">
      <Navbar />
      <HeroSection />
      <AboutSection />
      <FeaturesSection />
      <PricingSection />
      <GalleryPreview />
      <TestimonialsSection />
      <ContactSection />
      <Footer />
    </main>
  )
}
