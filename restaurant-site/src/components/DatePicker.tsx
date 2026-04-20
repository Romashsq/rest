import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import { getServiceAvailability, SERVICE_IDS } from '../services/simplybook'

interface Props {
  value: string          // 'YYYY-MM-DD'
  onChange: (v: string) => void
  onClose: () => void
}

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']

type Heat = 'full' | 'busy' | 'moderate' | 'quiet' | 'unknown'

// Colors: quiet=blue, moderate=yellow, busy=orange, full=red
const HEAT_COLOR: Record<Heat, string> = {
  quiet:    '#60a5fa',
  moderate: '#facc15',
  busy:     '#fb923c',
  full:     '#ef4444',
  unknown:  'transparent',
}
const HEAT_LABEL: Record<Exclude<Heat, 'unknown'>, string> = {
  quiet:    'Free',
  moderate: 'Moderate',
  busy:     'Busy',
  full:     'Full',
}

function dateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function computeHeat(avail: Record<number, boolean>, dow: number): Heat {
  const s2  = avail[SERVICE_IDS.table2]
  const s4  = avail[SERVICE_IDS.table4]
  const s15 = avail[SERVICE_IDS.table15]

  // All gone → full
  if (s2 === false && s4 === false && s15 === false) return 'full'
  // Small & medium gone
  if (s2 === false && s4 === false) return 'busy'
  // Small gone
  if (s2 === false) return 'moderate'
  // Loaded but all free — use day-of-week hint
  if (s2 === true || s4 === true || s15 === true) {
    if (dow === 5 || dow === 6 || dow === 0) return 'moderate'
    return 'quiet'
  }
  // Not loaded yet
  if (dow === 5 || dow === 6 || dow === 0) return 'moderate'
  return 'quiet'
}

export default function DatePicker({ value, onChange, onClose }: Props) {
  const todayDate = new Date()
  todayDate.setHours(0, 0, 0, 0)

  const initBase = (() => {
    const t = new Date(todayDate)
    if (t.getDate() >= 25) t.setMonth(t.getMonth() + 1)
    return t
  })()
  const [month, setMonth] = useState(initBase.getMonth())
  const [year,  setYear]  = useState(initBase.getFullYear())
  const [hovered, setHovered] = useState<string | null>(null)

  // availMap: dateStr → Record<serviceId, boolean>
  const [availMap, setAvailMap] = useState<Record<string, Record<number, boolean>>>({})
  const [loadingMonth, setLoadingMonth] = useState(false)

  const selected = value ? new Date(value + 'T00:00:00') : null

  // Load availability for visible month
  useEffect(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const today = new Date(todayDate)
    const missing: string[] = []

    for (let d = 1; d <= daysInMonth; d++) {
      const ds = dateStr(year, month, d)
      const dt = new Date(year, month, d)
      dt.setHours(0, 0, 0, 0)
      if (dt >= today && !availMap[ds]) missing.push(ds)
    }

    if (missing.length === 0) return

    setLoadingMonth(true)
    // Fetch a few key dates to paint the month (sample every 2-3 days for speed)
    const toFetch = missing.filter((_, i) => i % 2 === 0).slice(0, 15)

    Promise.allSettled(
      toFetch.map(ds =>
        getServiceAvailability(ds).then(a => ({ ds, a })).catch(() => null)
      )
    ).then(results => {
      const updates: Record<string, Record<number, boolean>> = {}
      results.forEach(r => {
        if (r.status === 'fulfilled' && r.value) {
          updates[r.value.ds] = r.value.a
        }
      })
      setAvailMap(prev => ({ ...prev, ...updates }))
      setLoadingMonth(false)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month, year])

  function getHeat(ds: string): Heat {
    const dt = new Date(ds + 'T00:00:00')
    const dow = dt.getDay()
    const avail = availMap[ds]
    if (!avail) {
      // Fallback to day-of-week heuristic while not loaded
      if (dow === 5 || dow === 6 || dow === 0) return 'moderate'
      return 'quiet'
    }
    return computeHeat(avail, dow)
  }

  const firstDow = (() => {
    const d = new Date(year, month, 1).getDay()
    return d === 0 ? 6 : d - 1
  })()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const canPrev = year > todayDate.getFullYear() ||
    (year === todayDate.getFullYear() && month > todayDate.getMonth())
  const canNext = new Date(year, month + 1, 1) <=
    new Date(todayDate.getFullYear() + 1, todayDate.getMonth(), todayDate.getDate())

  function selectDay(day: number) {
    const d = new Date(year, month, day)
    d.setHours(0, 0, 0, 0)
    if (d < todayDate) return
    const ds = dateStr(year, month, day)
    if (getHeat(ds) === 'full') return
    onChange(ds)
    onClose()
  }

  function isToday(day: number) {
    return day === todayDate.getDate() &&
      month === todayDate.getMonth() &&
      year  === todayDate.getFullYear()
  }
  function isPast(day: number) {
    const d = new Date(year, month, day)
    d.setHours(0, 0, 0, 0)
    return d < todayDate
  }
  function isSel(day: number) {
    return !!selected &&
      day   === selected.getDate() &&
      month === selected.getMonth() &&
      year  === selected.getFullYear()
  }

  const cells: (number | null)[] = []
  for (let i = 0; i < firstDow; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)
  while (cells.length % 7 !== 0) cells.push(null)

  const hoveredHeat = hovered ? getHeat(hovered) : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-deep/40 backdrop-blur-sm" />

      <div
        className="relative bg-shell shadow-2xl border border-ocean/15 w-80 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Top bar — inline style ensures ocean blue regardless of CSS cascade */}
        <div className="text-shell px-5 py-4" style={{ background: '#1B4D6E' }}>
          <p className="font-sans text-[10px] tracking-[0.25em] uppercase text-shell/50 mb-0.5">
            Select Date
          </p>
          <div className="flex items-center justify-between">
            <p className="font-display text-2xl">
              {selected
                ? selected.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
                : 'Choose a day'}
            </p>
            {loadingMonth && <Loader2 size={14} className="animate-spin text-shell/40" />}
          </div>
          {/* Heatmap legend */}
          <div className="flex items-center gap-3 mt-2">
            {(['quiet','moderate','busy','full'] as Exclude<Heat,'unknown'>[]).map(h => (
              <div key={h} className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: HEAT_COLOR[h] }} />
                <span className="font-sans text-[9px] text-shell/50 capitalize">{HEAT_LABEL[h]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={prevMonth} disabled={!canPrev}
              className="w-8 h-8 flex items-center justify-center disabled:opacity-20 disabled:cursor-not-allowed transition-all rounded hover:bg-gray-100"
              style={{ color: '#1B4D6E' }}>
              <ChevronLeft size={18} />
            </button>
            <span className="font-display text-base" style={{ color: '#1B4D6E' }}>{MONTHS[month]} {year}</span>
            <button onClick={nextMonth} disabled={!canNext}
              className="w-8 h-8 flex items-center justify-center disabled:opacity-20 disabled:cursor-not-allowed transition-all rounded hover:bg-gray-100"
              style={{ color: '#1B4D6E' }}>
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAYS.map(d => (
              <div key={d} className="text-center font-sans text-[10px] uppercase tracking-wide text-deep/30 py-1">{d}</div>
            ))}
          </div>

          {/* Days with heatmap */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, i) => {
              if (!day) return <div key={`e-${i}`} />
              const past    = isPast(day)
              const today   = isToday(day)
              const sel     = isSel(day)
              const ds      = dateStr(year, month, day)
              const heat    = past ? null : getHeat(ds)
              const isFull  = heat === 'full'

              return (
                <button
                  key={day}
                  onClick={() => !isFull && selectDay(day)}
                  onMouseEnter={() => !past && setHovered(ds)}
                  onMouseLeave={() => setHovered(null)}
                  disabled={past || isFull}
                  title={heat && heat !== 'unknown' ? HEAT_LABEL[heat as Exclude<Heat,'unknown'>] : undefined}
                  className={[
                    'relative aspect-square flex flex-col items-center justify-center font-sans text-xs transition-all',
                    past || isFull ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer',
                    sel  ? 'bg-ocean text-shell shadow-md' : '',
                    today && !sel ? 'border-2 border-ocean text-ocean font-semibold' : '',
                    !past && !sel && !today && !isFull ? 'hover:bg-ocean/10 hover:text-ocean' : '',
                    !past && !sel && !today ? 'text-deep/70' : '',
                  ].join(' ')}
                >
                  <span className="leading-none">{day}</span>
                  {/* Heat dot */}
                  {heat && heat !== 'unknown' && !sel && (
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                      style={{ background: HEAT_COLOR[heat] }} />
                  )}
                </button>
              )
            })}
          </div>

          {/* Hover hint */}
          <div className="h-5 mt-2 text-center">
            {hovered && hoveredHeat && hoveredHeat !== 'unknown' && (
              <p className="font-sans text-[10px] transition-all" style={{ color: HEAT_COLOR[hoveredHeat] }}>
                {hoveredHeat === 'full'     ? 'Fully booked — join the waitlist' :
                 hoveredHeat === 'busy'     ? 'Very popular — large tables still available' :
                 hoveredHeat === 'moderate' ? 'Getting busy — good availability' :
                                             'Quiet evening — great choice'}
              </p>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 pb-4 flex justify-between items-center">
          <button
            onClick={() => {
              const t = new Date()
              onChange(dateStr(t.getFullYear(), t.getMonth(), t.getDate()))
              onClose()
            }}
            className="font-sans text-xs text-ocean hover:text-deep transition-colors tracking-wider uppercase"
          >
            Today
          </button>
          <button onClick={onClose} className="font-sans text-xs text-deep/30 hover:text-deep/60 transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
