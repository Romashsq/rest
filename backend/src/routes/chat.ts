import { Router, Request, Response } from 'express'
import { routeIntent } from '../agents/router'
import { runBookingAgent, BookingSession } from '../agents/booking'
import { runFaqAgent } from '../agents/faq'
import { notifyBookingConfirmed } from '../services/notifications'
import { env } from '../config/env'

// Simple in-memory session store (replace with Redis for production)
const sessions = new Map<string, BookingSession>()

const router = Router()

const NO_AI_REPLY = 'I\'m Sofia, your reservation assistant at Brezza! To make a table reservation or ask about the restaurant, please configure the ANTHROPIC_API_KEY in the backend .env file. You can also reach us directly at +45 12345678.'

function hasValidAnthropicKey(): boolean {
  const key = env.ANTHROPIC_API_KEY
  return Boolean(key && !key.includes('placeholder') && key !== 'sk-ant-...' && key.startsWith('sk-ant-'))
}

router.post('/', async (req: Request, res: Response) => {
  const { message, sessionId } = req.body as { message: string; sessionId: string }

  if (!message || !sessionId) {
    return res.status(400).json({ error: 'message and sessionId required' })
  }

  try {
    // Get or create session
    const session = sessions.get(sessionId)
    const history = session?.history ?? []

    // Route intent
    const { intent } = await routeIntent(message, history)

    // If already in booking flow — continue it
    if (session && session.status === 'collecting') {
      if (!hasValidAnthropicKey()) {
        return res.json({ reply: NO_AI_REPLY, intent: 'booking' })
      }
      const result = await runBookingAgent(message, session)
      sessions.set(sessionId, result.session)

      if (result.bookingConfirmed) {
        await notifyBookingConfirmed({
          bookingId:      result.bookingConfirmed.bookingIds[0],
          clientName:     result.bookingConfirmed.name,
          clientPhone:    result.session.collected.phone!,
          clientEmail:    result.session.collected.email,
          date:           result.bookingConfirmed.date,
          time:           result.bookingConfirmed.time,
          guests:         result.bookingConfirmed.guests,
          restaurantName: 'Brezza',
        })
      }

      return res.json({
        reply:            result.reply,
        intent:           'booking',
        suggestedTables:  result.suggestedTables,
        suggestedDate:    result.suggestedDate,
        suggestedTime:    result.suggestedTime,
        bookingConfirmed: result.bookingConfirmed,
      })
    }

    // Route to appropriate agent
    if (intent === 'booking') {
      if (!hasValidAnthropicKey()) {
        return res.json({ reply: NO_AI_REPLY, intent: 'booking' })
      }
      const newSession: BookingSession = {
        sessionId,
        status: 'collecting',
        collected: {},
        bookingIds: [],
        history,
      }
      const result = await runBookingAgent(message, newSession)
      sessions.set(sessionId, result.session)
      return res.json({
        reply:           result.reply,
        intent,
        suggestedTables: result.suggestedTables,
        suggestedDate:   result.suggestedDate,
        suggestedTime:   result.suggestedTime,
      })
    }

    if (intent === 'faq') {
      if (!hasValidAnthropicKey()) {
        return res.json({
          reply: 'I\'m happy to help! For questions about Brezza restaurant — hours, menu, location — or to make a reservation, please call us at +45 12345678 or configure the AI assistant (ANTHROPIC_API_KEY).',
          intent: 'faq',
          suggestBooking: true,
        })
      }
      const result = await runFaqAgent(message, history)
      const updatedHistory = [
        ...history,
        { role: 'user' as const, content: message },
        { role: 'assistant' as const, content: result.reply },
      ]
      // Persist FAQ history so it's available on next request
      const faqSession: BookingSession = session ?? {
        sessionId,
        status: 'collecting',
        collected: {},
        bookingIds: [],
        history: updatedHistory,
      }
      if (session) faqSession.history = updatedHistory
      sessions.set(sessionId, faqSession)
      return res.json({ reply: result.reply, intent, suggestBooking: result.suggestBooking })
    }

    if (intent === 'cancel') {
      return res.json({
        reply: 'To cancel a reservation please call us at +45 12345678 or email hello@brezza.dk. We accept cancellations up to 2 hours before your visit.',
        intent: 'cancel',
      })
    }

    if (intent === 'handoff') {
      return res.json({
        reply: 'Let me connect you with our team. Please call us at +45 12345678 or we\'ll get back to you shortly.',
        intent: 'handoff',
      })
    }

    // Smalltalk fallback
    return res.json({
      reply: 'Hello! I\'m Sofia, Brezza\'s AI assistant. I can help you reserve a table, suggest the best spot for your group, or answer questions about the restaurant. How can I help?',
      intent,
    })

  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[chat] error:', msg)
    return res.status(500).json({
      reply: 'Something went wrong on our end. Please try again or call us at +45 12345678.',
      error: msg,
    })
  }
})

export default router
