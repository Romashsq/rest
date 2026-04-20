import Anthropic from '@anthropic-ai/sdk'
import { env } from '../config/env'

const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY })

export type Intent = 'booking' | 'cancel' | 'faq' | 'smalltalk' | 'handoff'

export interface RouterResult {
  intent: Intent
  confidence: 'high' | 'medium' | 'low'
}

const ROUTER_PROMPT = `You are an intent classifier for a restaurant AI system.
Classify the user message into exactly one of these intents:

- booking: user wants to make, check, or modify a table reservation
- cancel: user wants to cancel an existing reservation
- faq: user asks about the restaurant (menu, hours, location, parking, dress code, etc.)
- smalltalk: greeting, thanks, goodbye, or casual conversation
- handoff: user is angry, requests human staff, or situation is complex

Respond with ONLY a JSON object: {"intent": "<intent>", "confidence": "high|medium|low"}
No explanation, no markdown.`

function keywordRoute(message: string): RouterResult {
  const m = message.toLowerCase()
  if (/book|reserv|table|seat|place|столик|брон|забронир|стол|места|место/.test(m))
    return { intent: 'booking', confidence: 'medium' }
  if (/cancel|отмен/.test(m))
    return { intent: 'cancel', confidence: 'medium' }
  if (/manager|speak|human|operator|staff|менедж|человек|оператор/.test(m))
    return { intent: 'handoff', confidence: 'medium' }
  return { intent: 'faq', confidence: 'low' }
}

export async function routeIntent(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<RouterResult> {
  const isPlaceholder = !env.ANTHROPIC_API_KEY || env.ANTHROPIC_API_KEY.includes('placeholder') || env.ANTHROPIC_API_KEY === 'sk-ant-...'
  if (isPlaceholder) return keywordRoute(message)

  try {
    const response = await client.messages.create({
      model: env.CLAUDE_MODEL,
      max_tokens: 64,
      system: ROUTER_PROMPT,
      messages: [
        ...history.slice(-4),
        { role: 'user', content: message },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
    return JSON.parse(text) as RouterResult
  } catch {
    return keywordRoute(message)
  }
}
