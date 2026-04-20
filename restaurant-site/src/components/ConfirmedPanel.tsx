import { useEffect, useState } from 'react'
import { CheckCircle, Calendar, Clock } from 'lucide-react'

interface Props {
  tableLabel: string
  zone:       string
  date:       string
  time:       string
  firstName:  string
  lastName:   string
  guests:     number
  email:      string
  bookingRef: string
  callMeBack: boolean
  formatDate: (d: string) => string
  onReset:    () => void
}

interface Countdown {
  days: number; hours: number; minutes: number; seconds: number
}

function computeCountdown(date: string, time: string): Countdown | null {
  if (!date || !time) return null
  const target = new Date(`${date}T${time}:00`)
  const diff = target.getTime() - Date.now()
  if (diff <= 0) return null
  const days    = Math.floor(diff / 86400000)
  const hours   = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  const seconds = Math.floor((diff % 60000) / 1000)
  return { days, hours, minutes, seconds }
}

function buildICS(date: string, time: string, name: string, table: string, zone: string, guests: number): string {
  const start  = `${date.replace(/-/g, '')}T${time.replace(':', '')}00`
  const end    = (() => {
    const [h, m] = time.split(':').map(Number)
    const endH = String(h + 2).padStart(2, '0')
    return `${date.replace(/-/g, '')}T${endH}${String(m).padStart(2,'0')}00`
  })()
  const uid    = `brezza-${Date.now()}@brezza.dk`
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Brezza Restaurant//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Dinner at Brezza — Table ${table}`,
    `DESCRIPTION:Table ${table} in ${zone} for ${guests} guests. Reservation for ${name}.`,
    'LOCATION:Brezza Restaurant\\, Naberezhnaya St. 12\\, Denmark',
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

function downloadICS(content: string) {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href = url
  a.download = 'brezza-reservation.ics'
  a.click()
  URL.revokeObjectURL(url)
}

export default function ConfirmedPanel({
  tableLabel, zone, date, time, firstName, lastName,
  guests, email, bookingRef, callMeBack, formatDate, onReset,
}: Props) {
  const [countdown, setCountdown] = useState<Countdown | null>(() => computeCountdown(date, time))

  useEffect(() => {
    const t = setInterval(() => setCountdown(computeCountdown(date, time)), 1000)
    return () => clearInterval(t)
  }, [date, time])

  const fullName = `${firstName} ${lastName}`.trim()

  return (
    <div className="bg-shell border border-ocean/10 p-6 shadow-xl">
      <div className="text-center mb-5">
        <CheckCircle size={40} className="text-ocean mx-auto mb-3" />
        <h3 className="font-display text-ocean text-xl mb-1">Reservation Confirmed!</h3>
        {bookingRef && <p className="font-sans text-xs text-deep/30 mb-1">Ref: {bookingRef}</p>}
        <p className="font-sans text-deep/40 text-xs">Confirmation sent to {email}</p>
      </div>

      {/* Booking summary */}
      <div className="bg-mist p-3 space-y-1.5 mb-4">
        {([
          ['Table',  `${tableLabel} — ${zone}`],
          ['Date',   formatDate(date)],
          ['Time',   time],
          ['Name',   fullName],
          ['Guests', String(guests)],
        ] as [string, string][]).map(([k, v]) => (
          <div key={k} className="flex justify-between text-xs">
            <span className="font-sans text-deep/40 uppercase tracking-wider">{k}</span>
            <span className="font-display text-ocean">{v}</span>
          </div>
        ))}
        {callMeBack && <p className="font-sans text-xs text-ocean/60 mt-1">✓ We'll call you back to confirm</p>}
      </div>

      {/* Countdown */}
      {countdown && (
        <div className="bg-ocean/5 border border-ocean/15 p-4 mb-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-deep/40 text-center mb-3 flex items-center justify-center gap-1.5">
            <Clock size={10} /> Time Until Your Table
          </p>
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { val: countdown.days,    label: 'Days'    },
              { val: countdown.hours,   label: 'Hours'   },
              { val: countdown.minutes, label: 'Min'     },
              { val: countdown.seconds, label: 'Sec'     },
            ].map(({ val, label }) => (
              <div key={label} className="bg-ocean text-shell py-2">
                <p className="font-display text-xl leading-none">{String(val).padStart(2, '0')}</p>
                <p className="font-sans text-[9px] text-shell/50 mt-0.5 uppercase tracking-wider">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add to Calendar */}
      <button
        onClick={() => downloadICS(buildICS(date, time, fullName, tableLabel, zone, guests))}
        className="w-full mb-2 py-2.5 border border-ocean/30 text-ocean font-sans text-xs tracking-widest uppercase hover:bg-ocean hover:text-shell transition-all flex items-center justify-center gap-2"
      >
        <Calendar size={13} /> Add to Calendar (.ics)
      </button>

      <button
        onClick={onReset}
        className="w-full font-sans text-xs text-deep/30 hover:text-ocean transition-colors underline py-1"
      >
        Make another reservation
      </button>
    </div>
  )
}
