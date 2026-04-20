// Frontend → calls our Express backend → backend calls SimplyBook Admin API
// This avoids CORS issues with direct SimplyBook calls from browser

const BACKEND = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3000'

// ── Availability ──────────────────────────────────────────────────────────────

export interface ServiceAvailability {
  serviceId:   number
  serviceName: string
  hasSlots:    boolean
  slots:       string[]
}

// ── Demo mock: multiple dates with different occupancy levels ─────────────────
// Remove this block when going to production

// Fully booked: all 3 services taken
const DEMO_FULL: Record<string, number[]> = {
  '2026-04-04': [2, 3, 4],
  '2026-04-11': [2, 3, 4],
  '2026-04-18': [2, 3, 4],
  '2026-04-25': [2, 3, 4],
  '2026-05-01': [2, 3, 4],
  '2026-05-09': [2, 3, 4],
}
// Busy: small & medium tables booked, large available
const DEMO_BUSY: Record<string, number[]> = {
  '2026-04-05': [2, 3],
  '2026-04-10': [2, 3],
  '2026-04-12': [2, 3],
  '2026-04-17': [2, 3],
  '2026-04-24': [2, 3],
  '2026-05-02': [2, 3],
  '2026-05-08': [2, 3],
}
// Moderate: only small tables booked
const DEMO_MODERATE: Record<string, number[]> = {
  '2026-04-06': [2],
  '2026-04-09': [2],
  '2026-04-13': [2],
  '2026-04-16': [2],
  '2026-04-23': [2],
  '2026-05-07': [2],
  '2026-05-14': [2],
}

// All service IDs we care about — hardcoded to avoid forward-reference
const ALL_SERVICE_IDS = [2, 3, 4]

export async function getServiceAvailability(date: string): Promise<Record<number, boolean>> {
  // Start with all services as available
  const result: Record<number, boolean> = {}
  ALL_SERVICE_IDS.forEach(id => { result[id] = true })

  // Check demo mocks — they only mark specific services as false
  const blockedIds = [
    ...(DEMO_FULL[date] ?? []),
    ...(DEMO_BUSY[date] ?? []),
    ...(DEMO_MODERATE[date] ?? []),
  ]
  if (blockedIds.length > 0) {
    blockedIds.forEach(id => { result[id] = false })
    return result
  }

  try {
    const res = await fetch(`${BACKEND}/api/booking/availability?date=${date}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data: { availability: ServiceAvailability[] } = await res.json()
    // Override defaults with real API data
    data.availability.forEach(a => { result[a.serviceId] = a.hasSlots })
  } catch {
    // On network error, return all available (safe fallback)
  }
  return result
}

export async function getSlotsForService(date: string, serviceId: number): Promise<string[]> {
  // Check if this service is blocked in demo
  const blocked = [
    ...(DEMO_FULL[date] ?? []),
    ...(DEMO_BUSY[date] ?? []),
    ...(DEMO_MODERATE[date] ?? []),
  ]
  if (blocked.includes(serviceId)) return []

  try {
    const res = await fetch(`${BACKEND}/api/booking/availability?date=${date}`)
    if (!res.ok) return TIME_SLOTS_DEFAULT
    const data: { availability: ServiceAvailability[] } = await res.json()
    const svc = data.availability.find(a => a.serviceId === serviceId)
    // If service not found in response, return default slots (API may not list all)
    return svc?.slots?.length ? svc.slots : TIME_SLOTS_DEFAULT
  } catch {
    return TIME_SLOTS_DEFAULT
  }
}

// Default time slots when API is unavailable
const TIME_SLOTS_DEFAULT = [
  '12:00','12:30','13:00','13:30','14:00','14:30',
  '15:00','15:30','16:00','16:30','17:00','17:30',
  '18:00','18:30','19:00','19:30','20:00','20:30',
  '21:00','21:30','22:00',
]

// ── Service IDs ────────────────────────────────────────────────────────────────
export const SERVICE_IDS: Record<string, number> = { table2: 2, table4: 3, table15: 4 }

export async function fetchServices() { return [] }

export function pickServiceId(seats: number): number {
  if (seats <= 2)  return SERVICE_IDS.table2
  if (seats <= 14) return SERVICE_IDS.table4
  return             SERVICE_IDS.table15
}

// ── Booking ───────────────────────────────────────────────────────────────────

export interface BookingPayload {
  serviceId:  number
  date:       string
  time:       string
  firstName:  string
  lastName:   string
  email:      string
  phone:      string
  comment:    string
  callMeBack: boolean
  seats?:     number
}

export async function createBooking(p: BookingPayload): Promise<string> {
  const res = await fetch(`${BACKEND}/api/booking/create`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      seats:      p.seats ?? 2,
      date:       p.date,
      time:       p.time,
      firstName:  p.firstName,
      lastName:   p.lastName,
      email:      p.email,
      phone:      p.phone,
      comment:    p.comment,
      callMeBack: p.callMeBack,
    }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`)
  return data.booking?.bookingId ?? 'confirmed'
}
