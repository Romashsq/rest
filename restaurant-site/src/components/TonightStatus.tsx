import { useEffect, useState } from 'react'
import { getServiceAvailability } from '../services/simplybook'

type Status = 'loading' | 'quiet' | 'moderate' | 'busy' | 'full'

function todayStr() { return new Date().toISOString().split('T')[0] }

function getServiceLabel(): string {
  const h = new Date().getHours()
  if (h < 12) return 'Opens at 12:00'
  if (h < 15) return 'Lunch Service'
  if (h < 18) return 'Afternoon'
  if (h < 23) return 'Dinner Service'
  return 'Late Bar'
}

export default function TonightStatus() {
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    getServiceAvailability(todayStr())
      .then(avail => {
        const free = Object.values(avail).filter(v => v).length
        if (free === 0) setStatus('full')
        else if (free === 1) setStatus('busy')
        else if (free === 2) setStatus('moderate')
        else setStatus('quiet')
      })
      .catch(() => setStatus('quiet'))
  }, [])

  const configs: Record<Status, { dot: string; text: string }> = {
    loading:  { dot: 'bg-shell/40 animate-pulse',  text: 'Checking tonight…' },
    quiet:    { dot: 'bg-green-400',               text: 'Tables available tonight' },
    moderate: { dot: 'bg-sand animate-pulse',       text: 'Getting busy — book now' },
    busy:     { dot: 'bg-coral animate-pulse',      text: 'Almost full tonight' },
    full:     { dot: 'bg-red-400',                 text: 'Fully booked tonight' },
  }

  const cfg = configs[status]
  const serviceLabel = getServiceLabel()

  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <div className="flex items-center gap-2.5 px-4 py-2 border border-shell/25 backdrop-blur-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        <span className="font-sans text-[10px] tracking-widest text-shell/60 uppercase">{serviceLabel}</span>
      </div>
      {status !== 'loading' && (
        <div className="flex items-center gap-2.5 px-4 py-2 border border-shell/25 backdrop-blur-sm">
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          <span className="font-sans text-[10px] tracking-widest text-shell/60 uppercase">{cfg.text}</span>
        </div>
      )}
    </div>
  )
}
