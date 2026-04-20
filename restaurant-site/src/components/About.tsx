import { IMG } from '../config/images'

const stats = [
  { value: '85',  label: 'Seats' },
  { value: '4',   label: 'Zones' },
  { value: '40+', label: 'Dishes' },
  { value: '30+', label: 'Cocktails' },
]

export default function About() {
  return (
    <section id="about" className="py-28 bg-shell overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">

        {/* Text + photo */}
        <div className="grid md:grid-cols-2 gap-16 items-center mb-24">
          <div className="reveal">
            <p className="section-label mb-4">Our Story</p>
            <h2 className="section-title mb-8">
              A Taste of<br />
              <em className="text-coral not-italic">the Mediterranean</em>
            </h2>
            <p className="font-sans text-deep/60 leading-relaxed mb-6 text-lg">
              Brezza was born from a love of the sea and the way coastal people turn
              simple ingredients into a celebration. The freshest seafood, the scent
              of the grill, salt in the air and the best sunset in town.
            </p>
            <p className="font-sans text-deep/60 leading-relaxed mb-10">
              Our kitchen draws from the coastlines of Spain, Greece and Southern Italy.
              Grilled octopus over open fire, oysters on ice, squid-ink pasta. And a bar
              where every cocktail is a little sunset in a glass.
            </p>
            <div className="flex gap-2 items-center">
              <div className="h-px w-8 bg-coral" />
              <p className="font-display italic text-ocean text-lg">"Where the sea meets the table"</p>
            </div>
          </div>

          <div className="reveal relative">
            <div className="aspect-[4/5] overflow-hidden">
              <img src={IMG.interior} alt="Brezza interior"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            </div>
            <div className="absolute -bottom-6 -left-6 bg-ocean text-shell p-6 shadow-xl">
              <p className="font-logo text-3xl">2019</p>
              <p className="font-sans text-xs tracking-widest uppercase text-shell/60 mt-1">Est.</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 border border-ocean/10 reveal">
          {stats.map((s, i) => (
            <div key={i} className="flex flex-col items-center justify-center py-12 px-6 border-r border-ocean/10 last:border-r-0 text-center">
              <span className="font-logo text-5xl text-ocean">{s.value}</span>
              <span className="font-sans text-xs tracking-[0.2em] uppercase text-deep/40 mt-2">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Zones */}
        <div className="grid md:grid-cols-2 gap-16 items-center mt-24">
          <div className="reveal order-2 md:order-1 relative">
            <div className="aspect-[16/10] overflow-hidden">
              <img src={IMG.terrace} alt="La Terrazza"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
            </div>
            <div className="absolute top-6 right-6 bg-shell/90 backdrop-blur-sm px-4 py-2 shadow">
              <p className="font-display italic text-ocean text-sm">La Terrazza</p>
            </div>
          </div>

          <div className="reveal order-1 md:order-2">
            <p className="section-label mb-4">Our Spaces</p>
            <h2 className="section-title mb-10">Four<br />Distinct Zones</h2>
            <ul className="space-y-6">
              {[
                { title: 'La Terrazza',  desc: 'Open terrace facing the sea. The best seats in town, especially at sunset.' },
                { title: 'Il Sala',      desc: 'Floor-to-ceiling windows, white stone and natural wood.' },
                { title: 'Sunset Bar',   desc: 'Open bar kitchen, live cocktail craft. 40+ creations every evening.' },
                { title: 'VIP Cave',     desc: 'Private dining room for special occasions. Up to 8 guests.' },
              ].map((f, i) => (
                <li key={i} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-ocean/10 flex items-center justify-center mt-0.5">
                    <span className="font-logo text-ocean text-sm">{i + 1}</span>
                  </div>
                  <div>
                    <p className="font-display text-ocean font-medium">{f.title}</p>
                    <p className="font-sans text-deep/50 text-sm mt-0.5">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
