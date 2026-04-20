import { useState } from 'react'

const cocktails = [
  { img: '/images/food/1.jpg',  name: 'Brezza Sunset',       base: 'Tequila Reposado · Aperol · Grapefruit · Rosemary · Sea Salt',  price: '€14', tag: 'Signature' },
  { img: '/images/food/2.jpg',  name: 'Salted Margarita',    base: 'Tequila Blanco · Cointreau · Lime · Sea Salt',                  price: '€13' },
  { img: '/images/food/3.jpg',  name: 'Sea Breeze Spritz',   base: 'Prosecco · Grapefruit · St-Germain · Rosemary',                 price: '€12' },
  { img: '/images/food/4.jpg',  name: 'Coral Negroni',       base: 'Campari · Aperol · Vermouth Rosso · Orange',                    price: '€13' },
  { img: '/images/food/7.jpg',  name: 'Mediterranean Mule',  base: 'Vodka · Cucumber · Lime · Sea Salt · Ginger Beer',              price: '€13' },
  { img: '/images/food/8.jpg',  name: 'Blue Horizon',        base: 'Gin · Blue Curaçao · Lime · Tonic',                             price: '€13' },
  { img: '/images/food/1.jpg',  name: 'White Sangria Spritz',base: 'White Wine · Elderflower · Peach · Mint · Soda',                price: '€12' },
  { img: '/images/food/3.jpg',  name: 'Sunset Sour',         base: 'Tequila · Passion Fruit · Egg White · Lime',                   price: '€14' },
]

const wines = [
  { category: 'Sparkling', items: [
    { name: 'Prosecco Valdobbiadene DOC',    origin: 'Bisol, Veneto',        glass: '€10', bottle: '€48' },
    { name: 'Champagne Moët & Chandon Brut', origin: 'France',              glass: '€22', bottle: '€130' },
  ]},
  { category: 'Rosé', items: [
    { name: 'Provence Rosé "Miraval"',       origin: 'Brad Pitt & Perrin',  glass: '€17', bottle: '€85', tag: true },
    { name: 'Whispering Angel',              origin: "Château d'Esclans",   glass: '€16', bottle: '€76' },
    { name: 'Grenache Rosé',                 origin: 'Côtes de Provence',   glass: '€10', bottle: '€52' },
  ]},
  { category: 'White', items: [
    { name: 'Albariño',                      origin: 'Rias Baixas, Spain',  glass: '€11', bottle: '€54' },
    { name: 'Assyrtiko',                     origin: 'Santorini, Greece',   glass: '€14', bottle: '€68' },
    { name: 'Vermentino di Sardegna',        origin: 'Sardinia',            glass: '€10', bottle: '€48' },
  ]},
]

const tequilas = [
  { name: 'Patron Silver',        price: '€9' },
  { name: 'Don Julio Blanco',     price: '€9' },
  { name: 'Don Julio Reposado',   price: '€11' },
  { name: 'Casamigos Blanco',     price: '€10' },
  { name: 'Herradura Añejo',      price: '€12' },
  { name: 'Gran Patrón Platinum', price: '€24', premium: true },
]

const spirits = [
  { name: "Hendrick's Gin",     price: '€10' },
  { name: 'Monkey 47',          price: '€12' },
  { name: 'Belvedere Vodka',    price: '€10' },
  { name: 'Havana Club 7',      price: '€9'  },
  { name: 'Glenfiddich 12',     price: '€11' },
  { name: 'Bacardi Carta Blanca',price: '€8' },
]

const WINE_PHOTOS = [
  { src: '/images/food/5.jpg',  caption: 'Rosé by the sea' },
  { src: '/images/food/4.jpg',  caption: 'Aperol hour'     },
  { src: '/images/atm/5.jpg',   caption: 'Sunset terrace'  },
]

const TEQUILA_PHOTOS = [
  { src: '/images/food/1.jpg',  caption: 'Signature cocktails' },
  { src: '/images/food/7.jpg',  caption: 'Craft & precision'   },
]

export default function Bar() {
  const [tab, setTab] = useState<'cocktails' | 'wine' | 'spirits'>('cocktails')

  return (
    <section id="bar" className="bg-shell overflow-hidden">

      <div className="py-16">
        <div className="max-w-7xl mx-auto px-6">

          {/* Tabs */}
          <div className="flex justify-center gap-2 mb-16 reveal">
            {(['cocktails', 'wine', 'spirits'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`px-6 py-3 font-sans text-xs tracking-widest uppercase transition-all duration-300 ${
                  tab === t
                    ? 'bg-ocean text-shell shadow-sm'
                    : 'bg-white border border-ocean/20 text-deep/60 hover:border-ocean hover:text-ocean'
                }`}
              >
                {t === 'cocktails' ? 'Cocktails' : t === 'wine' ? 'Wine' : 'Tequila & Spirits'}
              </button>
            ))}
          </div>

          {/* ── Cocktails ── */}
          {tab === 'cocktails' && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {cocktails.map((c, i) => (
                <div key={i} className="group bg-white border border-ocean/10 hover:border-ocean/30 hover:shadow-xl transition-all duration-500 hover:-translate-y-1 overflow-hidden">
                  <div className="relative aspect-square overflow-hidden">
                    <img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    {c.tag && (
                      <div className="absolute top-3 left-3 bg-coral text-shell px-3 py-1 text-[10px] tracking-widest uppercase font-sans">
                        {c.tag}
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h3 className="font-display text-ocean text-base leading-tight">{c.name}</h3>
                      <span className="text-coral font-sans text-sm whitespace-nowrap font-medium">{c.price}</span>
                    </div>
                    <p className="font-sans text-deep/50 text-xs leading-relaxed">{c.base}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Wine ── */}
          {tab === 'wine' && (
            <div className="max-w-5xl mx-auto space-y-10">
              <div className="grid grid-cols-3 gap-4">
                {WINE_PHOTOS.map((p, i) => (
                  <div key={i} className="relative overflow-hidden aspect-[4/3] group">
                    <img src={p.src} alt={p.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep/60 to-transparent flex items-end p-3">
                      <span className="font-display italic text-shell/90 text-sm">{p.caption}</span>
                    </div>
                  </div>
                ))}
              </div>

              {wines.map((cat, ci) => (
                <div key={ci} className="bg-white border border-ocean/10 p-6">
                  <h3 className="font-display text-ocean text-xl mb-5 pb-3 border-b border-ocean/10">{cat.category}</h3>
                  <div className="space-y-3">
                    {cat.items.map((w, wi) => (
                      <div key={wi} className="flex justify-between items-center py-3 border-b border-ocean/5 hover:border-ocean/20 transition-colors">
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-display text-deep text-base">{w.name}</p>
                            {w.tag && <span className="text-sand text-sm">★</span>}
                          </div>
                          <p className="font-sans text-deep/40 text-xs mt-0.5">{w.origin}</p>
                        </div>
                        <div className="text-right flex-shrink-0 ml-6">
                          <p className="font-sans text-coral text-sm">{w.glass} / glass</p>
                          <p className="font-sans text-deep/40 text-xs">{w.bottle} / bottle</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Tequila & Spirits ── */}
          {tab === 'spirits' && (
            <div className="max-w-5xl mx-auto space-y-10">
              <div className="grid grid-cols-2 gap-4">
                {TEQUILA_PHOTOS.map((p, i) => (
                  <div key={i} className="relative overflow-hidden aspect-[16/7] group">
                    <img src={p.src} alt={p.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-deep/60 to-transparent flex items-end p-4">
                      <span className="font-display italic text-shell/90 text-base">{p.caption}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid md:grid-cols-2 gap-6 items-start">
                <div className="bg-white border border-ocean/10 p-6">
                  <p className="section-label mb-2">The Spirit of the Bar</p>
                  <h3 className="font-display text-ocean text-3xl mb-2">Tequila</h3>
                  <p className="font-sans text-deep/40 text-sm mb-6">
                    Blanco, Reposado, Añejo — the full range from Mexico's finest houses
                  </p>
                  <div className="space-y-2">
                    {tequilas.map((t, i) => (
                      <div key={i} className={`flex justify-between items-center py-3 px-4 border transition-colors ${
                        t.premium ? 'border-sand/40 bg-sand/10' : 'border-ocean/10 hover:border-ocean/30'
                      }`}>
                        <div className="flex items-center gap-2">
                          {t.premium && <span className="text-sand text-xs">★</span>}
                          <span className="font-display text-deep">{t.name}</span>
                        </div>
                        <span className={`font-sans text-sm ${t.premium ? 'text-sand' : 'text-coral'}`}>{t.price}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white border border-ocean/10 p-6">
                  <p className="section-label mb-2">Also at the Bar</p>
                  <h3 className="font-display text-ocean text-3xl mb-6">Spirits</h3>
                  <div className="space-y-2">
                    {spirits.map((s, i) => (
                      <div key={i} className="flex justify-between items-center py-3 px-4 border border-ocean/10 hover:border-ocean/30 transition-colors">
                        <span className="font-display text-deep">{s.name}</span>
                        <span className="font-sans text-coral text-sm">{s.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="text-center mt-20 reveal">
            <div className="flex flex-col items-center gap-4">
              <div className="h-px w-12 bg-ocean/20" />
              <p className="font-display italic text-deep/30 text-xl">
                Estrella Damm from Barcelona · live music · every evening
              </p>
              <a href="/booking" className="btn-primary">Reserve a Seat at the Bar</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
