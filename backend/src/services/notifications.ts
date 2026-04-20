import { env } from '../config/env'

export interface BookingNotificationData {
  bookingId: string
  clientName: string
  clientPhone: string
  clientEmail?: string
  date: string
  time: string
  guests: number
  restaurantName: string
}

// ─── SMS via Twilio ───────────────────────────────────────────

export async function sendSMS(to: string, message: string): Promise<boolean> {
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN) {
    console.log('[SMS] Twilio not configured, skipping')
    return false
  }

  const { default: twilio } = await import('twilio')
  const client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)

  await client.messages.create({
    body: message,
    from: env.TWILIO_PHONE_NUMBER!,
    to,
  })

  return true
}

// ─── Email via Resend ─────────────────────────────────────────

export async function sendEmail(
  to: string,
  subject: string,
  html: string
): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    console.log('[Email] Resend not configured, skipping')
    return false
  }

  const { Resend } = await import('resend')
  const resend = new Resend(env.RESEND_API_KEY)

  await resend.emails.send({
    from: env.EMAIL_FROM!,
    to,
    subject,
    html,
  })

  return true
}

// ─── Telegram (owner notification) ───────────────────────────

export async function sendTelegram(message: string): Promise<boolean> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_OWNER_CHAT_ID) {
    console.log('[Telegram] Not configured, skipping')
    return false
  }

  const { default: TelegramBot } = await import('node-telegram-bot-api')
  const bot = new TelegramBot(env.TELEGRAM_BOT_TOKEN, { polling: false })

  await bot.sendMessage(env.TELEGRAM_OWNER_CHAT_ID, message, { parse_mode: 'HTML' })
  return true
}

// ─── Orchestrator ─────────────────────────────────────────────

export async function notifyBookingConfirmed(data: BookingNotificationData) {
  const dateStr = new Date(data.date).toLocaleDateString('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long'
  })

  const results = await Promise.allSettled([
    // SMS to client
    sendSMS(
      data.clientPhone,
      `✅ Бронь подтверждена!\n${data.restaurantName}\n📅 ${dateStr} в ${data.time}\n👥 ${data.guests} гостей\nКод брони: ${data.bookingId}`
    ),

    // Email to client (if provided)
    data.clientEmail ? sendEmail(
      data.clientEmail,
      `Подтверждение брони — ${data.restaurantName}`,
      buildConfirmationEmail(data)
    ) : Promise.resolve(false),

    // Telegram to owner
    sendTelegram(
      `🆕 <b>Новая бронь!</b>\n\n` +
      `👤 ${data.clientName}\n` +
      `📱 ${data.clientPhone}\n` +
      `📅 ${dateStr} в ${data.time}\n` +
      `👥 ${data.guests} гостей\n` +
      `🎫 ID: ${data.bookingId}`
    ),
  ])

  return {
    sms: results[0].status === 'fulfilled',
    email: results[1].status === 'fulfilled',
    telegram: results[2].status === 'fulfilled',
  }
}

function buildConfirmationEmail(data: BookingNotificationData): string {
  return `
  <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
    <h1 style="color: #1a1a1a;">${data.restaurantName}</h1>
    <h2>Ваша бронь подтверждена</h2>
    <table style="width: 100%; border-collapse: collapse;">
      <tr><td><strong>Дата</strong></td><td>${data.date}</td></tr>
      <tr><td><strong>Время</strong></td><td>${data.time}</td></tr>
      <tr><td><strong>Гостей</strong></td><td>${data.guests}</td></tr>
      <tr><td><strong>Код брони</strong></td><td>${data.bookingId}</td></tr>
    </table>
    <p>Ждём вас! По вопросам звоните нам.</p>
  </div>`
}
