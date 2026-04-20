import { ChevronDown } from 'lucide-react'
import { IMG, ATMOSPHERE } from '../config/images'
import TonightStatus from './TonightStatus'

const scatteredPhotos = [
  { src: ATMOSPHERE[0], style: 'top-[15%] left-[4%]  w-44 rotate-[-6deg]  shadow-2xl' },
  { src: ATMOSPHERE[1], style: 'top-[8%]  left-[22%] w-36 rotate-[3deg]   shadow-xl' },
  { src: ATMOSPHERE[2], style: 'top-[55%] left-[6%]  w-40 rotate-[5deg]   shadow-2xl' },
  { src: ATMOSPHERE[3], style: 'top-[20%] right-[5%] w-48 rotate-[4deg]   shadow-2xl' },
  { src: ATMOSPHERE[4], style: 'top-[52%] right-[3%] w-40 rotate-[-5deg]  shadow-xl' },
  { src: ATMOSPHERE[5], style: 'bottom-[18%] left-[30%] w-36 rotate-[2deg] shadow-xl' },
  { src: ATMOSPHERE[6], style: 'top-[62%] right-[22%] w-44 rotate-[-3deg] shadow-2xl' },
]

export default function Hero() {
  return (
    <section id="hero" className="relative w-full h-screen min-h-[600px] flex flex-col items-center justify-center overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${IMG.hero})` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-deep/55 via-deep/35 to-deep/80" />
      <div className="absolute inset-0 bg-gradient-to-r from-deep/25 via-transparent to-deep/15" />

      {/* Scattered polaroid photos */}
      {scatteredPhotos.map((p, i) => (
        <div key={i} className={`absolute z-10 ${p.style} transition-transform duration-500 hover:scale-105 hover:z-20`}>
          <div className="bg-white p-1.5 pb-4 shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
            <img src={p.src} alt="" className="w-full object-cover" style={{ height: '110px' }} />
          </div>
        </div>
      ))}

      {/* Center content */}
      <div className="relative z-20 flex flex-col items-center text-center px-6">
        <p className="section-label text-sand/80 mb-6 animate-fade-up opacity-0 delay-100">
          Mediterranean Restaurant &amp; Bar
        </p>
        <h1 className="font-logo text-[clamp(5rem,15vw,11rem)] leading-none tracking-[0.08em] text-shell text-shadow animate-fade-up opacity-0 delay-200">
          BREZZA
        </h1>
        <p className="font-display italic text-xl md:text-2xl text-shell/75 mt-4 mb-10 text-shadow-sm animate-fade-up opacity-0 delay-300">
          Where the sea meets the table
        </p>
        <div className="flex flex-col sm:flex-row gap-4 animate-fade-up opacity-0 delay-500">
          <a href="/booking" className="btn-primary">Reserve a Table</a>
          <a href="/menu"    className="btn-ghost">View Menu</a>
        </div>
        <div className="mt-8 animate-fade-up opacity-0 delay-700">
          <TonightStatus />
        </div>
        <div className="mt-10 flex items-center gap-4 animate-fade-up opacity-0 delay-700">
          <div className="h-px w-12 bg-shell/30" />
          <p className="font-sans text-xs text-shell/50 tracking-widest uppercase">
            Mon–Thu 12:00–00:00 · Fri–Sat 12:00–02:00 · Sun 12:00–23:00
          </p>
          <div className="h-px w-12 bg-shell/30" />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-wave-float z-20">
        <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-shell/40">Scroll</span>
        <ChevronDown size={16} className="text-shell/40" />
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0 z-20">
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0 40 Q180 0 360 40 Q540 80 720 40 Q900 0 1080 40 Q1260 80 1440 40 L1440 80 L0 80 Z" fill="#F9F6F0" />
        </svg>
      </div>
    </section>
  )
}
