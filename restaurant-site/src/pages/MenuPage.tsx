import { useScrollReveal } from '../hooks/useScrollReveal'
import Menu from '../components/Menu'
import { IMG } from '../config/images'

export default function MenuPage() {
  useScrollReveal()
  return (
    <main className="pt-24">
      {/* Page header */}
      <div
        className="relative h-48 md:h-64 flex items-center justify-center overflow-hidden"
        style={{ backgroundImage: `url(${IMG.hero})`, backgroundSize: 'cover', backgroundPosition: 'center 60%' }}
      >
        <div className="absolute inset-0 bg-deep/65" />
        <div className="relative z-10 text-center">
          <p className="section-label text-sand/70 mb-2">Kitchen</p>
          <h1 className="font-display text-4xl md:text-5xl text-shell">Our Menu</h1>
        </div>
      </div>
      <Menu />
    </main>
  )
}
