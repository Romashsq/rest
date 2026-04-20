import { useScrollReveal } from '../hooks/useScrollReveal'
import TableMap from '../components/TableMap'
import { IMG } from '../config/images'
import type { ChatMapState } from '../App'

export default function TablesPage({ mapState }: { mapState: ChatMapState }) {
  useScrollReveal()
  return (
    <main className="pt-24">
      <div
        className="relative h-48 md:h-64 flex items-center justify-center overflow-hidden"
        style={{ backgroundImage: `url(${IMG.hero})`, backgroundSize: 'cover', backgroundPosition: 'center 50%' }}
      >
        <div className="absolute inset-0 bg-deep/65" />
        <div className="relative z-10 text-center">
          <p className="section-label text-sand/70 mb-2">Floor Plan</p>
          <h1 className="font-display text-4xl md:text-5xl text-shell">Choose Your Table</h1>
          <p className="font-sans text-shell/50 text-sm mt-3 max-w-md mx-auto px-6">
            Click any available table to select it, then proceed to booking
          </p>
        </div>
      </div>
      <TableMap mapState={mapState} />
    </main>
  )
}
