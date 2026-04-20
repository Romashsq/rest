import { useState } from 'react'
import {
  CalendarDays, Clock, Users, User, Phone, Mail,
  MessageSquare, CheckCircle, Loader2, PhoneCall,
} from 'lucide-react'

type Step = 'form' | 'loading' | 'done'

const timeSlots = [
  '09:00','09:30','10:00','10:30','11:00','11:30',
  '12:00','12:30','13:00','13:30','14:00','14:30',
  '15:00','15:30','16:00','16:30','17:00','17:30',
  '18:00','18:30','19:00','19:30','20:00','20:30',
  '21:00','21:30','22:00',
]

const GUEST_BUTTONS = [1,2,3,4,5,6,7,8,9,10,11,12,13,14]
const LARGE_PARTY_THRESHOLD = 15

type FormData = {
  firstName: string
  lastName: string
  email: string
  phone: string
  date: string
  time: string
  guests: number
  coverMessage: string
  callMeBack: boolean
}

const EMPTY_FORM: FormData = {
  firstName: '', lastName: '', email: '', phone: '',
  date: '', time: '', guests: 2, coverMessage: '', callMeBack: false,
}

// Get today's date as ISO string for min date
function today() { return new Date().toISOString().split('T')[0] }

// Get max date: 1 year from today
function maxDate() {
  const d = new Date()
  d.setFullYear(d.getFullYear() + 1)
  return d.toISOString().split('T')[0]
}

export default function Booking() {
  const [step, setStep]       = useState<Step>('form')
  const [form, setForm]       = useState<FormData>(EMPTY_FORM)
  const [largeParty, setLargeParty] = useState(false)

  function set<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function selectGuests(n: number) {
    set('guests', n)
    setLargeParty(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStep('loading')
    // TODO: replace with SimplyBook API call when credentials are set
    await new Promise(r => setTimeout(r, 1800))
    setStep('done')
  }

  const isValid = form.date && form.time && form.firstName && form.lastName && form.email && form.phone

  return (
    <section id="booking" className="relative py-28 overflow-hidden">
      <div className="absolute inset-0">
        <img src="/images/hero/sea.jpg" alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep/92 via-deep/85 to-deep/60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-16 items-start">

          {/* Left — info */}
          <div className="reveal">
            <p className="section-label text-sand/60 mb-4">Reservations</p>
            <h2 className="font-display text-4xl md:text-5xl text-shell leading-tight mb-8">
              Reserve<br />
              <em className="text-coral not-italic">Your Evening</em>
            </h2>
            <p className="font-sans text-shell/50 leading-relaxed mb-10 max-w-md">
              Choose your date and time — we'll prepare your table. Confirmation
              arrives by SMS and email immediately after booking.
            </p>
            <ul className="space-y-5">
              {[
                { icon: '📍', label: 'Address', value: '12 Seafront Boulevard' },
                { icon: '📞', label: 'Phone',   value: '+34 93 123 45 67' },
                { icon: '🤖', label: 'AI Booking Bot', value: '+34 93 000 00 00' },
                { icon: '🕐', label: 'Hours',   value: 'Mon–Thu 12:00–00:00 · Fri–Sat until 02:00 · Sun until 23:00' },
              ].map(c => (
                <li key={c.label} className="flex gap-4">
                  <span className="text-lg flex-shrink-0">{c.icon}</span>
                  <div>
                    <p className="font-sans text-xs tracking-widest uppercase text-shell/30">{c.label}</p>
                    <p className="font-sans text-shell/80 text-sm mt-0.5">{c.value}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Large party info box */}
            <div className="mt-12 p-6 border border-sand/20 bg-sand/5">
              <p className="font-display text-sand text-lg mb-1">Group Reservations</p>
              <p className="font-sans text-shell/50 text-sm">
                For groups of 15 or more guests, please contact our manager directly.
              </p>
              <div className="mt-4 space-y-2">
                <a href="tel:+34931234567" className="flex items-center gap-2 font-sans text-sm text-coral hover:text-shell transition-colors">
                  <PhoneCall size={14} /> +34 93 123 45 67 — Manager
                </a>
                <a href="mailto:groups@brezza.com" className="flex items-center gap-2 font-sans text-sm text-coral hover:text-shell transition-colors">
                  <Mail size={14} /> groups@brezza.com
                </a>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-shell/10">
              <p className="font-display italic text-shell/30 text-xl">"Every table has the best view"</p>
            </div>
          </div>

          {/* Right — form */}
          <div className="reveal">
            {step === 'done' ? (
              <div className="bg-shell p-10 text-center shadow-2xl">
                <CheckCircle size={48} className="text-ocean mx-auto mb-4" />
                <h3 className="font-display text-ocean text-2xl mb-2">Reservation Confirmed!</h3>
                <p className="font-sans text-deep/50 mb-6">Confirmation sent to {form.email}</p>
                <div className="bg-mist p-4 text-left space-y-2 mb-8">
                  {[
                    ['Name',   `${form.firstName} ${form.lastName}`],
                    ['Date',   form.date],
                    ['Time',   form.time],
                    ['Guests', String(form.guests)],
                    ['Phone',  form.phone],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between">
                      <span className="font-sans text-xs text-deep/40 uppercase tracking-wider">{k}</span>
                      <span className="font-display text-ocean text-sm">{v}</span>
                    </div>
                  ))}
                </div>
                {form.callMeBack && (
                  <div className="bg-ocean/10 border border-ocean/20 p-3 mb-6 text-sm font-sans text-ocean">
                    ✓ Our team will call you back to confirm your reservation.
                  </div>
                )}
                <button onClick={() => { setStep('form'); setForm(EMPTY_FORM); setLargeParty(false) }} className="btn-outline">
                  New Reservation
                </button>
              </div>
            ) : largeParty ? (
              /* Large party panel */
              <div className="bg-shell p-10 shadow-2xl text-center">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="font-display text-ocean text-2xl mb-3">Planning a Big Celebration?</h3>
                <p className="font-sans text-deep/60 mb-8 max-w-sm mx-auto">
                  For reservations of <strong>15 or more guests</strong>, please contact our restaurant manager directly
                  and we'll prepare something truly special.
                </p>
                <div className="space-y-3 mb-8">
                  <a href="tel:+34931234567" className="w-full flex items-center justify-center gap-3 py-3 border border-ocean/30 hover:bg-ocean hover:text-shell transition-all duration-300 font-sans text-sm text-ocean tracking-wider">
                    <PhoneCall size={16} /> Call Manager: +34 93 123 45 67
                  </a>
                  <a href="mailto:groups@brezza.com" className="w-full flex items-center justify-center gap-3 py-3 border border-ocean/30 hover:bg-ocean hover:text-shell transition-all duration-300 font-sans text-sm text-ocean tracking-wider">
                    <Mail size={16} /> groups@brezza.com
                  </a>
                </div>
                <button onClick={() => setLargeParty(false)} className="font-sans text-xs text-deep/40 hover:text-deep/70 transition-colors underline">
                  ← Back to booking form
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="bg-shell p-8 shadow-2xl space-y-5">
                <h3 className="font-display text-ocean text-2xl mb-2">Booking Details</h3>
                <p className="font-sans text-deep/40 text-xs mb-4">All fields marked * are required</p>

                {/* First + Last name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                      <User size={10} className="inline mr-1" />First Name *
                    </label>
                    <input
                      type="text" value={form.firstName}
                      onChange={e => set('firstName', e.target.value)}
                      placeholder="John" required
                      className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text" value={form.lastName}
                      onChange={e => set('lastName', e.target.value)}
                      placeholder="Smith" required
                      className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean transition-colors"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                    <Mail size={10} className="inline mr-1" />Email *
                  </label>
                  <input
                    type="email" value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="john@example.com" required
                    className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean transition-colors"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                    <Phone size={10} className="inline mr-1" />Phone *
                  </label>
                  <input
                    type="tel" value={form.phone}
                    onChange={e => set('phone', e.target.value)}
                    placeholder="+34 6__ ___ ___" required
                    className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean transition-colors"
                  />
                </div>

                {/* Date + Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                      <CalendarDays size={10} className="inline mr-1" />Date *
                    </label>
                    <input
                      type="date" value={form.date}
                      min={today()} max={maxDate()}
                      onChange={e => set('date', e.target.value)} required
                      className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep focus:outline-none focus:border-ocean transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                      <Clock size={10} className="inline mr-1" />Time *
                    </label>
                    <select
                      value={form.time} onChange={e => set('time', e.target.value)} required
                      className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep focus:outline-none focus:border-ocean transition-colors bg-white"
                    >
                      <option value="">Select</option>
                      {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                {/* Guests */}
                <div>
                  <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                    <Users size={10} className="inline mr-1" />Number of Guests
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {GUEST_BUTTONS.map(n => (
                      <button
                        key={n} type="button" onClick={() => selectGuests(n)}
                        className={`w-10 h-10 font-sans text-sm transition-all duration-200 ${
                          form.guests === n && !largeParty
                            ? 'bg-ocean text-shell'
                            : 'bg-mist text-deep/60 hover:bg-ocean/10 hover:text-ocean border border-ocean/10'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setLargeParty(true)}
                      className="px-3 h-10 font-sans text-xs tracking-wider bg-sand/30 text-deep/70 hover:bg-coral hover:text-shell border border-sand/50 transition-all duration-200"
                    >
                      15+
                    </button>
                  </div>
                </div>

                {/* Cover message */}
                <div>
                  <label className="block font-sans text-xs tracking-widest uppercase text-deep/40 mb-2">
                    <MessageSquare size={10} className="inline mr-1" />Message for the Restaurant
                  </label>
                  <textarea
                    value={form.coverMessage}
                    onChange={e => set('coverMessage', e.target.value)}
                    placeholder="Special occasion, dietary requirements, seating preferences..."
                    rows={3}
                    className="w-full border border-ocean/20 px-3 py-3 font-sans text-sm text-deep placeholder:text-deep/25 focus:outline-none focus:border-ocean transition-colors resize-none"
                  />
                </div>

                {/* Call me back checkbox */}
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={form.callMeBack}
                    onChange={e => set('callMeBack', e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-ocean cursor-pointer"
                  />
                  <span className="font-sans text-sm text-deep/60 group-hover:text-deep/80 transition-colors leading-snug">
                    Ask restaurant to call me back to confirm the reservation
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={!isValid || step === 'loading'}
                  className="w-full py-4 bg-ocean text-shell font-sans text-sm tracking-widest uppercase hover:bg-deep transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {step === 'loading'
                    ? <><Loader2 size={16} className="animate-spin" /> Processing...</>
                    : 'Confirm Reservation'
                  }
                </button>

                <p className="font-sans text-xs text-deep/30 text-center">
                  Confirmation by SMS & email. Cancellations accepted up to 2 hours before your visit.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
