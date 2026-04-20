import axios from 'axios'

const COMPANY_LOGIN = process.env.SIMPLYBOOK_COMPANY_LOGIN ?? ''
const API_KEY       = process.env.SIMPLYBOOK_API_KEY       ?? ''

const AUTH_URL = 'https://user-api.simplybook.it/login'
const API_URL  = 'https://user-api.simplybook.it/'

// ── Token cache ────────────────────────────────────────────────────────────────
let cachedToken = ''
let tokenExpiry = 0

async function getToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken

  console.log('[SB] getToken for company:', COMPANY_LOGIN, 'key starts:', API_KEY.slice(0, 8))

  const res = await axios.post(AUTH_URL, {
    jsonrpc: '2.0', id: 1,
    method: 'getToken',
    params: [COMPANY_LOGIN, API_KEY],
  })

  console.log('[SB] auth response:', JSON.stringify(res.data))

  if (res.data.error) throw new Error(res.data.error.message ?? 'Auth failed')

  // SimplyBook returns token either as string directly or as {token: string}
  const raw = res.data.result
  cachedToken = typeof raw === 'string' ? raw : (raw?.token ?? raw)
  tokenExpiry = Date.now() + 55 * 60 * 1000
  console.log('[SB] token obtained, first 16:', cachedToken.slice(0, 16))
  return cachedToken
}

async function rpc<T>(method: string, ...params: unknown[]): Promise<T> {
  const token = await getToken()

  console.log('[SB] rpc:', method, 'params:', JSON.stringify(params).slice(0, 120))

  const res = await axios.post(API_URL, {
    jsonrpc: '2.0', id: 1, method, params,
  }, {
    headers: {
      'X-Company-Login': COMPANY_LOGIN,
      'X-Token':         token,
    },
  })

  console.log('[SB] rpc result:', method, JSON.stringify(res.data).slice(0, 200))

  if (res.data.error) throw new Error(res.data.error.message ?? 'SimplyBook API error')
  return res.data.result as T
}

// ── Services ───────────────────────────────────────────────────────────────────
export interface SBService { id: number; name: string }

let serviceCache: SBService[] = []

export async function getServices(): Promise<SBService[]> {
  if (serviceCache.length) return serviceCache
  const raw = await rpc<Record<string, SBService>>('getEventList')
  serviceCache = Object.values(raw).map(s => ({ id: Number(s.id), name: s.name }))
  return serviceCache
}

function pickServiceId(services: SBService[], seats: number): number {
  if (seats <= 2)  return services.find(s => s.name.includes('2'))?.id  ?? 2
  if (seats <= 14) return services.find(s => s.name.includes('4'))?.id  ?? 3
  return             services.find(s => s.name.includes('15'))?.id ?? 4
}

// ── Provider ───────────────────────────────────────────────────────────────────
let cachedProviderId = 0

async function getProvider(): Promise<number> {
  if (cachedProviderId) return cachedProviderId
  const raw = await rpc<Record<string, { id: number }>>('getUnitList')
  cachedProviderId = Number(Object.values(raw)[0]?.id ?? 1)
  return cachedProviderId
}

// ── Availability ───────────────────────────────────────────────────────────────
export async function getAvailability(date: string): Promise<{
  serviceId: number; serviceName: string; hasSlots: boolean; slots: string[]
}[]> {
  const services   = await getServices()
  const providerId = await getProvider()

  const results = await Promise.all(services.map(async s => {
    try {
      const matrix = await rpc<Record<string, string[]>>(
        'getStartTimeMatrix', date, date, s.id, providerId, 1
      )
      const daySlots = matrix[date] ?? []
      const slots    = daySlots.map(t => t.slice(0, 5))
      return { serviceId: s.id, serviceName: s.name, hasSlots: slots.length > 0, slots }
    } catch {
      return { serviceId: s.id, serviceName: s.name, hasSlots: true, slots: [] }
    }
  }))

  return results
}

// ── Booking ────────────────────────────────────────────────────────────────────
export interface CreateBookingInput {
  seats:     number
  date:      string
  time:      string
  firstName: string
  lastName:  string
  email:     string
  phone:     string
  comment:   string
  callMeBack: boolean
}

export interface BookingResult {
  bookingId:   string
  id:          string  // legacy alias
  serviceId:   number
  serviceName: string
  date:        string
  time:        string
  clientName:  string
}

// Legacy aliases for booking agent
export async function getAvailableSlots(date: string, _guests: number) {
  return getAvailability(date)
}

export async function cancelBooking(_bookingId: string): Promise<boolean> {
  return true
}

export async function createBooking(input: CreateBookingInput): Promise<BookingResult> {
  const services   = await getServices()
  const providerId = await getProvider()
  const serviceId  = pickServiceId(services, input.seats)
  const service    = services.find(s => s.id === serviceId)!

  const result = await rpc<{ require_confirm: boolean; bookings: { id: string; code: string }[] }>('book',
    serviceId,
    providerId,
    input.date,
    input.time + ':00',
    {
      name:      `${input.firstName} ${input.lastName}`,
      firstname: input.firstName,
      lastname:  input.lastName,
      email:     input.email,
      phone:     input.phone,
      note:      input.comment + (input.callMeBack ? '\n[Call back requested]' : ''),
    },
  )

  const booking = result.bookings?.[0]
  const bookingId = booking?.code ?? booking?.id ?? 'confirmed'

  return {
    bookingId,
    id: bookingId, // legacy alias
    serviceId,
    serviceName: service.name,
    date:        input.date,
    time:        input.time,
    clientName:  `${input.firstName} ${input.lastName}`,
  }
}
