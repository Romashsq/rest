import { Instagram, Facebook, MapPin, Phone, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'

const navLinks = [
  { label: 'Menu',    href: '/menu' },
  { label: 'Bar',     href: '/bar' },
  { label: 'Tables',  href: '/tables' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Planner', href: '/planner' },
  { label: 'Contact', href: '/contact' },
]

export default function Footer() {
  return (
    <footer className="bg-deep text-shell">
      <div className="max-w-7xl mx-auto px-6 pt-20 pb-10">

        <div className="grid md:grid-cols-12 gap-12 mb-16">

          {/* Brand */}
          <div className="md:col-span-5">
            <p className="font-logo text-5xl tracking-[0.15em] text-shell leading-none mb-2">
              BREZZA
            </p>
            <p className="font-display italic text-coral/70 text-lg mb-8">
              Mediterranean Restaurant &amp; Bar
            </p>
            <p className="font-sans text-shell/40 text-sm leading-relaxed max-w-xs mb-10">
              Seafood, fire, wine and the kind of evenings you talk about for years.
              Open every day — the sea never closes.
            </p>
            <div className="flex gap-3">
              {[Instagram, Facebook].map((Icon, i) => (
                <a key={i} href="#"
                  className="w-10 h-10 border border-shell/15 flex items-center justify-center text-shell/30 hover:border-coral hover:text-coral transition-all duration-300">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="font-sans text-[9px] tracking-[0.3em] text-coral/70 uppercase mb-8">Navigation</p>
            <ul className="space-y-4">
              {navLinks.map(l => (
                <li key={l.href}>
                  <Link to={l.href}
                    className="font-sans text-sm text-shell/40 hover:text-shell transition-colors duration-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-4">
            <p className="font-sans text-[9px] tracking-[0.3em] text-coral/70 uppercase mb-8">Contact</p>
            <ul className="space-y-5">
              <li className="flex gap-4">
                <MapPin size={14} className="text-coral/50 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-sans text-sm text-shell/40">Naberezhnaya St. 12</p>
                  <p className="font-sans text-xs text-shell/25 mt-0.5">Sofia, Bulgaria</p>
                </div>
              </li>
              <li className="flex gap-4">
                <Phone size={14} className="text-coral/50 flex-shrink-0 mt-0.5" />
                <a href="tel:+4512345678" className="font-sans text-sm text-shell/40 hover:text-coral transition-colors">
                  +45 12 34 56 78
                </a>
              </li>
              <li className="flex gap-4">
                <Clock size={14} className="text-coral/50 flex-shrink-0 mt-0.5" />
                <div className="font-sans text-sm text-shell/35 space-y-1">
                  <p>Mon–Thu · 12:00 – 00:00</p>
                  <p>Fri–Sat · 12:00 – 02:00</p>
                  <p>Sunday · 12:00 – 23:00</p>
                </div>
              </li>
            </ul>
            <Link to="/booking"
              className="mt-10 inline-flex items-center gap-2 px-6 py-3 border border-shell/25 text-shell font-sans text-xs tracking-widest uppercase hover:bg-ocean hover:border-ocean transition-all duration-300">
              Reserve a Table
            </Link>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-shell/10">
          <p className="font-sans text-xs text-shell/20 tracking-wider">
            © 2026 BREZZA · All rights reserved
          </p>
          <div className="flex gap-8">
            {['Privacy Policy', 'Terms of Use'].map(t => (
              <a key={t} href="#" className="font-sans text-xs text-shell/20 hover:text-shell/50 transition-colors tracking-wider">
                {t}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
