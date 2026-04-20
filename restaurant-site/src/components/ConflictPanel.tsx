import { useState } from 'react'
import { Mail, CheckCircle, Loader2, Bell } from 'lucide-react'

const BACKEND = import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:3000'

interface Props {
  tableLabel:         string
  date:               string
  formatDate:         (d: string) => string
  onChooseAnother:    () => void
  onTryDifferentDate: () => void
}

export default function ConflictPanel({ tableLabel, date, formatDate, onChooseAnother, onTryDifferentDate }: Props) {
  const [name,      setName]      = useState('')
  const [email,     setEmail]     = useState('')
  const [phone,     setPhone]     = useState('')
  const [wlStatus,  setWlStatus]  = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [wlMsg,     setWlMsg]     = useState('')

  async function joinWaitlist() {
    if (!email.trim()) return
    setWlStatus('loading')
    try {
      const res = await fetch(`${BACKEND}/api/waitlist`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: email.trim(), name: name.trim(), phone: phone.trim(), date, tableLabel }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed')
      setWlStatus('done')
      setWlMsg(data.message ?? "You're on the list!")
    } catch (e) {
      setWlStatus('error')
      setWlMsg(e instanceof Error ? e.message : 'Something went wrong')
    }
  }

  return (
    <div className="bg-shell border border-coral/25 p-6 shadow-lg">
      {/* Header */}
      <div className="flex items-start gap-3 mb-5 pb-5 border-b border-ocean/10">
        <div className="w-10 h-10 bg-coral/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="text-coral text-lg">✕</span>
        </div>
        <div>
          <h3 className="font-display text-ocean text-lg leading-tight">
            Table {tableLabel} is taken on this date
          </h3>
          <p className="font-sans text-deep/50 text-xs mt-1">
            {formatDate(date)}
          </p>
        </div>
      </div>

      {/* Waitlist block */}
      {wlStatus !== 'done' ? (
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-3">
            <Bell size={13} className="text-ocean" />
            <p className="font-sans text-xs uppercase tracking-widest text-deep/60">
              Join the waitlist — we'll email you instantly if this table opens up
            </p>
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Your name"
              className="w-full border border-ocean/20 px-3 py-2.5 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean bg-white"
            />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Email address *"
              className="w-full border border-ocean/20 px-3 py-2.5 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean bg-white"
            />
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="Phone (optional)"
              className="w-full border border-ocean/20 px-3 py-2.5 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean bg-white"
            />
            <button
              onClick={joinWaitlist}
              disabled={!email.trim() || wlStatus === 'loading'}
              className="w-full py-3 bg-ocean text-shell font-sans text-xs tracking-widest uppercase hover:bg-deep transition-all disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {wlStatus === 'loading'
                ? <><Loader2 size={12} className="animate-spin" /> Adding…</>
                : <><Mail size={12} /> Notify Me When It Opens</>}
            </button>
            {wlStatus === 'error' && (
              <p className="font-sans text-[11px] text-red-400">{wlMsg}</p>
            )}
          </div>
          <p className="font-sans text-[10px] text-deep/30 mt-2">
            You'll receive one email. No spam, ever.
          </p>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 p-4 mb-5 flex items-start gap-3">
          <CheckCircle size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-sans text-sm text-green-700 font-medium">You're on the waitlist!</p>
            <p className="font-sans text-xs text-green-600 mt-0.5">
              We'll email <strong>{email}</strong> the moment a spot opens on {date}.
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="space-y-2">
        <button
          onClick={onChooseAnother}
          className="w-full py-2.5 bg-ocean text-shell font-sans text-xs tracking-widest uppercase hover:bg-deep transition-all"
        >
          Choose Another Table
        </button>
        <button
          onClick={onTryDifferentDate}
          className="w-full py-2.5 border border-ocean/25 text-ocean font-sans text-xs tracking-widest uppercase hover:bg-ocean/5 transition-all"
        >
          Try a Different Date
        </button>
      </div>
    </div>
  )
}
