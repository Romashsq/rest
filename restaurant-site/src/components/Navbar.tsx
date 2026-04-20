import { useState, useEffect } from 'react'
import { Menu, X, Wind } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { label: 'About',    href: '/#about' },
  { label: 'Menu',     href: '/menu' },
  { label: 'Bar',      href: '/bar' },
  { label: 'Tables',   href: '/tables' },
  { label: 'Gallery',  href: '/gallery' },
  { label: 'Planner',  href: '/planner' },
  { label: 'Contact',  href: '/contact' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    if (!isHome) setScrolled(true)
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  useEffect(() => { setMenuOpen(false) }, [location.pathname])

  const solidBg = scrolled || !isHome

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      solidBg ? 'bg-shell/95 backdrop-blur-md shadow-sm py-3' : 'bg-transparent py-6'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <Wind size={22} className={`transition-colors duration-300 ${solidBg ? 'text-ocean' : 'text-shell'}`} />
          <span className={`font-logo text-2xl tracking-[0.15em] transition-colors duration-300 ${solidBg ? 'text-ocean' : 'text-shell'}`}>
            BREZZA
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-7">
          {links.map(link => (
            <li key={link.href}>
              <a href={link.href}
                className={`font-sans text-xs tracking-[0.15em] uppercase transition-colors duration-300 hover:text-coral ${
                  solidBg ? 'text-deep/70' : 'text-shell/80'
                }`}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link to="/booking"
          className={`hidden md:inline-flex items-center px-6 py-2.5 text-xs tracking-widest uppercase font-sans transition-all duration-300 ${
            solidBg
              ? 'bg-ocean text-shell hover:bg-deep'
              : 'bg-shell/15 border border-shell/40 text-shell hover:bg-shell/25'
          }`}>
          Reserve
        </Link>

        {/* Mobile toggle */}
        <button
          className={`md:hidden transition-colors duration-300 ${solidBg ? 'text-deep' : 'text-shell'}`}
          onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden bg-shell transition-all duration-300 overflow-hidden ${menuOpen ? 'max-h-96 py-4' : 'max-h-0'}`}>
        <ul className="flex flex-col px-6 gap-4">
          {links.map(link => (
            <li key={link.href}>
              <a href={link.href}
                className="font-sans text-xs tracking-[0.15em] uppercase text-deep/70 hover:text-coral transition-colors"
                onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <Link to="/booking" className="btn-primary mt-2 inline-block text-xs px-6 py-3"
              onClick={() => setMenuOpen(false)}>
              Reserve a Table
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}
