export const DAY_ONE_PRICE = 75000
export const DAY_TWO_PRICE = 130000
export const ADDITIONAL_DAY_PRICE = 55000 // each day beyond 2
export const MAX_BOOKING_DAYS = 14

export const SERVICE_ADDONS: Record<string, number> = {
  Catering: 25000,
  Decoration: 20000,
  "Sound & Lighting": 10000,
  "Bridal Room": 0,
  Photography: 15000,
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Flexible pricing: day 1 = 75k, day 2 = +55k (total 130k),
 *  each additional day beyond 2 = +55k. Services added on top. */
export function basePriceForDays(days: number): number {
  const d = Math.max(1, Math.floor(days))
  if (d === 1) return DAY_ONE_PRICE
  if (d === 2) return DAY_TWO_PRICE
  return DAY_TWO_PRICE + (d - 2) * ADDITIONAL_DAY_PRICE
}

export function calculatePrice(days: number, services: string[]) {
  const base = basePriceForDays(days)
  const addons = services.reduce((sum, s) => sum + (SERVICE_ADDONS[s] || 0), 0)
  return { base, addons, total: base + addons }
}

export const HALL_INFO = {
  name: "Sri Mahalakshmi Marriage Hall",
  phone: "+91 98765 43210",
  phoneRaw: "+919876543210",
  whatsapp: "https://wa.me/919876543210",
  email: "bookings@srimahalakshmi.com",
  city: "Chennai",
  address: {
    line1: "123 Temple Street",
    line2: "T. Nagar",
    city: "Chennai",
    state: "Tamil Nadu",
    pin: "600017",
    landmark: "Near Ranganathan Street",
  },
  hours: "Mon–Sun, 8:00 AM – 8:00 PM",
  capacity: 500,
  establishedYear: 1998,
  eventsHosted: "2000+",
}
