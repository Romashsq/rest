import { Router, Request, Response } from 'express'
import nodemailer from 'nodemailer'

const router = Router()

interface WaitlistEntry {
  id:         string
  email:      string
  name:       string
  date:       string
  tableLabel: string
  phone?:     string
  addedAt:    string
  notified:   boolean
}

// In-memory store — replace with DB in production
export const waitlist: WaitlistEntry[] = []

// ── Email transporter (uses env vars, falls back to Ethereal for dev) ─────────
let transporter: nodemailer.Transporter | null = null

async function getTransporter() {
  if (transporter) return transporter

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT ?? '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  } else {
    // Dev: use Ethereal (prints preview URL in console)
    const testAccount = await nodemailer.createTestAccount()
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    })
    console.log('[waitlist] Using Ethereal test account:', testAccount.user)
  }
  return transporter
}

async function sendAvailabilityEmail(entry: WaitlistEntry) {
  try {
    const t = await getTransporter()
    const info = await t.sendMail({
      from:    `"Brezza Restaurant" <noreply@brezza.com>`,
      to:      entry.email,
      subject: `Good news! A table opened up on ${entry.date} — Brezza`,
      html: `
        <div style="font-family: Georgia, serif; max-width: 520px; margin: 0 auto; color: #0D2233;">
          <div style="background: #1B4D6E; padding: 32px; text-align: center;">
            <h1 style="font-family: Georgia, serif; color: #F9F6F0; font-size: 36px; letter-spacing: 0.15em; margin: 0;">BREZZA</h1>
            <p style="color: rgba(249,246,240,0.6); font-size: 12px; margin-top: 6px; letter-spacing: 0.2em;">MEDITERRANEAN RESTAURANT & BAR</p>
          </div>
          <div style="padding: 40px 32px; background: #F9F6F0;">
            <p style="font-size: 12px; letter-spacing: 0.25em; text-transform: uppercase; color: #F4845F; margin-bottom: 8px;">Great news</p>
            <h2 style="font-family: Georgia, serif; font-size: 26px; color: #1B4D6E; margin: 0 0 20px;">A table is available on ${entry.date}</h2>
            <p style="color: rgba(13,34,51,0.6); line-height: 1.6; margin-bottom: 24px;">
              Hi ${entry.name || 'there'},<br><br>
              You joined the waitlist for <strong>${entry.tableLabel || 'a table'}</strong> on <strong>${entry.date}</strong> at Brezza.
              We're happy to let you know that a spot has opened up!
            </p>
            <div style="background: white; border: 1px solid rgba(27,77,110,0.12); padding: 20px; margin-bottom: 28px;">
              <p style="margin: 0; font-size: 13px; color: rgba(13,34,51,0.5); text-transform: uppercase; letter-spacing: 0.15em;">Table</p>
              <p style="margin: 6px 0 0; font-family: Georgia, serif; font-size: 18px; color: #1B4D6E;">${entry.tableLabel || 'Available table'}</p>
              <p style="margin: 4px 0 0; font-size: 13px; color: rgba(13,34,51,0.5);">${entry.date}</p>
            </div>
            <a href="${process.env.FRONTEND_URL ?? 'http://localhost:5173'}/tables" style="display: inline-block; background: #1B4D6E; color: #F9F6F0; padding: 14px 32px; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; text-decoration: none;">
              Book Now →
            </a>
            <p style="color: rgba(13,34,51,0.35); font-size: 11px; margin-top: 32px; line-height: 1.6;">
              This table may be taken quickly — book as soon as possible.<br>
              Questions? Call us: +45 12 34 56 78
            </p>
          </div>
          <div style="background: #0D2233; padding: 20px 32px; text-align: center;">
            <p style="color: rgba(249,246,240,0.25); font-size: 10px; letter-spacing: 0.15em; margin: 0;">
              © 2026 BREZZA · Naberezhnaya St. 12, Sofia
            </p>
          </div>
        </div>
      `,
    })
    console.log(`[waitlist] Email sent to ${entry.email} — preview: ${nodemailer.getTestMessageUrl(info)}`)
    return true
  } catch (err) {
    console.error('[waitlist] Email send failed:', err)
    return false
  }
}

// ── POST /api/waitlist — join the waitlist ─────────────────────────────────────
router.post('/', async (req: Request, res: Response) => {
  const { email, date, tableLabel, name, phone } = req.body as Record<string, string>

  if (!email || !date) return res.status(400).json({ error: 'email and date required' })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return res.status(400).json({ error: 'Invalid email' })

  // Prevent duplicates
  const exists = waitlist.some(e => e.email === email && e.date === date)
  if (exists) return res.json({ success: true, message: 'Already on the waitlist for this date' })

  const entry: WaitlistEntry = {
    id:         Date.now().toString(),
    email,
    date,
    name:       name ?? '',
    phone:      phone ?? '',
    tableLabel: tableLabel ?? '',
    addedAt:    new Date().toISOString(),
    notified:   false,
  }
  waitlist.push(entry)
  console.log(`[waitlist] ${email} joined for ${date} (${tableLabel})`)

  return res.json({ success: true, message: 'Added to waitlist' })
})

// ── GET /api/waitlist — list all entries (admin) ───────────────────────────────
router.get('/', (_req: Request, res: Response) => {
  res.json({ waitlist })
})

// ── POST /api/waitlist/notify — trigger emails for a date when table opens ────
// Call this from admin or booking cancellation logic
router.post('/notify', async (req: Request, res: Response) => {
  const { date } = req.body as { date?: string }
  if (!date) return res.status(400).json({ error: 'date required' })

  const targets = waitlist.filter(e => e.date === date && !e.notified)
  if (targets.length === 0) {
    return res.json({ sent: 0, message: 'No pending waitlist entries for this date' })
  }

  let sent = 0
  for (const entry of targets) {
    const ok = await sendAvailabilityEmail(entry)
    if (ok) {
      entry.notified = true
      sent++
    }
  }

  console.log(`[waitlist] Notified ${sent}/${targets.length} people for ${date}`)
  return res.json({ sent, total: targets.length })
})

export default router
