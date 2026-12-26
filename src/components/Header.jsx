import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCategories } from '../hooks/useCategories'
import { useSettings } from '../hooks/useSettings'

export default function Header() {
  const [open, setOpen] = useState(false)
  const { categories } = useCategories()
  const { settings } = useSettings()

  const linkClass = ({ isActive }) =>
    'text-xs uppercase tracking-[0.2em] transition-colors hover:text-accent ' +
    (isActive ? 'text-accent' : 'text-ink/70')

  const links = [
    { to: '/', label: 'Home', end: true },
    ...categories.map((c) => ({ to: `/category/${c.slug}`, label: c.name })),
    { to: '/portfolio', label: 'Portfolio' },
    { to: '/about', label: 'About' },
  ]

  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 md:py-5">
        <Link to="/" className="font-display text-2xl font-semibold tracking-tight md:text-3xl" aria-label="Home">
          {settings.site_name || 'Anshuman Aryan'} <span className="text-accent">.</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="rounded-sm border border-ink/20 px-3 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors hover:border-accent hover:text-accent md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-ink/10 px-6 py-5 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-4">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
