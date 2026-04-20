import { useScrollReveal } from '../hooks/useScrollReveal'
import Booking from '../components/Booking'
import { IMG } from '../config/images'

export default function BookingPage() {
  useScrollReveal()
  return (
    <main className="pt-24">
      <div
        className="relative h-48 md:h-64 flex items-center justify-center overflow-hidden"
        style={{ backgroundImage: `url(${IMG.hero})`, backgroundSize: 'cover', backgroundPosition: 'center 50%' }}
      >
        <div className="absolute inset-0 bg-deep/65" />
        <div className="relative z-10 text-center">
          <p className="section-label text-sand/70 mb-2">Reservations</p>
          <h1 className="font-display text-4xl md:text-5xl text-shell">Reserve a Table</h1>
          <p className="font-sans text-shell/50 text-sm mt-3">
            Book online · Confirmation by email · Free cancellation up to 2 hrs before
          </p>
        </div>
      </div>
      <Booking />
    </main>
  )
}
