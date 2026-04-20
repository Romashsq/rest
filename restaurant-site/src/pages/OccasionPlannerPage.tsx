import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { IMG } from '../config/images'
import { ArrowRight, Users, MapPin, Clock, Utensils, ChevronLeft } from 'lucide-react'

type Occasion = 'birthday' | 'anniversary' | 'business' | 'date' | 'family' | 'friends'

interface OccasionMeta {
  emoji: string
  label: string
  vibe: string
}

const OCCASIONS: Record<Occasion, OccasionMeta> = {
  birthday:    { emoji: '🎂', label: 'Birthday',       vibe: "Let's make it unforgettable" },
  anniversary: { emoji: '💍', label: 'Anniversary',    vibe: 'A night to remember forever' },
  business:    { emoji: '💼', label: 'Business Dinner',vibe: 'Impress your clients' },
  date:        { emoji: '🌹', label: 'Date Night',     vibe: 'Romance in the air' },
  family:      { emoji: '\uD83D\uDC68\u200D\uD83D\uDC69\u200D\uD83D\uDC67', label: 'Family Gathering', vibe: 'Everyone feels at home' },
  friends:     { emoji: '🥂', label: 'Friends Night',  vibe: 'Good vibes guaranteed' },
}

interface Recommendation {
  zone: string
  zoneDesc: string
  tables: string
  time: string
  menuHighlights: string[]
  tip: string
  color: string
}

function getRecommendation(occasion: Occasion, guests: number): Recommendation {
  if (occasion === 'date' || occasion === 'anniversary') {
    return {
      zone: 'La Terrazza',
      zoneDesc: 'Open terrace with sea view — the most romantic spot in the house',
      tables: guests <= 2 ? 'An intimate table for 2 by the railing' : 'A cosy corner table for 4',
      time: '19:30 – 20:00',
      menuHighlights: ['Fine de Claire oysters', 'Lobster linguine', 'Sea tiramisu', 'Whispering Angel rosé'],
      tip: 'Ask us about our surprise birthday/anniversary decoration — complimentary for booked guests.',
      color: 'from-coral/20 to-sand/10',
    }
  }
  if (occasion === 'birthday') {
    return {
      zone: guests > 8 ? 'Il Sala — Banquet Setup' : 'VIP Cave',
      zoneDesc: guests > 8
        ? 'Il Sala can be arranged in a long banquet line — perfect for big celebrations'
        : 'VIP Cave is a semi-private stone-walled space — your own little world',
      tables: guests > 8 ? `Banquet for ${guests} — tables arranged in a line` : 'VIP table V1 or V2',
      time: '19:00 – 19:30',
      menuHighlights: ['Brezza Sunset cocktail (birthday round)', 'Grilled octopus sharing platter', 'Lobster grill', 'Lemon-basil birthday tart'],
      tip: 'We can arrange a personalised birthday cake with 24h notice. Just add a note when booking.',
      color: 'from-sand/30 to-coral/10',
    }
  }
  if (occasion === 'business') {
    return {
      zone: 'Il Sala',
      zoneDesc: 'Panoramic windows, excellent acoustics, professional atmosphere — perfect for business',
      tables: guests <= 4 ? 'A quiet S1 corner table' : 'Central round table in Il Sala',
      time: '13:00 or 19:00',
      menuHighlights: ['Tuna tartare starter', 'Sea bass on grill', 'Frutti di Mare risotto', 'Albariño white wine'],
      tip: 'We can prepare a printed menu and reserve the table for up to 3 hours for business lunches.',
      color: 'from-ocean/10 to-mist/50',
    }
  }
  if (occasion === 'family') {
    return {
      zone: 'Il Sala',
      zoneDesc: 'Spacious, comfortable, great for all ages — we love welcoming families',
      tables: guests <= 6 ? 'S7 or S10 — larger tables with extra room' : `Banquet setup for ${guests}`,
      time: '12:00 – 14:00 or 17:00 – 18:00',
      menuHighlights: ['Kids menu available', 'Nero di Seppia pasta', 'Catalan lamb', 'Sea tiramisu'],
      tip: 'Early evening slots are quieter — great for families with children.',
      color: 'from-green-50 to-sand/20',
    }
  }
  // friends
  return {
    zone: 'Sunset Bar',
    zoneDesc: 'High bar tables at the open bar — lively, fun, cocktail energy',
    tables: guests <= 4 ? 'B1–B2 bar tables' : 'Combine bar tables + Il Sala section',
    time: '20:00 – 21:00',
    menuHighlights: ['Mediterranean Mule cocktail', 'Brezza Sunset (house special)', 'Grilled octopus to share', 'Signature spirits selection'],
    tip: 'Friday and Saturday nights we often have live music — book early to get bar seats.',
    color: 'from-coral/15 to-orange-50',
  }
}

export default function OccasionPlannerPage() {
  useScrollReveal()
  const navigate = useNavigate()

  const [step,     setStep]     = useState<1 | 2 | 3>(1)
  const [occasion, setOccasion] = useState<Occasion | null>(null)
  const [guests,   setGuests]   = useState(2)

  const rec = occasion ? getRecommendation(occasion, guests) : null

  function handleOccasion(o: Occasion) {
    setOccasion(o)
    setStep(2)
  }

  function handleGuests() {
    setStep(3)
  }

  function goBook() {
    navigate('/tables')
  }

  return (
    <main className="pt-24 min-h-screen bg-shell">
      {/* Hero strip */}
      <div
        className="relative h-48 md:h-56 flex items-center justify-center overflow-hidden"
        style={{ backgroundImage: `url(${IMG.hero})`, backgroundSize: 'cover', backgroundPosition: 'center 40%' }}
      >
        <div className="absolute inset-0 bg-deep/60" />
        <div className="relative z-10 text-center">
          <p className="section-label text-sand/70 mb-2">Smart Planning</p>
          <h1 className="font-display text-4xl md:text-5xl text-shell">Occasion Planner</h1>
          <p className="font-sans text-shell/50 text-sm mt-2">Tell us what you're celebrating — we'll suggest the perfect setup</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-16">

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-3 mb-12">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-sans text-sm font-medium transition-all ${
                step >= s ? 'bg-ocean text-shell' : 'bg-mist text-deep/30 border border-ocean/20'
              }`}>{s}</div>
              {s < 3 && <div className={`w-16 h-px transition-all ${step > s ? 'bg-ocean' : 'bg-ocean/20'}`} />}
            </div>
          ))}
        </div>

        {/* ── Step 1: Occasion ── */}
        {step === 1 && (
          <div className="reveal">
            <h2 className="font-display text-2xl text-ocean text-center mb-2">What's the occasion?</h2>
            <p className="font-sans text-deep/40 text-sm text-center mb-8">We'll tailor our recommendation to your event</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {(Object.entries(OCCASIONS) as [Occasion, OccasionMeta][]).map(([key, meta]) => (
                <button
                  key={key}
                  onClick={() => handleOccasion(key)}
                  className="group p-6 border border-ocean/15 bg-white hover:border-ocean hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center"
                >
                  <div className="text-4xl mb-3">{meta.emoji}</div>
                  <p className="font-display text-ocean text-base group-hover:text-deep transition-colors">{meta.label}</p>
                  <p className="font-sans text-[11px] text-deep/40 mt-1">{meta.vibe}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Step 2: Guest count ── */}
        {step === 2 && occasion && (
          <div className="text-center reveal">
            <button onClick={() => setStep(1)} className="flex items-center gap-1 text-ocean/60 hover:text-ocean font-sans text-xs mb-8 mx-auto transition-colors">
              <ChevronLeft size={14} /> Back
            </button>
            <div className="text-5xl mb-4">{OCCASIONS[occasion].emoji}</div>
            <h2 className="font-display text-2xl text-ocean mb-2">{OCCASIONS[occasion].label}</h2>
            <p className="font-sans text-deep/40 text-sm mb-10">How many guests are you expecting?</p>

            <div className="flex items-center justify-center gap-6 mb-8">
              <button
                onClick={() => setGuests(g => Math.max(1, g - 1))}
                className="w-12 h-12 border border-ocean/30 text-ocean text-xl hover:bg-ocean hover:text-shell transition-all"
              >−</button>
              <div className="w-24 text-center">
                <span className="font-display text-5xl text-ocean">{guests}</span>
                <p className="font-sans text-[10px] text-deep/40 uppercase tracking-wider mt-1">guests</p>
              </div>
              <button
                onClick={() => setGuests(g => Math.min(85, g + 1))}
                className="w-12 h-12 border border-ocean/30 text-ocean text-xl hover:bg-ocean hover:text-shell transition-all"
              >+</button>
            </div>

            <div className="flex flex-wrap gap-2 justify-center mb-10">
              {[2, 4, 6, 8, 10, 15, 20, 30].map(n => (
                <button key={n} onClick={() => setGuests(n)}
                  className={`px-4 py-2 font-sans text-sm transition-all ${guests === n ? 'bg-ocean text-shell' : 'border border-ocean/20 text-deep/60 hover:border-ocean hover:text-ocean'}`}>
                  {n}
                </button>
              ))}
            </div>

            <button onClick={handleGuests} className="btn-primary">
              See My Recommendation <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* ── Step 3: Recommendation ── */}
        {step === 3 && rec && occasion && (
          <div className="reveal">
            <button onClick={() => setStep(2)} className="flex items-center gap-1 text-ocean/60 hover:text-ocean font-sans text-xs mb-8 transition-colors">
              <ChevronLeft size={14} /> Back
            </button>

            <div className={`bg-gradient-to-br ${rec.color} border border-ocean/15 p-8 mb-6`}>
              <div className="flex items-start gap-4 mb-6">
                <span className="text-4xl">{OCCASIONS[occasion].emoji}</span>
                <div>
                  <p className="font-sans text-[10px] tracking-widest uppercase text-deep/40 mb-1">Perfect setup for</p>
                  <h2 className="font-display text-2xl text-ocean">{OCCASIONS[occasion].label} · {guests} guests</h2>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <MapPin size={16} className="text-ocean mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-deep/40 mb-0.5">Recommended Zone</p>
                      <p className="font-display text-ocean text-lg">{rec.zone}</p>
                      <p className="font-sans text-xs text-deep/50 mt-1">{rec.zoneDesc}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Users size={16} className="text-ocean mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-deep/40 mb-0.5">Table Setup</p>
                      <p className="font-sans text-sm text-deep/70">{rec.tables}</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Clock size={16} className="text-ocean mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-sans text-[10px] uppercase tracking-widest text-deep/40 mb-0.5">Best Arrival Time</p>
                      <p className="font-sans text-sm text-deep/70">{rec.time}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex gap-3 mb-3">
                    <Utensils size={16} className="text-ocean mt-0.5 flex-shrink-0" />
                    <p className="font-sans text-[10px] uppercase tracking-widest text-deep/40">Menu Highlights</p>
                  </div>
                  <ul className="space-y-1.5 ml-6">
                    {rec.menuHighlights.map(item => (
                      <li key={item} className="flex items-center gap-2 font-sans text-sm text-deep/70">
                        <span className="w-1 h-1 rounded-full bg-coral flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-ocean/10">
                <p className="font-sans text-xs text-ocean/70 flex gap-2">
                  <span className="text-base">💡</span>
                  {rec.tip}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={goBook} className="btn-primary flex-1 justify-center">
                Book This Setup <ArrowRight size={16} />
              </button>
              <button onClick={() => { setStep(1); setOccasion(null) }}
                className="btn-outline flex-1 justify-center">
                Plan Another Event
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
