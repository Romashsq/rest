import { z } from 'zod'
import dotenv from 'dotenv'

dotenv.config({ path: '../.env' })
dotenv.config()

const envSchema = z.object({
  // SimplyBook
  SIMPLYBOOK_COMPANY_LOGIN: z.string().min(1),
  SIMPLYBOOK_API_KEY:       z.string().min(1),
  SIMPLYBOOK_API_SECRET:    z.string().min(1),
  SIMPLYBOOK_API_URL:       z.string().default('https://user-api.simplybook.me/admin/'),

  // Claude
  ANTHROPIC_API_KEY: z.string().optional().default('sk-ant-placeholder'),
  CLAUDE_MODEL: z.string().default('claude-sonnet-4-6'),

  // Redis
  REDIS_URL: z.string().default('redis://localhost:6379'),

  // Twilio
  TWILIO_ACCOUNT_SID: z.string().optional(),
  TWILIO_AUTH_TOKEN: z.string().optional(),
  TWILIO_PHONE_NUMBER: z.string().optional(),

  // Resend
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),

  // Telegram
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_OWNER_CHAT_ID: z.string().optional(),

  // Vapi
  VAPI_API_KEY: z.string().optional(),
  VAPI_PHONE_NUMBER_ID: z.string().optional(),

  // Server
  PORT: z.coerce.number().default(3000),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
})

const parsed = envSchema.safeParse(process.env)

if (!parsed.success) {
  console.error('❌ Invalid environment variables:')
  console.error(parsed.error.flatten().fieldErrors)
  process.exit(1)
}

export const env = parsed.data
