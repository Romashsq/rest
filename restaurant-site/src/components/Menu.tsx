import { useState } from 'react'
import { IMG } from '../config/images'

const categories = [
  {
    id: 'sea',
    label: 'Seafood',
    sublabel: 'Seafood & Starters',
    emoji: '🐟',
    items: [
      { img: IMG.octopus,   name: 'Grilled Octopus',        desc: 'Lemon butter, capers, fresh herbs',         price: '€18', tag: 'Hit' },
      { img: IMG.oysters,   name: 'Fine de Claire Oysters', desc: '6 pcs, mignonette sauce',                   price: '€24' },
      { img: IMG.tuna,      name: 'Tuna Tartare',           desc: 'Avocado, sesame oil, rice crisps',          price: '€15' },
      { img: IMG.shrimp,    name: 'Shrimp a la Plancha',    desc: 'Garlic, white wine, chilli',                price: '€16' },
      { img: IMG.mussels,   name: 'Mussels in White Wine',  desc: 'Cream, thyme, crusty bread',                price: '€12' },
      { img: IMG.carpaccio, name: 'Branzino Carpaccio',     desc: 'Sea bass, olive oil, citrus',               price: '€14' },
    ],
  },
  {
    id: 'pasta',
    label: 'Pasta',
    sublabel: 'Pasta & Risotto',
    emoji: '🍝',
    items: [
      { img: IMG.linguine, name: 'Lobster Linguine',         desc: 'Fresh lobster, cherry tomatoes, basil',    price: '€38', tag: "Chef's" },
      { img: IMG.nero,     name: 'Nero di Seppia',           desc: 'Squid ink pasta, calamari, tomato',        price: '€22' },
      { img: IMG.risotto,  name: 'Frutti di Mare Risotto',  desc: 'Mussels, shrimp, calamari, white wine',    price: '€24' },
      { img: IMG.bottarga, name: 'Bottarga Pasta',           desc: 'Bottarga, olive oil, chilli, garlic',      price: '€20' },
    ],
  },
  {
    id: 'mains',
    label: 'Mains',
    sublabel: 'From the Grill',
    emoji: '🔥',
    items: [
      { img: IMG.seabass, name: 'Grilled Sea Bass',          desc: 'Whole, fresh herbs, lemon',                price: '€28' },
      { img: IMG.dorade,  name: 'Salt-Crust Dorade',         desc: 'Whole, Mediterranean herbs',               price: '€30' },
      { img: IMG.lobster, name: 'Grilled Lobster',           desc: 'Half lobster, herb butter, lemon',         price: '€65', tag: 'Premium' },
      { img: IMG.lamb,    name: 'Catalan Slow-Roast Lamb',   desc: 'Romesco sauce, roasted potato',            price: '€32' },
    ],
  },
  {
    id: 'desserts',
    label: 'Desserts',
    sublabel: 'Dolce',
    emoji: '🍮',
    items: [
      { img: IMG.lemonTart,   name: 'Lemon Basil Tart',     desc: 'Meringue, basil curd',                     price: '€9' },
      { img: IMG.pannaCotta,  name: 'Panna Cotta',          desc: 'Coconut, mango, passionfruit',             price: '€8' },
      { img: IMG.tiramisu,    name: 'Sea Salt Tiramisu',    desc: 'Coffee, rum, sea salt flakes',             price: '€9' },
      { img: IMG.sorbet,      name: 'Citrus Gin Sorbet',    desc: 'Lemon, lime, gin',                         price: '€7' },
    ],
  },
]

export default function Menu() {
  const [active, setActive] = useState('sea')
  const current = categories.find(c => c.id === active)!

  return (
    <section id="menu" className="py-20 bg-shell">

      <div className="max-w-7xl mx-auto px-6">

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-12 reveal">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActive(cat.id)}
              className={`flex items-center gap-2 px-6 py-3 font-sans text-sm tracking-wider uppercase transition-all duration-300 ${
                active === cat.id
                  ? 'bg-ocean text-shell shadow-lg'
                  : 'bg-shell text-deep/60 hover:bg-ocean/10 hover:text-ocean border border-ocean/10'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        <div className="text-center mb-10">
          <p className="font-display italic text-ocean text-2xl">{current.sublabel}</p>
        </div>

        {/* Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {current.items.map((item, i) => (
            <div key={i} className="bg-shell group overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={item.img}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {item.tag && (
                  <div className="absolute top-3 left-3 bg-coral text-shell px-3 py-1 text-[10px] tracking-widest uppercase font-sans">
                    {item.tag}
                  </div>
                )}
              </div>
              <div className="p-5 flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-ocean text-lg leading-tight">{item.name}</h3>
                  <p className="font-sans text-deep/50 text-sm mt-1">{item.desc}</p>
                </div>
                <span className="font-sans text-coral font-medium text-sm whitespace-nowrap mt-1">{item.price}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16 reveal">
          <a href="/booking" className="btn-primary">Reserve a Table</a>
        </div>
      </div>
    </section>
  )
}
