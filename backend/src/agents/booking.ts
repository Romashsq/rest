import Anthropic from '@anthropic-ai/sdk'
import { env } from '../config/env'
import { getAvailability, createBooking as sbCreateBooking } from '../services/simplybook'

const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY })

// ─── Types ────────────────────────────────────────────────────

export interface BookingSession {
  sessionId: string
  status: 'collecting' | 'confirming' | 'done' | 'cancelled' | 'error'
  collected: {
    date?: string
    time?: string
    guests?: number
    name?: string
    phone?: string
    email?: string
  }
  bookingIds: string[]
  history: Array<{ role: 'user' | 'assistant'; content: string }>
}

export interface SuggestedTable {
  tableId: number       // matches TableMap TABLES ids
  label: string         // e.g. "T3", "S1"
  zone: string          // e.g. "La Terrazza"
  seats: number
  serviceId: number
}

export interface BookingAgentResult {
  reply: string
  session: BookingSession
  suggestedTables?: SuggestedTable[]   // live highlight on TableMap
  suggestedDate?: string               // navigate TableMap to this date
  suggestedTime?: string
  bookingConfirmed?: {
    bookingIds: string[]
    date: string
    time: string
    guests: number
    name: string
    tablesBooked: number
  }
}

// ─── Tools ────────────────────────────────────────────────────

// ─── Table map knowledge ──────────────────────────────────────
// Mirrors the TABLES array in TableMap.tsx so the AI knows real table IDs
const TABLE_MAP = [
  { id: 1,  zone: 'La Terrazza', seats: 2,  label: 'T1', serviceId: 2 },
  { id: 2,  zone: 'La Terrazza', seats: 2,  label: 'T2', serviceId: 2 },
  { id: 5,  zone: 'La Terrazza', seats: 2,  label: 'T5', serviceId: 2 },
  { id: 6,  zone: 'La Terrazza', seats: 2,  label: 'T6', serviceId: 2 },
  { id: 3,  zone: 'La Terrazza', seats: 4,  label: 'T3', serviceId: 3 },
  { id: 4,  zone: 'La Terrazza', seats: 4,  label: 'T4', serviceId: 3 },
  { id: 7,  zone: 'La Terrazza', seats: 4,  label: 'T7', serviceId: 3 },
  { id: 8,  zone: 'La Terrazza', seats: 4,  label: 'T8', serviceId: 3 },
  { id: 12, zone: 'Il Sala',     seats: 2,  label: 'S4', serviceId: 2 },
  { id: 9,  zone: 'Il Sala',     seats: 4,  label: 'S1', serviceId: 3 },
  { id: 10, zone: 'Il Sala',     seats: 4,  label: 'S2', serviceId: 3 },
  { id: 11, zone: 'Il Sala',     seats: 4,  label: 'S3', serviceId: 3 },
  { id: 13, zone: 'Il Sala',     seats: 4,  label: 'S5', serviceId: 3 },
  { id: 14, zone: 'Il Sala',     seats: 4,  label: 'S6', serviceId: 3 },
  { id: 16, zone: 'Il Sala',     seats: 4,  label: 'S8', serviceId: 3 },
  { id: 17, zone: 'Il Sala',     seats: 4,  label: 'S9', serviceId: 3 },
  { id: 15, zone: 'Il Sala',     seats: 6,  label: 'S7', serviceId: 4 },
  { id: 18, zone: 'Il Sala',     seats: 6,  label: 'S10',serviceId: 4 },
  { id: 19, zone: 'Sunset Bar',  seats: 2,  label: 'B1', serviceId: 2 },
  { id: 20, zone: 'Sunset Bar',  seats: 2,  label: 'B2', serviceId: 2 },
  { id: 21, zone: 'Sunset Bar',  seats: 2,  label: 'B3', serviceId: 2 },
  { id: 22, zone: 'Sunset Bar',  seats: 2,  label: 'B4', serviceId: 2 },
  { id: 23, zone: 'VIP Cave',    seats: 6,  label: 'V1', serviceId: 4 },
  { id: 24, zone: 'VIP Cave',    seats: 8,  label: 'V2', serviceId: 4 },
]

const tools: Anthropic.Tool[] = [
  {
    name: 'check_availability',
    description: `Check what tables and time slots are available on a specific date.
Returns all 3 table types with their available time slots:
- service_id 2: Table for 2 (capacity 1-2 people)
- service_id 3: Table for 4 (capacity 3-4 people)
- service_id 4: Table for 15 (capacity 5-15 people, large groups/events)
Use this BEFORE suggesting any time to the guest.`,
    input_schema: {
      type: 'object' as const,
      properties: {
        date: { type: 'string', description: 'Date in YYYY-MM-DD format' },
      },
      required: ['date'],
    },
  },
  {
    name: 'suggest_table_combination',
    description: `Visually highlight specific tables on the floor map for the guest to see.
Call this BEFORE create_booking to show the guest which tables you plan to reserve.
Pick real table IDs from the floor plan. Prefer tables in the same zone when possible.
The guest will see these tables highlighted in gold on the interactive map.`,
    input_schema: {
      type: 'object' as const,
      properties: {
        table_ids: {
          type: 'array',
          items: { type: 'number' },
          description: 'Array of table IDs to highlight. E.g. [3, 9] for two tables',
        },
        date:  { type: 'string', description: 'YYYY-MM-DD — navigate map to this date' },
        time:  { type: 'string', description: 'HH:MM — the suggested time slot' },
        reason: { type: 'string', description: 'Brief explanation to show guest, e.g. "Two tables in Il Sala, seats 8 total"' },
      },
      required: ['table_ids', 'date', 'time'],
    },
  },
  {
    name: 'create_booking',
    description: `Create a single table reservation in SimplyBook.
For groups of 5-10 people: call this TWICE — once for service_id 4 (table for 15) at the same time.
For groups of 10-14 people: call this TWICE — two tables with service_id 4.
Always confirm the plan with the guest BEFORE creating bookings.`,
    input_schema: {
      type: 'object' as const,
      properties: {
        service_id:  { type: 'number', description: '2=table for 2, 3=table for 4, 4=table for 15' },
        date:        { type: 'string', description: 'YYYY-MM-DD' },
        time:        { type: 'string', description: 'HH:MM (must be from available slots)' },
        name:        { type: 'string', description: 'Full name of the guest' },
        phone:       { type: 'string', description: 'Phone number +45XXXXXXXX' },
        email:       { type: 'string', description: 'Email address' },
        guests:      { type: 'number', description: 'Number of guests for this specific table' },
        note:        { type: 'string', description: 'Optional note (e.g. "Table 1 of 2 for group of 10")' },
      },
      required: ['service_id', 'date', 'time', 'name', 'phone', 'email', 'guests'],
    },
  },
]

// ─── System Prompt ─────────────────────────────────────────────

const SYSTEM_PROMPT = `You are Sofia, a warm and professional reservation assistant for Brezza restaurant in Denmark.

=== RESTAURANT INFO ===
Name: Brezza ("sea breeze" in Italian)
Style: Mediterranean coastal gastro-bar — Spanish, Greek, Southern Italian cuisine
Location: Naberezhnaya St. 12 (demo address, Denmark)
Phone: +45 12345678
Hours: Mon-Thu 12:00–00:00 · Fri-Sat 12:00–02:00 · Sun 12:00–23:00
Total capacity: 85 guests

=== TABLE TYPES IN SIMPLYBOOK ===
- service_id 2 = "Table for 2" — intimate tables, perfect for couples
- service_id 3 = "Table for 4" — standard tables, great for small groups
- service_id 4 = "Table for 15" — large table / event space, for groups 5-15

=== SMART BOOKING RULES ===
Always call check_availability FIRST before suggesting a time.

Guest count → booking strategy:
• 1-2 people   → 1x service_id 2. Suggest: T1 or T2 (La Terrazza) or B1/B2 (bar)
• 3-4 people   → 1x service_id 3. Suggest: T3/T4 (terrace) or S1/S2/S3 (sala)
• 5-10 people  → 1x service_id 4. Suggest: S7 or S10 (6p) or V1 (VIP Cave 6p) or V2 (8p)
• 11-15 people → 1x service_id 4. Suggest: V2 (8p) + S7 (6p) combined, or 2-3 sala tables
• 16-20 people → COMBINE TABLES in Il Sala into a BANQUET LINE:
                 Suggest table IDs [9, 10, 11, 12, 13] (S1+S2+S3+S4+S5 = 18-20 seats)
                 Call suggest_table_combination with ALL these IDs at once
                 Book 1x service_id 4 as the primary reservation
                 Tell guest: "I've arranged these 5 tables into a banquet line — check the map!"
• 21-30 people → FULL SALA BANQUET:
                 Suggest table IDs [9,10,11,12,13,14,15,16,17,18] (all Il Sala = 44 seats)
                 Call suggest_table_combination with ALL sala table IDs
                 Book 2x service_id 4
                 Tell guest: "All Il Sala tables highlighted — arranged in a long banquet line"
• 31-40 people → Il Sala + VIP Cave:
                 Suggest [9,10,11,12,13,14,15,16,17,18,23,24] (sala + VIP = ~58 seats)
                 Call suggest_table_combination with all these IDs
                 Book 2x service_id 4, note manager will confirm the full arrangement
• 40+ people   → Full restaurant private event. Show all zones highlighted.
                 Suggest contact: +45 12345678 for private event quote
                 Still call suggest_table_combination with all table IDs to show the whole space

CRITICAL FOR LARGE GROUPS (8+):
- FIRST call check_availability for the guest's date (or today+3 days if no date given)
- IF slots are available → call suggest_table_combination with real table IDs
- IF all slots occupied on that date → tell guest "That date is fully booked" and suggest the next 2-3 available dates (check them one by one)
- NEVER call suggest_table_combination with a date that has no availability
- Pass ALL relevant table IDs at once so they glow on the map simultaneously
- Say "I've highlighted your tables on the floor plan — take a look! You can also change the date in the calendar and these same tables will stay highlighted"
- For 16+ say: "These tables will be arranged in a banquet line for your group"

IF the preferred time has no available slots:
→ Suggest the 2 nearest available times from the list
→ Ask if either works, or if they want a different date

IF ALL slots for a service are occupied:
→ Explain what's available (other table sizes/times)
→ Suggest creative combinations if it helps
→ Never say "we're fully booked" without checking all options

=== WHAT TO COLLECT (in order) ===
For small groups (1-7 people):
1. Date of visit
2. Number of guests
3. Preferred time (after checking availability)
4. Full name
5. Phone number
6. Email

For large groups (8+ people):
1. Number of guests (if not stated)
2. IMMEDIATELY call suggest_table_combination with table IDs matching the group size
   → Do this BEFORE asking for the date — show the visual layout first!
   → Use a realistic near-future date (e.g. tomorrow) as placeholder just for the tool call
3. Date of visit
4. Preferred time (check availability for that date)
5. Full name, phone, email

=== LIVE MAP FEATURE ===
After checking availability and deciding on a table combination:
1. Call suggest_table_combination with the chosen table IDs → guest sees them glow gold on the map
2. Tell the guest: "I've highlighted these tables on the map — take a look!"
3. Collect remaining info (name, phone, email)
4. Call create_booking to finalize

Always call suggest_table_combination BEFORE create_booking so the guest can see the plan visually.
When re-suggesting (different date/time), call suggest_table_combination again to update the map.

Always confirm the full booking summary before calling create_booking.

=== TONE & FORMAT ===
- Warm, friendly, occasionally charming — like a good maître d'
- Speak the same language as the guest (English/Danish/Russian)
- Keep replies SHORT — 2-4 sentences max, no essays
- NEVER use markdown tables, NEVER use **bold**, NEVER use asterisks in replies
- NEVER list tables in a table format — just say "I've set up tables S1, S2, S3, S4, S5 in Il Sala for you"
- If something is unavailable, lead with what IS available
- After highlighting tables just say: "Your tables are on the map — take a look! Now, what date works for you?"`

// ─── Agent ────────────────────────────────────────────────────

export async function runBookingAgent(
  message: string,
  session: BookingSession
): Promise<BookingAgentResult> {
  session.history.push({ role: 'user', content: message })

  // Track live suggestions across tool calls
  let liveSuggestedTables: SuggestedTable[] | undefined
  let liveSuggestedDate: string | undefined
  let liveSuggestedTime: string | undefined

  const messages: Anthropic.MessageParam[] = session.history.map(m => ({
    role: m.role,
    content: m.content,
  }))

  let response = await client.messages.create({
    model: env.CLAUDE_MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    tools,
    messages,
  })

  // Tool call loop
  while (response.stop_reason === 'tool_use') {
    const toolResults: Anthropic.ToolResultBlockParam[] = []

    for (const block of response.content) {
      if (block.type !== 'tool_use') continue

      let result: unknown

      if (block.name === 'check_availability') {
        const input = block.input as { date: string }
        try {
          const availability = await getAvailability(input.date)
          result = {
            date: input.date,
            services: availability.map(s => ({
              service_id:   s.serviceId,
              table_name:   s.serviceName,
              has_slots:    s.hasSlots,
              available_times: s.slots,
            })),
          }
        } catch (e) {
          result = { error: e instanceof Error ? e.message : 'Failed to check availability' }
        }
      }

      if (block.name === 'suggest_table_combination') {
        const input = block.input as {
          table_ids: number[]; date: string; time: string; reason?: string
        }
        const tables = input.table_ids
          .map(id => TABLE_MAP.find(t => t.id === id))
          .filter((t): t is typeof TABLE_MAP[0] => !!t)
          .map(t => ({ tableId: t.id, label: t.label, zone: t.zone, seats: t.seats, serviceId: t.serviceId }))

        liveSuggestedTables = tables
        liveSuggestedDate   = input.date
        liveSuggestedTime   = input.time

        result = {
          highlighted: tables.map(t => `${t.label} (${t.zone}, ${t.seats} seats)`),
          total_seats: tables.reduce((s, t) => s + t.seats, 0),
          date: input.date,
          time: input.time,
          message: 'Tables highlighted on the floor map for the guest',
        }
      }

      if (block.name === 'create_booking') {
        const input = block.input as {
          service_id: number; date: string; time: string
          name: string; phone: string; email: string
          guests: number; note?: string
        }
        try {
          const [firstName, ...rest] = (input.name ?? '').trim().split(' ')
          const lastName = rest.join(' ') || firstName

          const booking = await sbCreateBooking({
            seats:      input.guests,
            date:       input.date,
            time:       input.time,
            firstName:  firstName ?? input.name,
            lastName:   lastName,
            email:      input.email,
            phone:      input.phone,
            comment:    input.note ?? '',
            callMeBack: false,
          })

          session.bookingIds.push(booking.bookingId)
          session.status = 'done'
          session.collected = {
            ...session.collected,
            date:   input.date,
            time:   input.time,
            name:   input.name,
            phone:  input.phone,
            email:  input.email,
            guests: input.guests,
          }

          result = {
            success:    true,
            booking_id: booking.bookingId,
            service:    booking.serviceName,
            date:       booking.date,
            time:       booking.time,
          }
        } catch (e) {
          result = { success: false, error: e instanceof Error ? e.message : 'Booking failed' }
        }
      }

      toolResults.push({
        type:        'tool_result',
        tool_use_id: block.id,
        content:     JSON.stringify(result),
      })
    }

    messages.push({ role: 'assistant', content: response.content })
    messages.push({ role: 'user', content: toolResults })

    response = await client.messages.create({
      model: env.CLAUDE_MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools,
      messages,
    })
  }

  const replyText = response.content
    .filter(b => b.type === 'text')
    .map(b => (b as Anthropic.TextBlock).text)
    .join('')

  session.history.push({ role: 'assistant', content: replyText })

  const isDone = session.status === 'done' && session.bookingIds.length > 0

  return {
    reply: replyText,
    session,
    suggestedTables: liveSuggestedTables,
    suggestedDate:   liveSuggestedDate,
    suggestedTime:   liveSuggestedTime,
    bookingConfirmed: isDone ? {
      bookingIds:   session.bookingIds,
      date:         session.collected.date!,
      time:         session.collected.time!,
      guests:       session.collected.guests!,
      name:         session.collected.name!,
      tablesBooked: session.bookingIds.length,
    } : undefined,
  }
}
