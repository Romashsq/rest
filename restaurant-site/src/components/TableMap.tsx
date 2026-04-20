import { useState, useEffect, useCallback, useRef } from 'react'
import {
  Users, X, CalendarDays, Clock, User, Phone, Mail,
  MessageSquare, CheckCircle, Loader2, PhoneCall, RefreshCw, Sparkles,
  Shuffle, ChevronRight, ChevronDown, ChevronUp,
} from 'lucide-react'
import DatePicker from './DatePicker'
import {
  createBooking, pickServiceId, fetchServices,
  SERVICE_IDS, getServiceAvailability, getSlotsForService,
} from '../services/simplybook'
import type { ChatMapState } from '../App'
import ConflictPanel  from './ConflictPanel'
import ConfirmedPanel from './ConfirmedPanel'

type TableStatus = 'available' | 'occupied' | 'selected' | 'suggested' | 'suggested-occupied'
type ZoneId      = 'terrace' | 'sala' | 'bar' | 'vip'
type FormStep    = 'idle' | 'form' | 'loading' | 'done' | 'error' | 'conflict'

interface TableDef {
  id: number; zone: ZoneId; seats: number; label: string
  x: number; y: number; w: number; h: number
}

const TABLES: TableDef[] = [
  { id: 1,  zone: 'terrace', seats: 2, label: 'T1', x: 50,  y: 80,  w: 50, h: 50 },
  { id: 2,  zone: 'terrace', seats: 2, label: 'T2', x: 120, y: 80,  w: 50, h: 50 },
  { id: 5,  zone: 'terrace', seats: 2, label: 'T5', x: 50,  y: 250, w: 50, h: 50 },
  { id: 6,  zone: 'terrace', seats: 2, label: 'T6', x: 120, y: 250, w: 50, h: 50 },
  { id: 3,  zone: 'terrace', seats: 4, label: 'T3', x: 50,  y: 160, w: 60, h: 60 },
  { id: 4,  zone: 'terrace', seats: 4, label: 'T4', x: 130, y: 160, w: 60, h: 60 },
  { id: 7,  zone: 'terrace', seats: 4, label: 'T7', x: 50,  y: 330, w: 60, h: 60 },
  { id: 8,  zone: 'terrace', seats: 4, label: 'T8', x: 130, y: 330, w: 60, h: 60 },
  { id: 12, zone: 'sala',    seats: 2, label: 'S4', x: 495, y: 70,  w: 50, h: 55 },
  { id: 9,  zone: 'sala',    seats: 4, label: 'S1', x: 240, y: 70,  w: 65, h: 55 },
  { id: 10, zone: 'sala',    seats: 4, label: 'S2', x: 325, y: 70,  w: 65, h: 55 },
  { id: 11, zone: 'sala',    seats: 4, label: 'S3', x: 410, y: 70,  w: 65, h: 55 },
  { id: 13, zone: 'sala',    seats: 4, label: 'S5', x: 240, y: 160, w: 65, h: 55 },
  { id: 14, zone: 'sala',    seats: 4, label: 'S6', x: 325, y: 160, w: 65, h: 55 },
  { id: 16, zone: 'sala',    seats: 4, label: 'S8', x: 240, y: 255, w: 65, h: 55 },
  { id: 17, zone: 'sala',    seats: 4, label: 'S9', x: 325, y: 255, w: 65, h: 55 },
  { id: 15, zone: 'sala',    seats: 6, label: 'S7', x: 410, y: 155, w: 80, h: 65 },
  { id: 18, zone: 'sala',    seats: 6, label: 'S10',x: 410, y: 250, w: 80, h: 65 },
  { id: 19, zone: 'bar',     seats: 2, label: 'B1', x: 620, y: 60,  w: 50, h: 45 },
  { id: 20, zone: 'bar',     seats: 2, label: 'B2', x: 690, y: 60,  w: 50, h: 45 },
  { id: 21, zone: 'bar',     seats: 2, label: 'B3', x: 620, y: 125, w: 50, h: 45 },
  { id: 22, zone: 'bar',     seats: 2, label: 'B4', x: 690, y: 125, w: 50, h: 45 },
  { id: 23, zone: 'vip',     seats: 6, label: 'V1', x: 615, y: 260, w: 80, h: 70 },
  { id: 24, zone: 'vip',     seats: 8, label: 'V2', x: 615, y: 360, w: 80, h: 70 },
]

const TABLES_BY_SERVICE = {
  table2:  TABLES.filter(t => t.seats <= 2).map(t => t.id),
  table4:  TABLES.filter(t => t.seats >= 3 && t.seats <= 6).map(t => t.id),
  table15: TABLES.filter(t => t.seats >= 7).map(t => t.id),
}

const ZONE_META: Record<ZoneId, { label: string; color: string }> = {
  terrace: { label: 'La Terrazza', color: '#1B4D6E' },
  sala:    { label: 'Il Sala',     color: '#1B4D6E' },
  bar:     { label: 'Sunset Bar',  color: '#F4845F' },
  vip:     { label: 'VIP Cave',    color: '#E8C98A' },
}

const COLORS: Record<TableStatus, { fill: string; stroke: string; text: string; strokeWidth?: number; opacity?: number }> = {
  available:          { fill: '#FFFFFF',  stroke: '#1B4D6E', text: '#1B4D6E' },
  occupied:           { fill: '#E8E8E8',  stroke: '#BBBBBB', text: '#AAAAAA' },
  selected:           { fill: '#1B4D6E',  stroke: '#1B4D6E', text: '#FFFFFF' },
  suggested:          { fill: '#E8C98A',  stroke: '#D4A843', text: '#2C2C2C', strokeWidth: 2.5 },
  'suggested-occupied': { fill: '#F5E6C8', stroke: '#D4A843', text: '#8B6914', strokeWidth: 2, opacity: 0.7 },
}

function todayStr() { return new Date().toISOString().split('T')[0] }
function maxDateStr() {
  const d = new Date(); d.setFullYear(d.getFullYear() + 1)
  return d.toISOString().split('T')[0]
}
void maxDateStr

function formatDate(iso: string) {
  if (!iso) return ''
  const d = new Date(iso + 'T00:00:00')
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}

// ── Inline waitlist for "fully booked" state ─────────────────────────────────
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3000'

function WaitlistInline({ date, tableLabel, formatDate }: { date: string; tableLabel: string; formatDate: (d: string) => string }) {
  const [open,    setOpen]    = useState(false)
  const [name,    setName]    = useState('')
  const [email,   setEmail]   = useState('')
  const [status,  setStatus]  = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [msg,     setMsg]     = useState('')

  async function join() {
    if (!email.trim()) return
    setStatus('loading')
    try {
      const res = await fetch(`${BACKEND_URL}/api/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), name: name.trim(), date, tableLabel }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      setStatus('done')
      setMsg(`We'll email you at ${email} if anything opens on ${formatDate(date)}.`)
    } catch (e) {
      setStatus('error')
      setMsg(e instanceof Error ? e.message : 'Something went wrong')
    }
  }

  if (status === 'done') return (
    <div className="flex items-start gap-2 p-3 bg-green-50 border border-green-200">
      <CheckCircle size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
      <p className="font-sans text-xs text-green-700">{msg}</p>
    </div>
  )

  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      className="w-full py-2.5 border border-ocean/25 text-ocean font-sans text-xs tracking-widest uppercase hover:bg-ocean/5 transition-all">
      Join Waitlist — Get Notified
    </button>
  )

  return (
    <div className="border border-ocean/15 p-3 space-y-2">
      <p className="font-sans text-[10px] uppercase tracking-widest text-deep/50 mb-1">Notify me if a table opens</p>
      <input type="text" value={name} onChange={e => setName(e.target.value)}
        placeholder="Your name" className="w-full border border-ocean/20 px-2.5 py-2 font-sans text-xs text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean" />
      <input type="email" value={email} onChange={e => setEmail(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && join()}
        placeholder="Email address *" className="w-full border border-ocean/20 px-2.5 py-2 font-sans text-xs text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean" />
      {status === 'error' && <p className="font-sans text-[10px] text-red-400">{msg}</p>}
      <div className="flex gap-2">
        <button onClick={join} disabled={!email.trim() || status === 'loading'}
          className="flex-1 py-2 bg-ocean text-shell font-sans text-[10px] tracking-widest uppercase hover:bg-deep transition-all disabled:opacity-40 flex items-center justify-center gap-1">
          {status === 'loading' ? <><Loader2 size={10} className="animate-spin" /> Adding…</> : 'Notify Me'}
        </button>
        <button onClick={() => setOpen(false)} className="px-3 py-2 border border-ocean/15 text-deep/40 font-sans text-[10px] hover:text-deep/70 transition-colors">
          ✕
        </button>
      </div>
    </div>
  )
}

const TIME_SLOTS = [
  '09:00','09:30','10:00','10:30','11:00','11:30',
  '12:00','12:30','13:00','13:30','14:00','14:30',
  '15:00','15:30','16:00','16:30','17:00','17:30',
  '18:00','18:30','19:00','19:30','20:00','20:30',
  '21:00','21:30','22:00',
]

export default function TableMap({ mapState }: { mapState: ChatMapState }) {
  const suggestedIds = new Set(mapState.suggestedTables.map(t => t.tableId))

  const [date,        setDate]        = useState('')
  const [showPicker,  setShowPicker]  = useState(false)
  const [loadingMap,  setLoadingMap]  = useState(false)
  const [mapError,    setMapError]    = useState('')
  const [occupiedIds, setOccupiedIds] = useState<Set<number>>(new Set())

  const [selected,       setSelected]       = useState<TableDef | null>(null)
  const [multiSelected,  setMultiSelected]  = useState<Set<number>>(new Set())
  const [formStep,       setFormStep]       = useState<FormStep>('idle')
  const [errorMsg,       setErrorMsg]       = useState('')
  const [bookingRef,     setBookingRef]     = useState('')
  const [largeParty,     setLargeParty]     = useState(false)

  // Group Wizard state
  const [showGroupWizard, setShowGroupWizard] = useState(false)
  const [wizardGuests,    setWizardGuests]    = useState(10)
  const [wizardZone,      setWizardZone]      = useState<ZoneId | 'any'>('any')
  const [wizardPreview,   setWizardPreview]   = useState<TableDef[]>([])
  const [wizardShuffleIdx, setWizardShuffleIdx] = useState(0)
  const [showFormPicker, setShowFormPicker] = useState(false)
  const [toast,          setToast]          = useState<{ label: string } | null>(null)
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Form state — flat, no nested component ─────────────────────────────────
  const [firstName,   setFirstName]   = useState('')
  const [lastName,    setLastName]    = useState('')
  const [email,       setEmail]       = useState('')
  const [phone,       setPhone]       = useState('')
  const [time,        setTime]        = useState('')
  const [guests,      setGuests]      = useState(2)
  const [comment,     setComment]     = useState('')
  const [callMeBack,  setCallMeBack]  = useState(false)
  const [availableSlots, setAvailableSlots] = useState<string[]>([])

  // Sync date/time from AI suggestion + auto-select all suggested tables
  useEffect(() => {
    if (mapState.suggestedDate && mapState.suggestedDate !== date) {
      setDate(mapState.suggestedDate)
    }
    if (mapState.suggestedTime) {
      setTime(mapState.suggestedTime)
    }
    if (mapState.suggestedTables.length > 0) {
      const ids = new Set(mapState.suggestedTables.map(t => t.tableId))
      setMultiSelected(ids)
      const firstTable = TABLES.find(t => ids.has(t.id))
      if (firstTable) setSelected(firstTable)
      const totalSeats = TABLES
        .filter(t => ids.has(t.id))
        .reduce((s, t) => s + t.seats, 0)
      setGuests(Math.min(totalSeats, 85))
      setFormStep('form')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapState.suggestedTables, mapState.suggestedDate, mapState.suggestedTime])

  function resetForm() {
    setFirstName(''); setLastName(''); setEmail(''); setPhone('')
    setTime(''); setGuests(2); setComment(''); setCallMeBack(false)
    setAvailableSlots([])
    setMultiSelected(new Set())
  }

  // ── Load availability when date changes ────────────────────────────────────
  const loadAvailability = useCallback(async (d: string, currentSelected?: TableDef | null) => {
    setLoadingMap(true)
    setMapError('')

    try {
      if (SERVICE_IDS.table2 === 0) await fetchServices()
      const avail = await getServiceAvailability(d)

      const occupied = new Set<number>()
      if (avail[SERVICE_IDS.table2]  === false) TABLES_BY_SERVICE.table2.forEach(id => occupied.add(id))
      if (avail[SERVICE_IDS.table4]  === false) TABLES_BY_SERVICE.table4.forEach(id => occupied.add(id))
      if (avail[SERVICE_IDS.table15] === false) TABLES_BY_SERVICE.table15.forEach(id => occupied.add(id))
      setOccupiedIds(occupied)

      // If a table was selected, check if it's now occupied
      if (currentSelected) {
        if (occupied.has(currentSelected.id)) {
          setFormStep('conflict')
        } else {
          setFormStep('form')
          const slots = await getSlotsForService(d, pickServiceId(currentSelected.seats))
          setAvailableSlots(slots)
        }
      }
    } catch (e) {
      console.error('[TableMap] availability error:', e)
      setMapError('Could not load live availability — showing all tables as available.')
      setOccupiedIds(new Set())
    } finally {
      setLoadingMap(false)
    }
  }, [])

  useEffect(() => {
    if (!date) return
    loadAvailability(date, selected)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, loadAvailability])

  // ── Toast helper ────────────────────────────────────────────────────────────
  function showToast(label: string) {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ label })
    toastTimer.current = setTimeout(() => setToast(null), 4000)
  }

  // ── Auto-pick N seats worth of free tables ───────────────────────────────────
  function autoPickTables(targetSeats: number) {
    const available = TABLES.filter(t => !occupiedIds.has(t.id))
    if (available.length === 0) {
      showToast('No tables available on this date — try another date')
      return
    }
    // Prefer Il Sala for groups, then La Terrazza, then others
    const preferred = [
      ...available.filter(t => t.zone === 'sala'),
      ...available.filter(t => t.zone === 'terrace'),
      ...available.filter(t => t.zone === 'bar'),
      ...available.filter(t => t.zone === 'vip'),
    ]
    const picked = new Set<number>()
    let seats = 0
    for (const t of preferred) {
      if (seats >= targetSeats) break
      picked.add(t.id)
      seats += t.seats
    }
    if (picked.size === 0) {
      showToast('Not enough tables available — try a different date')
      return
    }
    setMultiSelected(picked)
    const first = TABLES.find(t => picked.has(t.id))
    if (first) setSelected(first)
    setGuests(Math.min(seats, 85))
    setFormStep('form')
    setErrorMsg('')
    showToast(`${picked.size} tables selected · ${seats} seats total`)
  }

  // ── Group Wizard logic ────────────────────────────────────────────────────────
  // Returns all possible table combinations for N guests, sorted by compactness
  function computeWizardCombinations(targetSeats: number, zone: ZoneId | 'any'): TableDef[][] {
    const pool = TABLES.filter(t =>
      !occupiedIds.has(t.id) && (zone === 'any' || t.zone === zone)
    )
    if (pool.length === 0) return []

    // Strategy: greedy combinations starting from different anchor tables
    const combos: TableDef[][] = []
    const tryFrom = (anchors: ZoneId[]) => {
      const ordered = [
        ...pool.filter(t => anchors.includes(t.zone)),
        ...pool.filter(t => !anchors.includes(t.zone)),
      ]
      // Try starting the greedy pick from each table as offset
      for (let offset = 0; offset < Math.min(ordered.length, 8); offset++) {
        const rotated = [...ordered.slice(offset), ...ordered.slice(0, offset)]
        const picked: TableDef[] = []
        let seats = 0
        for (const t of rotated) {
          if (seats >= targetSeats) break
          picked.push(t)
          seats += t.seats
        }
        if (seats >= targetSeats && picked.length > 0) {
          // Deduplicate by sorted IDs
          const key = picked.map(t => t.id).sort().join(',')
          if (!combos.some(c => c.map(t => t.id).sort().join(',') === key)) {
            combos.push(picked)
          }
        }
      }
    }
    tryFrom(['sala'])
    tryFrom(['terrace'])
    tryFrom(['vip'])
    tryFrom(['bar'])
    return combos
  }

  function wizardGenerate(guests: number, zone: ZoneId | 'any', shuffleIdx: number) {
    const combos = computeWizardCombinations(guests, zone)
    if (combos.length === 0) {
      setWizardPreview([])
      return
    }
    setWizardPreview(combos[shuffleIdx % combos.length])
  }

  function openGroupWizard() {
    setShowGroupWizard(true)
    setWizardShuffleIdx(0)
    wizardGenerate(wizardGuests, wizardZone, 0)
  }

  function wizardConfirm() {
    if (wizardPreview.length === 0) return
    const ids = new Set(wizardPreview.map(t => t.id))
    setMultiSelected(ids)
    setSelected(wizardPreview[0])
    const totalSeats = wizardPreview.reduce((s, t) => s + t.seats, 0)
    setGuests(Math.min(totalSeats, 85))
    setFormStep('form')
    setErrorMsg('')
    setShowGroupWizard(false)
  }

  // ── Table click ─────────────────────────────────────────────────────────────
  async function handleTableClick(t: TableDef) {
    // Occupied on the selected date in single mode → conflict
    if (date && occupiedIds.has(t.id) && multiSelected.size === 0 && selected?.id !== t.id) {
      setSelected(t)
      setFormStep('conflict')
      return
    }

    // Single mode: clicking the already-selected table deselects it
    if (multiSelected.size === 0 && selected?.id === t.id) {
      setSelected(null)
      setFormStep('idle')
      resetForm()
      return
    }

    // Group mode: toggle table in/out of multiSelected
    if (multiSelected.size > 0) {
      if (multiSelected.has(t.id)) {
        // Remove from group
        const next = new Set(multiSelected)
        next.delete(t.id)
        if (next.size === 0) {
          // All removed → back to idle
          setMultiSelected(new Set())
          setSelected(null)
          setFormStep('idle')
          resetForm()
        } else {
          setMultiSelected(next)
          const newSeats = TABLES.filter(td => next.has(td.id)).reduce((s, td) => s + td.seats, 0)
          setGuests(Math.min(newSeats, 85))
          const first = TABLES.find(td => next.has(td.id))
          if (first) setSelected(first)
        }
      } else {
        // Add to group (if available)
        if (!date || !occupiedIds.has(t.id)) {
          const next = new Set(multiSelected)
          next.add(t.id)
          setMultiSelected(next)
          const newSeats = TABLES.filter(td => next.has(td.id)).reduce((s, td) => s + td.seats, 0)
          setGuests(Math.min(newSeats, 85))
          setSelected(t)
          showToast(`Table ${t.label} added — ${newSeats} seats total`)
        } else {
          showToast(`Table ${t.label} is not available on this date`)
        }
      }
      setFormStep('form')
      setErrorMsg('')
      return
    }

    setSelected(t)
    setFormStep('form')
    setGuests(Math.min(t.seats, 14))
    setLargeParty(false)
    setErrorMsg('')
    setTime('')
    if (date) {
      const slots = await getSlotsForService(date, pickServiceId(t.seats))
      setAvailableSlots(slots)
    } else {
      showToast(`Table ${t.label} selected — now pick a date to check availability`)
    }
  }

  // ── Date change from inside the form ────────────────────────────────────────
  async function handleFormDateChange(newDate: string) {
    setDate(newDate)
    setShowFormPicker(false)
    if (!newDate) return
    setLoadingMap(true)
    setMapError('')
    try {
      if (SERVICE_IDS.table2 === 0) await fetchServices()
      const avail = await getServiceAvailability(newDate)
      const occupied = new Set<number>()
      if (avail[SERVICE_IDS.table2]  === false) TABLES_BY_SERVICE.table2.forEach(id => occupied.add(id))
      if (avail[SERVICE_IDS.table4]  === false) TABLES_BY_SERVICE.table4.forEach(id => occupied.add(id))
      if (avail[SERVICE_IDS.table15] === false) TABLES_BY_SERVICE.table15.forEach(id => occupied.add(id))
      setOccupiedIds(occupied)
      // Check if currently selected table is now taken
      if (selected && occupied.has(selected.id)) {
        setFormStep('conflict')
        return
      }
      if (selected) {
        const slots = await getSlotsForService(newDate, pickServiceId(selected.seats))
        setAvailableSlots(slots)
        setFormStep('form')
      }
    } catch (e) {
      console.error('[TableMap] form date availability error:', e)
      setMapError('Could not load live availability.')
    } finally {
      setLoadingMap(false)
    }
  }

  function handleDeselect() {
    setSelected(null)
    setMultiSelected(new Set())
    setFormStep('idle')
    setLargeParty(false)
    resetForm()
  }

  // ── Submit ─────────────────────────────────────────────────────────────────
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!selected || !date) return
    setFormStep('loading')
    try {
      if (SERVICE_IDS.table2 === 0) await fetchServices()

      // For group bookings use total seat count across all selected tables
      const isGroup = multiSelected.size > 1
      const totalSeats = isGroup
        ? TABLES.filter(t => multiSelected.has(t.id)).reduce((s, t) => s + t.seats, 0)
        : selected.seats
      const tableLabels = isGroup
        ? TABLES.filter(t => multiSelected.has(t.id)).map(t => t.label).join(', ')
        : selected.label
      const groupComment = isGroup
        ? `[Group booking: tables ${tableLabels}] ${comment}`.trim()
        : comment

      const ref = await createBooking({
        serviceId:  pickServiceId(totalSeats),
        seats:      totalSeats,
        date, time, firstName, lastName, email, phone,
        comment:    groupComment,
        callMeBack,
      })
      setBookingRef(ref)
      setFormStep('done')
      setOccupiedIds(prev => {
        const next = new Set(prev)
        if (isGroup) multiSelected.forEach(id => next.add(id))
        else next.add(selected.id)
        return next
      })
    } catch (err) {
      console.error('[TableMap] booking error:', err)
      setErrorMsg(err instanceof Error ? err.message : 'Booking failed. Please try again.')
      setFormStep('error')
    }
  }

  // ── Validation helpers ──────────────────────────────────────────────────────
  function sanitizeName(val: string): string { return val }
  function sanitizePhone(val: string): string {
    return val.replace(/[^+0-9\s\-()\[\]]/g, '')
  }
  function validateEmail(val: string): string {
    if (!val) return ''
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Invalid email format'
    return ''
  }
  function validatePhone(val: string): string {
    if (!val) return ''
    if (val.replace(/[\s\-+()\[\]]/g, '').length < 6) return 'Phone number too short'
    return ''
  }

  const emailError = email ? validateEmail(email) : ''
  const phoneError = phone ? validatePhone(phone) : ''
  const firstNameError = ''
  const lastNameError  = ''

  const isValid = !!(time && firstName.trim() && lastName.trim() && email.trim() && phone.trim()
    && !validateEmail(email) && !validatePhone(phone))

  // Group mode helpers
  const isGroupMode = multiSelected.size > 1
  const groupTables = TABLES.filter(t => multiSelected.has(t.id))
  const groupTotalSeats = groupTables.reduce((s, t) => s + t.seats, 0)
  const groupLabels = groupTables.map(t => t.label).join(', ')

  function tableStatus(t: TableDef): TableStatus {
    // Multi-selected tables → selected (dark blue)
    if (multiSelected.has(t.id)) return 'selected'
    // Single selected
    if (selected?.id === t.id && multiSelected.size === 0) return 'selected'
    if (suggestedIds.has(t.id)) {
      // AI-suggested but not yet picked — stay gold even if occupied
      return occupiedIds.has(t.id) ? 'suggested-occupied' : 'suggested'
    }
    if (occupiedIds.has(t.id)) return 'occupied'
    return 'available'
  }

  // Only count tables that are actually bookable (not AI-suggested already picked)
  const availableCount = date ? TABLES.filter(t => !occupiedIds.has(t.id)).length : TABLES.length
  const occupiedCount  = date ? occupiedIds.size : 0
  const isFullyBooked  = date && availableCount === 0

  // ── Group bracket: only draw around AVAILABLE suggested tables ───────────────
  // If a date is selected, skip occupied tables from the bracket
  const suggestedTableDefs = TABLES.filter(t =>
    suggestedIds.has(t.id) && (!date || !occupiedIds.has(t.id))
  )
  const groupBrackets = suggestedTableDefs.length >= 2
    ? Object.values(
        suggestedTableDefs.reduce((acc, t) => {
          if (!acc[t.zone]) acc[t.zone] = { zone: t.zone, tables: [] }
          acc[t.zone].tables.push(t)
          return acc
        }, {} as Record<string, { zone: string; tables: TableDef[] }>)
      )
        .filter(g => g.tables.length >= 2)
        .map(g => ({
          zone:       g.zone,
          x:          Math.min(...g.tables.map(t => t.x)) - 14,
          y:          Math.min(...g.tables.map(t => t.y)) - 14,
          x2:         Math.max(...g.tables.map(t => t.x + t.w)) + 14,
          y2:         Math.max(...g.tables.map(t => t.y + t.h)) + 14,
          totalSeats: g.tables.reduce((s, t) => s + t.seats, 0),
          count:      g.tables.length,
          label:      g.zone === 'Il Sala' ? 'Banquet Line' : g.zone,
        }))
    : []

  // ── Side panel — inline JSX (no nested component!) ─────────────────────────
  const renderPanel = () => {
    if (!date) return (
      <div className="bg-tm-mist border border-tm-ocean/10 p-8 text-center">
        <CalendarDays size={36} className="text-tm-ocean/40 mx-auto mb-3" />
        <p className="font-display text-tm-ocean text-lg mb-2">Choose a Date First</p>
        <p className="font-sans text-tm-deep/40 text-sm mb-5">Select a date to see real-time table availability</p>
        <button onClick={() => setShowPicker(true)} className="btn-primary" style={{ fontSize: '12px' }}>
          Open Calendar
        </button>
      </div>
    )

    if (loadingMap) return (
      <div className="bg-tm-mist border border-tm-ocean/10 p-8 text-center">
        <Loader2 size={32} className="text-tm-ocean animate-spin mx-auto mb-3" />
        <p className="font-display text-tm-ocean text-lg">Loading availability…</p>
        <p className="font-sans text-tm-deep/40 text-sm mt-2">{formatDate(date)}</p>
      </div>
    )

    // Check if AI-suggested tables are all occupied on this date
    const suggestedArr = [...suggestedIds]
    const allSuggestedOccupied = suggestedArr.length > 0 && date &&
      suggestedArr.every(id => occupiedIds.has(id))
    const someSuggestedOccupied = suggestedArr.length > 0 && date &&
      suggestedArr.some(id => occupiedIds.has(id)) && !allSuggestedOccupied

    if (formStep === 'idle') {
      // ── Fully booked: show waitlist prompt ───────────────────────────────────
      if (isFullyBooked) return (
        <div className="bg-tm-mist border border-coral/20 p-6">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 bg-coral/10 flex items-center justify-center flex-shrink-0">
              <span className="text-lg">📅</span>
            </div>
            <div>
              <p className="font-display text-ocean text-base">Fully booked on this date</p>
              <p className="font-sans text-deep/50 text-xs mt-0.5">{formatDate(date)}</p>
            </div>
          </div>
          <p className="font-sans text-deep/50 text-sm mb-5 leading-relaxed">
            All {TABLES.length} tables are reserved on this day. Try another date, or join the waitlist — we'll email you if a cancellation opens up.
          </p>
          <div className="space-y-2">
            <button
              onClick={() => setShowPicker(true)}
              className="w-full py-2.5 bg-ocean text-shell font-sans text-xs tracking-widest uppercase hover:bg-deep transition-all flex items-center justify-center gap-2">
              <CalendarDays size={13} /> Try Another Date
            </button>
            <WaitlistInline date={date} tableLabel="Any table" formatDate={formatDate} />
          </div>
        </div>
      )

      // ── Normal idle panel ────────────────────────────────────────────────────
      return (
        <div className="bg-tm-mist border border-tm-ocean/10 p-6">
          {/* AI suggestion warnings */}
          {allSuggestedOccupied && (
            <div className="bg-sand/20 border border-sand/40 p-3 mb-4 flex gap-2 items-start">
              <span className="text-sm flex-shrink-0">⚠️</span>
              <div>
                <p className="font-sans text-deep/70 text-xs font-medium mb-1">AI-suggested tables are taken on this date</p>
                <p className="font-sans text-deep/50 text-xs">Try another date — the same tables will stay highlighted.</p>
                <button onClick={() => setShowPicker(true)}
                  className="mt-2 px-3 py-1.5 bg-ocean text-shell font-sans text-[10px] tracking-widest uppercase hover:bg-deep transition-all">
                  Change Date
                </button>
              </div>
            </div>
          )}
          {someSuggestedOccupied && !allSuggestedOccupied && (
            <div className="bg-sand/10 border border-sand/30 p-3 mb-4 flex gap-2 items-start">
              <span className="text-sm flex-shrink-0">ℹ️</span>
              <p className="font-sans text-deep/60 text-xs">
                Some highlighted tables are taken on this date — shown with a strikethrough. Try a different date for the full setup.
              </p>
            </div>
          )}

          {!date ? (
            // No date selected
            <div className="text-center py-4">
              <CalendarDays size={36} className="text-ocean/30 mx-auto mb-3" />
              <p className="font-display text-ocean text-lg mb-1">Pick a date to start</p>
              <p className="font-sans text-deep/40 text-sm mb-5">See real-time availability before choosing a table</p>
              <button onClick={() => setShowPicker(true)} className="btn-primary" style={{ fontSize: '12px' }}>
                Open Calendar
              </button>
            </div>
          ) : (
            // Date selected, tables available
            <div>
              {/* Availability summary */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-ocean/10">
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-white border-2 border-ocean rounded-sm flex-shrink-0" />
                  <span className="font-sans text-sm text-deep font-medium">{availableCount}</span>
                  <span className="font-sans text-xs text-deep/50">available</span>
                </div>
                <div className="w-px h-4 bg-ocean/15" />
                <div className="flex items-center gap-1.5">
                  <div className="w-3 h-3 bg-gray-200 border-2 border-gray-300 rounded-sm flex-shrink-0" />
                  <span className="font-sans text-sm text-deep/50">{occupiedCount}</span>
                  <span className="font-sans text-xs text-deep/40">occupied</span>
                </div>
                <button onClick={() => setShowPicker(true)}
                  className="ml-auto font-sans text-[10px] text-ocean/60 hover:text-ocean tracking-wider uppercase transition-colors">
                  Change
                </button>
              </div>

              {/* Click hint */}
              <p className="font-sans text-xs text-deep/40 mb-4 text-center">
                Click any white table on the map to book it
              </p>

              {/* Group booking quick-pick */}
              <div className="border-t border-ocean/10 pt-4">
                <p className="font-sans text-[10px] text-deep/40 uppercase tracking-widest mb-2">Quick group booking</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {([8, 12, 16, 20] as const).map(n => {
                    const canFit = availableCount > 0 && TABLES.filter(t => !occupiedIds.has(t.id)).reduce((s, t) => s + t.seats, 0) >= n
                    return (
                      <button key={n} type="button"
                        onClick={() => autoPickTables(n)}
                        disabled={!canFit}
                        title={canFit ? `Auto-select tables for ${n}+ guests` : `Not enough available tables for ${n} guests`}
                        className={`py-2 font-sans text-xs tracking-wider uppercase transition-all ${
                          canFit
                            ? 'border border-ocean/25 text-ocean hover:bg-ocean hover:text-shell hover:border-ocean'
                            : 'border border-gray-200 text-gray-300 cursor-not-allowed bg-gray-50'
                        }`}>
                        {n}+ guests
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )
    }

    if (formStep === 'conflict' && selected) return (
      <ConflictPanel
        tableLabel={selected.label}
        date={date}
        formatDate={formatDate}
        onChooseAnother={() => { setSelected(null); setFormStep('idle') }}
        onTryDifferentDate={() => { setDate(''); setOccupiedIds(new Set()); setFormStep(selected ? 'form' : 'idle') }}
      />
    )

    if (formStep === 'done' && selected) return (
      <ConfirmedPanel
        tableLabel={isGroupMode ? groupLabels : selected.label}
        zone={isGroupMode ? `Group · ${groupTables.length} tables` : ZONE_META[selected.zone].label}
        date={date}
        time={time}
        firstName={firstName}
        lastName={lastName}
        guests={guests}
        email={email}
        bookingRef={bookingRef}
        callMeBack={callMeBack}
        formatDate={formatDate}
        onReset={() => { setSelected(null); setFormStep('idle'); resetForm() }}
      />
    )

    if (formStep === 'error') return (
      <div className="bg-shell border border-coral/30 p-6 text-center">
        <div className="text-3xl mb-3">⚠️</div>
        <p className="font-display text-coral text-lg mb-2">Booking Failed</p>
        <p className="font-sans text-tm-deep/50 text-sm mb-4 break-words">{errorMsg}</p>
        <button onClick={() => setFormStep('form')}
          className="px-5 py-2 border border-ocean text-tm-ocean font-sans text-xs tracking-widest uppercase hover:bg-ocean hover:text-shell transition-all">
          Try Again
        </button>
      </div>
    )

    if (largeParty) return (
      <div className="bg-shell border border-sand/30 p-6 text-center shadow-xl">
        <div className="text-4xl mb-3">🎉</div>
        <h3 className="font-display text-tm-ocean text-xl mb-2">Large Group?</h3>
        <p className="font-sans text-tm-deep/50 text-sm mb-6">
          For <strong>40 or more guests</strong> please contact our manager.
        </p>
        <div className="space-y-2 mb-5">
          <a href="tel:+34931234567" className="flex items-center justify-center gap-2 w-full py-2.5 border border-ocean/30 text-tm-ocean hover:bg-ocean hover:text-shell transition-all font-sans text-sm">
            <PhoneCall size={14} /> +34 93 123 45 67
          </a>
          <a href="mailto:groups@brezza.com" className="flex items-center justify-center gap-2 w-full py-2.5 border border-ocean/30 text-tm-ocean hover:bg-ocean hover:text-shell transition-all font-sans text-sm">
            <Mail size={14} /> groups@brezza.com
          </a>
        </div>
        <button onClick={() => setLargeParty(false)} className="font-sans text-xs text-tm-deep/40 hover:text-tm-deep/70 underline">
          ← Back
        </button>
      </div>
    )

    // Booking form — inline, no wrapper component
    if (!selected) return null
    return (
      <div className="bg-tm-white border border-tm-ocean/10 shadow-xl">
        {isGroupMode ? (
          <div className="bg-ocean text-shell px-5 pt-4 pb-3">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1 min-w-0 pr-3">
                <p className="font-sans text-[10px] tracking-widest uppercase text-shell/50">Group Booking</p>
                <p className="font-display text-xl leading-tight mt-0.5">
                  {groupTotalSeats} seats · {groupTables.length} tables
                </p>
                <p className="font-sans text-xs text-shell/60 mt-0.5 truncate">{groupLabels}</p>
              </div>
              <button onClick={handleDeselect} className="text-shell/40 hover:text-shell transition-colors flex-shrink-0">
                <X size={18} />
              </button>
            </div>
            {/* Group action buttons */}
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => autoPickTables(groupTotalSeats)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-shell/15 hover:bg-shell/25 font-sans text-[10px] tracking-wider uppercase text-shell/80 hover:text-shell transition-all"
              >
                <Sparkles size={10} /> Shuffle Tables
              </button>
              <button
                type="button"
                onClick={() => autoPickTables(groupTotalSeats + 4)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-shell/15 hover:bg-shell/25 font-sans text-[10px] tracking-wider uppercase text-shell/80 hover:text-shell transition-all"
              >
                + More Space
              </button>
              <button
                type="button"
                onClick={() => { setMultiSelected(new Set()); setSelected(null); setFormStep('idle'); resetForm() }}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-shell/20 hover:border-shell/50 font-sans text-[10px] tracking-wider uppercase text-shell/50 hover:text-shell transition-all ml-auto"
              >
                Clear
              </button>
            </div>
            <p className="font-sans text-[9px] text-shell/35 mt-2">
              Click any table on the map to add or remove it from the group
            </p>
          </div>
        ) : (
          <div className="bg-ocean text-shell px-5 py-4 flex justify-between items-center">
            <div>
              <p className="font-sans text-[10px] tracking-widest uppercase text-shell/50">Selected</p>
              <p className="font-display text-lg">{ZONE_META[selected.zone].label} · Table {selected.label}</p>
              <p className="font-sans text-xs text-shell/50 mt-0.5">Up to {selected.seats} guests · {formatDate(date)}</p>
            </div>
            <button onClick={handleDeselect} className="text-shell/40 hover:text-shell transition-colors">
              <X size={18} />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          {/* Date selection — inline in form */}
          <div>
            <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
              <CalendarDays size={8} className="inline mr-1" />Date *
            </label>
            <button
              type="button"
              onClick={() => setShowFormPicker(true)}
              className={`w-full border px-2.5 py-2 font-sans text-sm text-left transition-colors focus:outline-none ${
                date ? 'border-ocean/20 text-tm-deep hover:border-ocean' : 'border-coral/40 text-tm-deep/40 bg-coral/5 animate-pulse hover:animate-none hover:border-coral'
              }`}
            >
              {date ? formatDate(date) : '⚠ Pick a date to check availability…'}
            </button>
            {loadingMap && (
              <p className="font-sans text-[10px] text-tm-ocean mt-1 flex items-center gap-1">
                <Loader2 size={9} className="animate-spin" /> Checking availability…
              </p>
            )}
          </div>

          {/* First + Last name */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
                <User size={8} className="inline mr-1" />First Name *
              </label>
              <input
                type="text"
                value={firstName}
                onChange={e => setFirstName(sanitizeName(e.target.value))}
                placeholder="John"
                required
                maxLength={50}
                className={`w-full border px-2.5 py-2 font-sans text-sm text-tm-deep placeholder:text-tm-deep/25 focus:outline-none focus:border-ocean ${firstNameError ? 'border-red-400' : 'border-ocean/20'}`}
              />
              {firstNameError && <p className="font-sans text-[10px] text-red-400 mt-0.5">{firstNameError}</p>}
            </div>
            <div>
              <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">Last Name *</label>
              <input
                type="text"
                value={lastName}
                onChange={e => setLastName(sanitizeName(e.target.value))}
                placeholder="Smith"
                required
                maxLength={50}
                className={`w-full border px-2.5 py-2 font-sans text-sm text-tm-deep placeholder:text-tm-deep/25 focus:outline-none focus:border-ocean ${lastNameError ? 'border-red-400' : 'border-ocean/20'}`}
              />
              {lastNameError && <p className="font-sans text-[10px] text-red-400 mt-0.5">{lastNameError}</p>}
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
              <Mail size={8} className="inline mr-1" />Email *
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value.trim())}
              placeholder="john@gmail.com"
              required
              maxLength={100}
              className={`w-full border px-2.5 py-2 font-sans text-sm text-tm-deep placeholder:text-tm-deep/25 focus:outline-none focus:border-ocean ${emailError && email ? 'border-red-400' : 'border-ocean/20'}`}
            />
            {emailError && email && <p className="font-sans text-[10px] text-red-400 mt-0.5">{emailError}</p>}
          </div>

          {/* Phone */}
          <div>
            <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
              <Phone size={8} className="inline mr-1" />Phone * <span className="normal-case text-tm-deep/30">(+45 XXXXXXXX)</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(sanitizePhone(e.target.value))}
              placeholder="+45 12345678"
              required
              maxLength={16}
              className={`w-full border px-2.5 py-2 font-sans text-sm text-tm-deep placeholder:text-tm-deep/25 focus:outline-none focus:border-ocean ${phoneError && phone ? 'border-red-400' : 'border-ocean/20'}`}
            />
            {phoneError && phone && <p className="font-sans text-[10px] text-red-400 mt-0.5">{phoneError}</p>}
          </div>

          {/* Time */}
          <div>
            <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
              <Clock size={8} className="inline mr-1" />Time *
            </label>
            <select
              value={time}
              onChange={e => setTime(e.target.value)}
              required
              className="w-full border border-ocean/20 px-2.5 py-2 font-sans text-sm text-tm-deep focus:outline-none focus:border-ocean bg-white"
            >
              <option value="">Select time</option>
              {(availableSlots.length > 0 ? availableSlots : TIME_SLOTS).map(t => <option key={t}>{t}</option>)}
            </select>
          </div>

          {/* Guests */}
          <div>
            <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
              <Users size={8} className="inline mr-1" />Guests
              {isGroupMode && (
                <span className="ml-2 normal-case text-ocean/60">
                  (max {groupTotalSeats} across {groupTables.length} tables)
                </span>
              )}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: isGroupMode ? Math.min(groupTotalSeats, 30) : 14 }, (_, i) => i + 1).map(n => (
                <button key={n} type="button" onClick={() => setGuests(n)}
                  className={`w-8 h-8 font-sans text-xs transition-all ${
                    guests === n ? 'bg-ocean text-shell' : 'bg-mist text-tm-deep/60 hover:bg-ocean/10 border border-ocean/10'
                  }`}>
                  {n}
                </button>
              ))}
              {!isGroupMode && (
                <button type="button" onClick={() => setLargeParty(true)}
                  className="px-2 h-8 font-sans text-[10px] bg-sand/30 text-tm-deep/60 hover:bg-coral hover:text-shell border border-sand/50 transition-all">
                  40+
                </button>
              )}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block font-sans text-[10px] tracking-widest uppercase text-tm-deep/40 mb-1">
              <MessageSquare size={8} className="inline mr-1" />Message for Restaurant
            </label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Special requests, dietary needs, occasion..."
              rows={2}
              className="w-full border border-ocean/20 px-2.5 py-2 font-sans text-sm text-tm-deep placeholder:text-tm-deep/25 focus:outline-none focus:border-ocean resize-none"
            />
          </div>

          {/* Call back */}
          <label className="flex items-start gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={callMeBack}
              onChange={e => setCallMeBack(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-ocean cursor-pointer"
            />
            <span className="font-sans text-xs text-tm-deep/60 group-hover:text-tm-deep/80 leading-snug">
              Ask restaurant to call me back to confirm
            </span>
          </label>

          <button
            type="submit"
            disabled={!isValid || formStep === 'loading'}
            className="w-full py-3 bg-ocean text-shell font-sans text-xs tracking-widest uppercase hover:bg-deep transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {formStep === 'loading'
              ? <><Loader2 size={14} className="animate-spin" /> Processing…</>
              : 'Confirm Reservation'
            }
          </button>

          <p className="font-sans text-[10px] text-tm-deep/30 text-center">
            Confirmation by SMS & email · Free cancellation up to 2 hrs before
          </p>
        </form>
      </div>
    )
  }

  // Fixed light colors for table map (not affected by dark theme)
  const TM = {
    bg:        '#F5F8FA',
    bar:       '#0D2233',
    barText:   '#F9F6F0',
    btnPrimary:'#E07A5F',
    panel:     '#FFFFFF',
    panelBdr:  '#D6E4ED',
    textMain:  '#1B4D6E',
    textSub:   'rgba(13,34,51,0.5)',
    textFaint: 'rgba(13,34,51,0.35)',
  }

  return (
    <section id="tables" className="py-20 overflow-hidden bg-tm-bg">
      <div className="max-w-7xl mx-auto px-6">

        {/* Date bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 mb-8"
          style={{ background: TM.bar, color: TM.barText }}>
          <div className="flex items-center gap-3">
            <CalendarDays size={18} style={{ color: '#E07A5F' }} />
            <div>
              <p className="font-sans text-[10px] tracking-[0.2em] uppercase" style={{ color: 'rgba(249,246,240,0.4)' }}>Viewing availability for</p>
              <p className="font-display text-lg" style={{ color: TM.barText }}>{date ? formatDate(date) : 'No date selected'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {date && !loadingMap && (
              <div className="flex items-center gap-4 mr-2">
                <span className="flex items-center gap-1.5 font-sans text-xs" style={{ color: 'rgba(249,246,240,0.7)' }}>
                  <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: '#fff', border: '1px solid rgba(255,255,255,0.4)' }} />
                  {availableCount} available
                </span>
                <span className="flex items-center gap-1.5 font-sans text-xs" style={{ color: 'rgba(249,246,240,0.45)' }}>
                  <span className="w-2.5 h-2.5 rounded-sm bg-gray-400 inline-block" />
                  {occupiedCount} occupied
                </span>
              </div>
            )}
            {loadingMap && <Loader2 size={14} className="animate-spin mr-2" style={{ color: '#E07A5F' }} />}
            <button
              onClick={openGroupWizard}
              className="flex items-center gap-2 px-5 py-2.5 font-sans text-xs tracking-widest uppercase transition-all duration-300 border"
              style={{ borderColor: 'rgba(249,246,240,0.25)', color: 'rgba(249,246,240,0.75)' }}
              title="Group Booking Wizard"
            >
              <Users size={14} /> Group
            </button>
            <button
              onClick={() => setShowPicker(true)}
              className="flex items-center gap-2 px-5 py-2.5 font-sans text-xs tracking-widest uppercase transition-all duration-300"
              style={{ background: TM.btnPrimary, color: '#fff' }}
            >
              <CalendarDays size={14} />
              {date ? 'Change Date' : 'Pick a Date'}
            </button>
            {date && (
              <button
                onClick={() => { setDate(''); setOccupiedIds(new Set()); setSelected(null); setFormStep('idle'); resetForm() }}
                className="p-2.5 transition-all"
                style={{ border: '1px solid rgba(249,246,240,0.2)', color: 'rgba(249,246,240,0.4)' }}
                title="Clear date"
              >
                <RefreshCw size={14} />
              </button>
            )}
          </div>
        </div>

        {mapError && (
          <div className="mb-4 px-4 py-3 font-sans text-sm text-center"
            style={{ background: 'rgba(232,201,138,0.15)', border: '1px solid rgba(232,201,138,0.4)', color: TM.textSub }}>
            ⚠️ {mapError}
          </div>
        )}

        {!date && (
          <div className="mb-6 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 font-sans text-sm"
              style={{ background: 'rgba(27,77,110,0.07)', border: '1px solid rgba(27,77,110,0.15)', color: TM.textMain }}>
              <CalendarDays size={14} /> Pick a date above to see which tables are available
            </div>
          </div>
        )}

        <div className="flex flex-col xl:flex-row gap-8 items-start justify-center">

          {/* SVG map */}
          <div className="w-full xl:w-auto overflow-x-auto">
            <div className="min-w-[600px]">
              <svg viewBox="0 0 800 500" className="w-full max-w-3xl mx-auto" style={{ height: 'auto' }}>
                <rect x="20" y="20" width="760" height="460" rx="4" fill="#F0F6FA" stroke="#1B4D6E" strokeWidth="2" strokeOpacity="0.3" />
                <rect x="25"  y="25" width="200" height="450" rx="3" fill="#EBF3F8" />
                <text x="125" y="470" textAnchor="middle" fontFamily="Playfair Display,serif" fontSize="11" fill="#1B4D6E" opacity="0.5">La Terrazza</text>
                <rect x="225" y="25" width="355" height="450" rx="3" fill="#F5F9FC" />
                <text x="402" y="470" textAnchor="middle" fontFamily="Playfair Display,serif" fontSize="11" fill="#1B4D6E" opacity="0.5">Il Sala</text>
                <rect x="600" y="25" width="175" height="210" rx="3" fill="#FDF1EC" />
                <text x="687" y="250" textAnchor="middle" fontFamily="Playfair Display,serif" fontSize="10" fill="#F4845F" opacity="0.7">Sunset Bar</text>
                <rect x="608" y="185" width="159" height="22" rx="2" fill="#F4845F" opacity="0.25" />
                <text x="687" y="200" textAnchor="middle" fontFamily="DM Sans,sans-serif" fontSize="8" fill="#F4845F" opacity="0.9">BAR COUNTER</text>
                <rect x="600" y="235" width="175" height="240" rx="3" fill="#FBF7ED" />
                <text x="687" y="488" textAnchor="middle" fontFamily="Playfair Display,serif" fontSize="10" fill="#E8C98A" opacity="0.9">VIP Cave</text>
                <line x1="225" y1="30" x2="225" y2="470" stroke="#1B4D6E" strokeWidth="1" strokeOpacity="0.15" />
                <line x1="600" y1="30" x2="600" y2="470" stroke="#1B4D6E" strokeWidth="1" strokeOpacity="0.15" />
                <line x1="605" y1="235" x2="770" y2="235" stroke="#F4845F" strokeWidth="1" strokeOpacity="0.3" />

                {/* Group banquet bracket — only around available AI-suggested tables */}
                {groupBrackets.map((b, i) => {
                  const midX = (b.x + b.x2) / 2
                  const w = b.x2 - b.x
                  const h = b.y2 - b.y
                  const pillW = Math.min(w - 8, 120)
                  const pillTxt = `${b.label} · ${b.count} tables · ${b.totalSeats} seats`
                  return (
                    <g key={`bracket-${i}`}>
                      {/* Soft fill */}
                      <rect x={b.x} y={b.y} width={w} height={h}
                        rx="10" fill="#1B4D6E" fillOpacity="0.07" />
                      {/* Animated dashed border */}
                      <rect x={b.x} y={b.y} width={w} height={h}
                        rx="10" fill="none" stroke="#1B4D6E"
                        strokeWidth="1.5" strokeDasharray="10 5"
                        strokeOpacity="0.4"
                        style={{ animation: 'suggestPulse 2.5s ease-in-out infinite' }} />
                      {/* Corner accents */}
                      <path d={`M${b.x + 10},${b.y} L${b.x},${b.y} L${b.x},${b.y + 10}`}
                        fill="none" stroke="#1B4D6E" strokeWidth="2.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <path d={`M${b.x2 - 10},${b.y} L${b.x2},${b.y} L${b.x2},${b.y + 10}`}
                        fill="none" stroke="#1B4D6E" strokeWidth="2.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <path d={`M${b.x + 10},${b.y2} L${b.x},${b.y2} L${b.x},${b.y2 - 10}`}
                        fill="none" stroke="#1B4D6E" strokeWidth="2.5" strokeOpacity="0.7" strokeLinecap="round" />
                      <path d={`M${b.x2 - 10},${b.y2} L${b.x2},${b.y2} L${b.x2},${b.y2 - 10}`}
                        fill="none" stroke="#1B4D6E" strokeWidth="2.5" strokeOpacity="0.7" strokeLinecap="round" />
                      {/* Label pill */}
                      <rect x={midX - pillW/2} y={b.y - 19} width={pillW} height={17}
                        rx="8.5" fill="#1B4D6E" />
                      <text x={midX} y={b.y - 7} textAnchor="middle"
                        fontFamily="DM Sans,sans-serif" fontSize="8" fontWeight="600" fill="#F9F6F0"
                        letterSpacing="0.5">
                        {pillTxt}
                      </text>
                    </g>
                  )
                })}

                {TABLES.map(t => {
                  const status = tableStatus(t)
                  const c  = COLORS[status]
                  const cx = t.x + t.w / 2
                  const cy = t.y + t.h / 2
                  return (
                    <g key={t.id} onClick={() => handleTableClick(t)}
                      style={{ cursor: 'pointer' }}>
                      {/* Pulse ring for AI-suggested tables (both suggested and suggested-occupied) */}
                      {(status === 'suggested' || status === 'suggested-occupied') && (
                        <rect x={t.x - 4} y={t.y - 4} width={t.w + 8} height={t.h + 8} rx="5"
                          fill="none" stroke="#D4A843" strokeWidth="1.5"
                          opacity={status === 'suggested-occupied' ? 0.3 : 0.5}
                          style={{ animation: 'suggestPulse 1.6s ease-in-out infinite' }} />
                      )}
                      <rect x={t.x} y={t.y} width={t.w} height={t.h} rx="3"
                        fill={c.fill} stroke={c.stroke}
                        strokeWidth={c.strokeWidth ?? (status === 'selected' ? 2.5 : 1)}
                        opacity={c.opacity ?? (status === 'occupied' ? 0.5 : 1)} />
                      {/* Diagonal strikethrough for suggested-occupied */}
                      {status === 'suggested-occupied' && (
                        <line x1={t.x + 4} y1={t.y + 4} x2={t.x + t.w - 4} y2={t.y + t.h - 4}
                          stroke="#D4A843" strokeWidth="1.5" opacity="0.4" strokeDasharray="3 2" />
                      )}
                      {t.seats >= 2 && <>
                        <circle cx={cx - 8} cy={t.y - 5} r="4" fill={c.stroke}
                          opacity={status === 'occupied' ? 0.15 : status === 'suggested-occupied' ? 0.2 : 0.3} />
                        <circle cx={cx + 8} cy={t.y - 5} r="4" fill={c.stroke}
                          opacity={status === 'occupied' ? 0.15 : status === 'suggested-occupied' ? 0.2 : 0.3} />
                      </>}
                      {t.seats >= 4 && <>
                        <circle cx={cx - 8} cy={t.y + t.h + 5} r="4" fill={c.stroke}
                          opacity={status === 'occupied' ? 0.15 : status === 'suggested-occupied' ? 0.2 : 0.3} />
                        <circle cx={cx + 8} cy={t.y + t.h + 5} r="4" fill={c.stroke}
                          opacity={status === 'occupied' ? 0.15 : status === 'suggested-occupied' ? 0.2 : 0.3} />
                      </>}
                      {t.seats >= 6 && <>
                        <circle cx={t.x - 5}       cy={cy} r="4" fill={c.stroke}
                          opacity={status === 'occupied' ? 0.15 : status === 'suggested-occupied' ? 0.2 : 0.3} />
                        <circle cx={t.x + t.w + 5} cy={cy} r="4" fill={c.stroke}
                          opacity={status === 'occupied' ? 0.15 : status === 'suggested-occupied' ? 0.2 : 0.3} />
                      </>}
                      <text x={cx} y={cy - 3} textAnchor="middle" fontFamily="DM Sans,sans-serif"
                        fontSize="9" fontWeight="500" fill={c.text}
                        opacity={status === 'occupied' ? 0.4 : status === 'suggested-occupied' ? 0.6 : 1}>
                        {t.label}
                      </text>
                      <text x={cx} y={cy + 8} textAnchor="middle" fontFamily="DM Sans,sans-serif"
                        fontSize="8" fill={c.text}
                        opacity={status === 'occupied' ? 0.3 : status === 'suggested-occupied' ? 0.5 : 0.7}>
                        {t.seats}p
                      </text>
                      {status === 'occupied' && date && (
                        <text x={cx} y={cy + 19} textAnchor="middle" fontFamily="DM Sans,sans-serif"
                          fontSize="7" fill="#999" opacity="0.8">Booked</text>
                      )}
                      {status === 'suggested' && (
                        <text x={cx} y={cy + 19} textAnchor="middle" fontFamily="DM Sans,sans-serif"
                          fontSize="7" fontWeight="600" fill="#8B6914">AI Pick</text>
                      )}
                      {status === 'suggested-occupied' && (
                        <text x={cx} y={cy + 19} textAnchor="middle" fontFamily="DM Sans,sans-serif"
                          fontSize="7" fontWeight="600" fill="#B8860B" opacity="0.7">Taken</text>
                      )}
                    </g>
                  )
                })}

                {loadingMap && (
                  <rect x="20" y="20" width="760" height="460" rx="4" fill="#F9F6F0" opacity="0.7" />
                )}
                <text x="787" y="260" textAnchor="middle" fontFamily="DM Sans,sans-serif"
                  fontSize="9" fill="#1B4D6E" opacity="0.3" transform="rotate(-90 787 260)">🌊 SEA VIEW</text>
              </svg>
            </div>
          </div>

          {/* Side panel */}
          <div className="w-full xl:w-96 flex-shrink-0">
            <div className="p-5 mb-4" style={{ background: '#fff', border: '1px solid rgba(27,77,110,0.12)' }}>
              <h3 className="font-display text-base mb-3" style={{ color: '#1B4D6E' }}>Zones</h3>
              <ul className="space-y-2">
                {(Object.entries(ZONE_META) as [ZoneId, {label:string;color:string}][]).map(([id, z]) => (
                  <li key={id} className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-sm" style={{ background: z.color + '20', border: `2px solid ${z.color}` }} />
                    <p className="font-display text-sm" style={{ color: '#0D2233' }}>{z.label}</p>
                  </li>
                ))}
              </ul>
            </div>
            {renderPanel()}
          </div>
        </div>
      </div>

      {showPicker && (
        <DatePicker
          value={date}
          onChange={v => { setDate(v); setShowPicker(false) }}
          onClose={() => setShowPicker(false)}
        />
      )}
      {showFormPicker && (
        <DatePicker
          value={date}
          onChange={handleFormDateChange}
          onClose={() => setShowFormPicker(false)}
        />
      )}

      {/* ── Group Booking Wizard Modal ─────────────────────────────────────────── */}
      {showGroupWizard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={() => setShowGroupWizard(false)}>
          <div className="absolute inset-0 bg-deep/50 backdrop-blur-sm" />
          <div
            className="relative bg-shell shadow-2xl w-full max-w-md overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 flex items-center justify-between" style={{ background: '#0D2233' }}>
              <div>
                <p className="font-sans text-[10px] tracking-[0.25em] uppercase" style={{ color: 'rgba(249,246,240,0.45)' }}>Group Booking</p>
                <p className="font-display text-2xl text-shell mt-0.5">Find Tables for Your Group</p>
              </div>
              <button onClick={() => setShowGroupWizard(false)} className="text-shell/30 hover:text-shell transition-colors ml-4">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Guest count slider */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="font-sans text-xs uppercase tracking-widest text-deep/50">Number of guests</label>
                  <span className="font-display text-3xl text-ocean">{wizardGuests}</span>
                </div>
                <input
                  type="range" min={6} max={85} value={wizardGuests}
                  onChange={e => {
                    const v = parseInt(e.target.value)
                    setWizardGuests(v)
                    setWizardShuffleIdx(0)
                    wizardGenerate(v, wizardZone, 0)
                  }}
                  className="w-full accent-ocean"
                />
                <div className="flex justify-between font-sans text-[10px] text-deep/30 mt-1">
                  <span>6</span><span>20</span><span>40</span><span>60</span><span>85</span>
                </div>
                {/* Quick picks */}
                <div className="flex gap-2 mt-3 flex-wrap">
                  {[8, 10, 15, 20, 30, 40].map(n => (
                    <button key={n} onClick={() => {
                      setWizardGuests(n); setWizardShuffleIdx(0); wizardGenerate(n, wizardZone, 0)
                    }}
                      className={`px-3 py-1.5 font-sans text-xs transition-all ${
                        wizardGuests === n ? 'bg-ocean text-shell' : 'border border-ocean/20 text-deep/60 hover:border-ocean hover:text-ocean'
                      }`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Zone preference */}
              <div>
                <label className="font-sans text-xs uppercase tracking-widest text-deep/50 block mb-2">Preferred zone</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'any',     label: 'Any zone',     emoji: '🗺️' },
                    { id: 'sala',    label: 'Il Sala',      emoji: '🪟' },
                    { id: 'terrace', label: 'La Terrazza',  emoji: '🌊' },
                    { id: 'vip',     label: 'VIP Cave',     emoji: '⭐' },
                    { id: 'bar',     label: 'Sunset Bar',   emoji: '🍹' },
                  ] as const).map(z => (
                    <button key={z.id}
                      onClick={() => {
                        setWizardZone(z.id as ZoneId | 'any')
                        setWizardShuffleIdx(0)
                        wizardGenerate(wizardGuests, z.id as ZoneId | 'any', 0)
                      }}
                      className={`py-2 px-3 font-sans text-xs text-left transition-all border ${
                        wizardZone === z.id
                          ? 'border-ocean bg-ocean/8 text-ocean'
                          : 'border-ocean/15 text-deep/50 hover:border-ocean/40'
                      }`}>
                      <span className="mr-1">{z.emoji}</span>{z.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview result */}
              <div className="border border-ocean/15 bg-white">
                <div className="px-4 py-3 border-b border-ocean/10 flex items-center justify-between">
                  <p className="font-sans text-[10px] uppercase tracking-widest text-deep/40">Suggested layout</p>
                  {wizardPreview.length > 0 && (
                    <button
                      onClick={() => {
                        const next = wizardShuffleIdx + 1
                        setWizardShuffleIdx(next)
                        wizardGenerate(wizardGuests, wizardZone, next)
                      }}
                      className="flex items-center gap-1.5 px-3 py-1 border border-ocean/20 text-ocean font-sans text-[10px] uppercase tracking-wider hover:bg-ocean hover:text-shell transition-all"
                    >
                      <Shuffle size={10} /> Try Different Layout
                    </button>
                  )}
                </div>

                {wizardPreview.length === 0 ? (
                  <div className="p-6 text-center">
                    <p className="font-sans text-sm text-deep/40">
                      {date
                        ? 'Not enough free tables in this zone — try "Any zone" or a different date'
                        : 'Select a date first to see real availability, or preview without a date'}
                    </p>
                    {!date && (
                      <button onClick={() => { setShowGroupWizard(false); setShowPicker(true) }}
                        className="mt-3 px-4 py-2 bg-ocean text-shell font-sans text-xs uppercase tracking-wider hover:bg-deep transition-all">
                        Pick a Date First
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="p-4">
                    {/* Group summary */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1">
                        <p className="font-display text-ocean text-lg">
                          {wizardPreview.reduce((s, t) => s + t.seats, 0)} seats · {wizardPreview.length} tables
                        </p>
                        <p className="font-sans text-xs text-deep/40 mt-0.5">
                          {[...new Set(wizardPreview.map(t => ZONE_META[t.zone].label))].join(' + ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-sans text-[10px] text-deep/35 uppercase tracking-wider">Tables</p>
                        <p className="font-sans text-sm text-ocean font-medium">{wizardPreview.map(t => t.label).join(', ')}</p>
                      </div>
                    </div>

                    {/* Table chips */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {wizardPreview.map(t => (
                        <span key={t.id} className="inline-flex items-center gap-1 px-2.5 py-1 bg-ocean/8 border border-ocean/20 font-sans text-xs text-ocean">
                          {t.label}
                          <span className="text-ocean/50">{t.seats}p</span>
                        </span>
                      ))}
                    </div>

                    {/* Zone indicator */}
                    <div className="flex flex-wrap gap-2">
                      {[...new Set(wizardPreview.map(t => t.zone))].map(z => (
                        <div key={z} className="flex items-center gap-1.5">
                          <div className="w-2 h-2 rounded-sm" style={{ background: ZONE_META[z].color + '40', border: `1.5px solid ${ZONE_META[z].color}` }} />
                          <span className="font-sans text-[10px] text-deep/50">{ZONE_META[z].label}</span>
                        </div>
                      ))}
                      {wizardGuests > 40 && (
                        <span className="font-sans text-[10px] text-coral/70 ml-2">
                          ⚠ Large events — manager will confirm the final arrangement
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Date warning */}
              {!date && wizardPreview.length > 0 && (
                <div className="flex items-start gap-2 px-3 py-2.5 bg-sand/15 border border-sand/40">
                  <span className="text-sm flex-shrink-0">📅</span>
                  <p className="font-sans text-xs text-deep/60">
                    No date selected — availability not checked yet. After confirming, pick a date to verify these tables are free.
                  </p>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={wizardConfirm}
                  disabled={wizardPreview.length === 0}
                  className="flex-1 py-3 bg-ocean text-shell font-sans text-xs tracking-widest uppercase hover:bg-deep transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  Use This Layout <ChevronRight size={14} />
                </button>
                <button
                  onClick={() => setShowGroupWizard(false)}
                  className="px-4 py-3 border border-ocean/20 text-deep/50 font-sans text-xs uppercase tracking-wider hover:text-ocean hover:border-ocean transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast notification */}
      <div
        className={`fixed bottom-28 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
          toast ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
        style={{ minWidth: '280px', maxWidth: '380px' }}
      >
        <div className="bg-deep text-shell shadow-2xl overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3">
            <CalendarDays size={16} className="text-tm-ocean flex-shrink-0" />
            <p className="font-sans text-sm leading-snug">{toast?.label}</p>
            <button
              onClick={() => setToast(null)}
              className="ml-auto text-shell/30 hover:text-shell transition-colors flex-shrink-0"
            >
              <X size={14} />
            </button>
          </div>
          {/* Progress bar */}
          <div className="h-0.5 bg-shell/10">
            {toast && (
              <div
                className="h-full bg-ocean"
                style={{
                  animation: 'toastProgress 4s linear forwards',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
