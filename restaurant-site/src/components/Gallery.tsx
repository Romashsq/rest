import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

// 20 photos — 5 per category = consistent grid regardless of filter
const ALL_PHOTOS = [
  // Interior / ambiance (5)
  { src: '/images/atm/1.jpg', label: 'La Terrazza',           category: 'interior' },
  { src: '/images/atm/2.jpg', label: 'The Dining Room',       category: 'interior' },
  { src: '/images/atm/3.jpg', label: 'Evening Setting',       category: 'interior' },
  { src: '/images/atm/4.jpg', label: 'Candlelit Dinner',      category: 'interior' },
  { src: '/images/atm/5.jpg', label: 'Sunset Tables',         category: 'interior' },
  // Food / kitchen (5)
  { src: '/images/food/9.jpg',  label: 'Grilled Octopus',     category: 'food' },
  { src: '/images/food/10.jpg', label: 'Grilled Lobster',     category: 'food' },
  { src: '/images/food/13.jpg', label: 'Shrimp à la Plancha', category: 'food' },
  { src: '/images/food/16.jpg', label: 'Seafood Pasta',       category: 'food' },
  { src: '/images/food/21.jpg', label: 'Sea Salt Tiramisu',   category: 'food' },
  // Bar / cocktails (5)
  { src: '/images/food/1.jpg',  label: 'Brezza Sunset',       category: 'bar' },
  { src: '/images/food/2.jpg',  label: 'Salted Margarita',    category: 'bar' },
  { src: '/images/food/3.jpg',  label: 'Aperol Spritz',       category: 'bar' },
  { src: '/images/food/7.jpg',  label: 'Cocktail Hour',       category: 'bar' },
  { src: '/images/food/8.jpg',  label: 'Gin & Tonic',         category: 'bar' },
  // Lifestyle / atmosphere (5)
  { src: '/images/atm/6.jpg',   label: 'An Evening for Two',  category: 'lifestyle' },
  { src: '/images/atm/7.jpg',   label: 'The Brezza Feeling',  category: 'lifestyle' },
  { src: '/images/food/4.jpg',  label: 'Aperol at Dusk',      category: 'lifestyle' },
  { src: '/images/food/5.jpg',  label: 'Wine by the Sea',     category: 'lifestyle' },
  { src: '/images/food/6.jpg',  label: 'Terrace Sunset',      category: 'lifestyle' },
]

const filters = [
  { id: 'all',       label: 'All Photos' },
  { id: 'interior',  label: 'Interior' },
  { id: 'food',      label: 'Kitchen' },
  { id: 'bar',       label: 'Bar' },
  { id: 'lifestyle', label: 'Atmosphere' },
]

export default function Gallery() {
  const [filter, setFilter]     = useState('all')
  const [lightbox, setLightbox] = useState<number | null>(null)

  const filtered = filter === 'all' ? ALL_PHOTOS : ALL_PHOTOS.filter(p => p.category === filter)

  function prev() {
    if (lightbox === null) return
    setLightbox((lightbox - 1 + filtered.length) % filtered.length)
  }
  function next() {
    if (lightbox === null) return
    setLightbox((lightbox + 1) % filtered.length)
  }

  return (
    <section id="gallery" className="py-28 bg-mist overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">

        <div className="text-center mb-16 reveal">
          <p className="section-label mb-4">Gallery</p>
          <h2 className="section-title">The Brezza Experience</h2>
          <p className="font-sans text-deep/50 mt-4">20 moments from our tables, bar and terrace</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-12 reveal">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-5 py-2 font-sans text-xs tracking-widest uppercase transition-all duration-300 ${
                filter === f.id
                  ? 'bg-ocean text-shell'
                  : 'bg-shell text-deep/50 hover:text-ocean border border-ocean/10 hover:border-ocean/30'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Masonry grid — min-height prevents footer jump */}
        <div className="columns-2 md:columns-3 lg:columns-4 gap-3 space-y-3" style={{ minHeight: '600px' }}>
          {filtered.map((photo, i) => (
            <div
              key={photo.src}
              className="break-inside-avoid group relative overflow-hidden cursor-pointer"
              onClick={() => setLightbox(i)}
            >
              <img
                src={photo.src}
                alt={photo.label}
                className="w-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-deep/0 group-hover:bg-deep/40 transition-all duration-300 flex items-end p-4">
                <span className="font-display italic text-shell text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                  {photo.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-50 bg-deep/95 flex items-center justify-center" onClick={() => setLightbox(null)}>
          <button className="absolute top-6 right-6 text-shell/60 hover:text-shell transition-colors" onClick={() => setLightbox(null)}>
            <X size={28} />
          </button>
          <button className="absolute left-6 text-shell/60 hover:text-shell transition-colors p-2" onClick={e => { e.stopPropagation(); prev() }}>
            <ChevronLeft size={36} />
          </button>
          <div className="max-w-5xl max-h-[85vh] px-20" onClick={e => e.stopPropagation()}>
            <img src={filtered[lightbox].src} alt={filtered[lightbox].label} className="max-w-full max-h-[80vh] object-contain mx-auto" />
            <p className="font-display italic text-shell/60 text-center mt-4">{filtered[lightbox].label}</p>
          </div>
          <button className="absolute right-6 text-shell/60 hover:text-shell transition-colors p-2" onClick={e => { e.stopPropagation(); next() }}>
            <ChevronRight size={36} />
          </button>
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 font-sans text-xs text-shell/30 tracking-widest">
            {lightbox + 1} / {filtered.length}
          </div>
        </div>
      )}
    </section>
  )
}
