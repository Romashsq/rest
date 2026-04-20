import express from 'express'
import cors from 'cors'
import { env } from './config/env'
import chatRouter    from './routes/chat'
import bookingRouter from './routes/booking'
import waitlistRouter from './routes/waitlist'

const app = express()

app.use(cors({
  origin: (origin, cb) => cb(null, true), // allow all origins in dev
}))
app.use(express.json())

// Routes
app.use('/api/chat',     chatRouter)
app.use('/api/booking',  bookingRouter)
app.use('/api/waitlist', waitlistRouter)

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(env.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${env.PORT}`)
  console.log(`📋 Environment: ${env.NODE_ENV}`)
})
