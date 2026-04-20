import { Router, Request, Response } from 'express'
import { getAvailability, createBooking } from '../services/simplybook'

const router = Router()

// ── Validation ─────────────────────────────────────────────────────────────────
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const TIME_RE = /^\d{2}:\d{2}$/

function validateBookingInput(body: Record<string, unknown>): string | null {
  const { date, time, firstName, lastName, email, phone } = body

  if (!date || !DATE_RE.test(String(date))) return 'Invalid date format (YYYY-MM-DD)'
  if (!time || !TIME_RE.test(String(time)))  return 'Invalid time format (HH:MM)'

  const d = new Date(String(date))
  if (isNaN(d.getTime()) || d < new Date(new Date().toDateString())) return 'Date must be today or in the future'

  if (!firstName || String(firstName).length < 1) return 'First name required'
  if (!lastName  || String(lastName).length < 1)  return 'Last name required'

  const emailStr = String(email ?? '').trim().toLowerCase()
  if (!emailStr || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr)) return 'Invalid email format'

  if (!phone || String(phone).trim().length < 6) return 'Phone number required'

  return null
}

// GET /api/booking/availability?date=2026-04-05
router.get('/availability', async (req: Request, res: Response) => {
  const { date } = req.query
  if (!date || typeof date !== 'string') {
    return res.status(400).json({ error: 'date query param required (YYYY-MM-DD)' })
  }
  try {
    const data = await getAvailability(date)
    return res.json({ date, availability: data })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[booking] availability error:', msg, err)
    return res.status(500).json({ error: msg })
  }
})

// POST /api/booking/create
router.post('/create', async (req: Request, res: Response) => {
  const { seats, date, time, firstName, lastName, email, phone, comment, callMeBack } = req.body

  const validationError = validateBookingInput(req.body)
  if (validationError) return res.status(400).json({ error: validationError })

  try {
    const result = await createBooking({
      seats:      seats ?? 2,
      date, time, firstName, lastName, email, phone,
      comment:    comment ?? '',
      callMeBack: callMeBack ?? false,
    })
    return res.json({ success: true, booking: result })
  } catch (err) {
    console.error('[booking] create error:', err)
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Booking failed' })
  }
})

export default router
