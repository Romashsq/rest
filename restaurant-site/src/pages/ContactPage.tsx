import { useScrollReveal } from '../hooks/useScrollReveal'
import { Phone, Mail, MapPin, Clock, Instagram, Facebook, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { IMG } from '../config/images'

export default function ContactPage() {
  useScrollReveal()
  return (
    <main className="pt-24 bg-shell min-h-screen">

      {/* Hero banner */}
      <div
        className="relative h-48 md:h-64 flex items-center justify-center overflow-hidden"
        style={{ backgroundImage: `url(${IMG.hero})`, backgroundSize: 'cover', backgroundPosition: 'center 50%' }}
      >
        <div className="absolute inset-0 bg-deep/65" />
        <div className="relative z-10 text-center">
          <p className="section-label text-sand/70 mb-2">Get in Touch</p>
          <h1 className="font-display text-4xl md:text-5xl text-shell">Contact Us</h1>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-20">

        {/* 3-column cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">

          {/* AI Booking Bot */}
          <div className="reveal bg-ocean p-8 text-shell text-center">
            <div className="text-4xl mb-4">🤖</div>
            <p className="font-sans text-xs tracking-[0.2em] uppercase text-shell/50 mb-2">AI Booking Bot</p>
            <h3 className="font-display text-2xl mb-3">24 / 7 Assistant</h3>
            <p className="font-sans text-shell/60 text-sm mb-6 leading-relaxed">
              Call or chat our AI assistant any time — it handles reservations, answers questions and guides you through the menu.
            </p>
            <a href="tel:+34930000000" className="inline-flex items-center gap-2 font-sans text-sm tracking-widest uppercase bg-shell text-ocean px-6 py-3 hover:bg-sand transition-colors duration-300">
              <Phone size={14} /> +34 93 000 00 00
            </a>
          </div>

          {/* Manager */}
          <div className="reveal bg-shell border border-ocean/15 p-8 text-center shadow-sm">
            <div className="text-4xl mb-4">👨‍🍳</div>
            <p className="font-sans text-xs tracking-[0.2em] uppercase text-deep/40 mb-2">Restaurant Manager</p>
            <h3 className="font-display text-ocean text-2xl mb-3">Marco Fernández</h3>
            <p className="font-sans text-deep/50 text-sm mb-6 leading-relaxed">
              For group reservations (15+), private events, and special occasions.
            </p>
            <div className="space-y-3">
              <a href="tel:+34931234567" className="flex items-center justify-center gap-2 font-sans text-sm text-ocean hover:text-coral transition-colors">
                <Phone size={14} /> +34 93 123 45 67
              </a>
              <a href="mailto:marco@brezza.com" className="flex items-center justify-center gap-2 font-sans text-sm text-ocean hover:text-coral transition-colors">
                <Mail size={14} /> marco@brezza.com
              </a>
            </div>
          </div>

          {/* Reservations */}
          <div className="reveal bg-mist p-8 text-center">
            <div className="text-4xl mb-4">🗓️</div>
            <p className="font-sans text-xs tracking-[0.2em] uppercase text-deep/40 mb-2">Reservations</p>
            <h3 className="font-display text-ocean text-2xl mb-3">Book Online</h3>
            <p className="font-sans text-deep/50 text-sm mb-6 leading-relaxed">
              Reserve your table instantly — available 365 days a year.
            </p>
            <Link to="/booking" className="inline-flex items-center gap-2 font-sans text-sm tracking-widest uppercase bg-ocean text-shell px-6 py-3 hover:bg-deep transition-colors duration-300">
              Reserve a Table →
            </Link>
          </div>
        </div>

        {/* Info + Social row */}
        <div className="grid md:grid-cols-2 gap-16 mb-20">

          {/* Address & Hours */}
          <div className="reveal">
            <h2 className="font-display text-3xl text-ocean mb-8">Find Us</h2>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <MapPin size={18} className="text-coral flex-shrink-0 mt-1" />
                <div>
                  <p className="font-sans text-xs tracking-widest uppercase text-deep/40 mb-1">Address</p>
                  <p className="font-sans text-deep/80">12 Seafront Boulevard</p>
                  <p className="font-sans text-deep/50 text-sm">Nearest metro — Marina</p>
                </div>
              </li>
              <li className="flex gap-4">
                <Clock size={18} className="text-coral flex-shrink-0 mt-1" />
                <div>
                  <p className="font-sans text-xs tracking-widest uppercase text-deep/40 mb-1">Opening Hours</p>
                  <div className="font-sans text-deep/70 text-sm space-y-1">
                    <p>Mon – Thu: <span className="text-ocean">12:00 – 00:00</span></p>
                    <p>Fri – Sat: <span className="text-ocean">12:00 – 02:00</span></p>
                    <p>Sun: <span className="text-ocean">12:00 – 23:00</span></p>
                  </div>
                </div>
              </li>
              <li className="flex gap-4">
                <Mail size={18} className="text-coral flex-shrink-0 mt-1" />
                <div>
                  <p className="font-sans text-xs tracking-widest uppercase text-deep/40 mb-1">Email</p>
                  <a href="mailto:hello@brezza.com" className="font-sans text-deep/70 hover:text-ocean transition-colors">
                    hello@brezza.com
                  </a>
                </div>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="reveal">
            <h2 className="font-display text-3xl text-ocean mb-8">Follow Us</h2>
            <p className="font-sans text-deep/50 text-sm mb-8 leading-relaxed">
              Behind-the-scenes from the kitchen, sunset cocktails, daily specials and the best table views in the city.
            </p>
            <div className="space-y-4">
              <a
                href="https://instagram.com/brezza.restaurant"
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 border border-ocean/15 hover:border-coral hover:bg-coral/5 transition-all duration-300 group"
              >
                <Instagram size={20} className="text-coral" />
                <div>
                  <p className="font-sans text-sm text-deep/80 group-hover:text-deep transition-colors">@brezza.restaurant</p>
                  <p className="font-sans text-xs text-deep/40">Instagram</p>
                </div>
              </a>
              <a
                href="https://facebook.com/brezzarestaurant"
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 border border-ocean/15 hover:border-coral hover:bg-coral/5 transition-all duration-300 group"
              >
                <Facebook size={20} className="text-coral" />
                <div>
                  <p className="font-sans text-sm text-deep/80 group-hover:text-deep transition-colors">Brezza Restaurant</p>
                  <p className="font-sans text-xs text-deep/40">Facebook</p>
                </div>
              </a>
              <a
                href="https://tiktok.com/@brezza.restaurant"
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-4 p-4 border border-ocean/15 hover:border-coral hover:bg-coral/5 transition-all duration-300 group"
              >
                <MessageCircle size={20} className="text-coral" />
                <div>
                  <p className="font-sans text-sm text-deep/80 group-hover:text-deep transition-colors">@brezza.restaurant</p>
                  <p className="font-sans text-xs text-deep/40">TikTok</p>
                </div>
              </a>
            </div>
          </div>
        </div>

        {/* Map placeholder */}
        <div className="reveal border border-ocean/15 h-64 flex items-center justify-center relative overflow-hidden bg-mist">
          <div className="absolute inset-0 bg-gradient-to-br from-ocean/10 to-mist" />
          <div className="relative text-center">
            <MapPin size={28} className="text-coral mx-auto mb-3" />
            <p className="font-display italic text-ocean text-lg">12 Seafront Boulevard</p>
            <p className="font-sans text-xs text-deep/40 mt-2 tracking-widest uppercase">Click to open in Google Maps</p>
          </div>
        </div>
      </div>
    </main>
  )
}
