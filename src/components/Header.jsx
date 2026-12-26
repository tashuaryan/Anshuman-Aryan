import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useCategories } from '../hooks/useCategories'
import { useSettings } from '../hooks/useSettings'
import { getEditorial } from '../lib/editorial'
import Icon from './Icons'

export default function Header() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const { categories } = useCategories()
  const { settings } = useSettings()
  const ed = getEditorial(settings)

  const linkClass = ({ isActive }) =>
    'text-[11px] font-medium uppercase tracking-[0.2em] transition-colors duration-200 ' +
    (isActive ? 'text-royal' : 'text-navy/75 hover:text-royal')

  const links = [
    { to: '/', label: 'Home', end: true },
    ...categories.map((c) => ({ to: `/category/${c.slug}`, label: c.name })),
    { to: '/portfolio', label: 'Portfolio' },
    { to: '/about', label: 'About' },
  ]

  function closeMenu() {
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-paper/95 backdrop-blur-md">
      <div className="mx-auto grid max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 py-4">
        <Link
          to="/"
          onClick={closeMenu}
          className="font-script text-4xl leading-none text-navy transition-opacity hover:opacity-75 sm:text-[2.75rem]"
          aria-label={`${settings.site_name || 'Anshuman Aryan'} — Home`}
        >
          {settings.site_name || 'Anshuman Aryan'}
        </Link>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-3">
          <Link
            to={ed.header.cta_link}
            onClick={closeMenu}
            className="editorial-btn hidden !px-5 !py-2.5 lg:inline-flex"
          >
            <span>{ed.header.cta_label}</span>
            <Icon name="arrowRight" size={14} className="arrow" />
          </Link>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center border border-navy/20 text-navy transition-colors hover:border-royal hover:text-royal lg:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-navy/10 bg-paper px-6 py-6 lg:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-5">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                onClick={closeMenu}
                className={({ isActive }) =>
                  linkClass({ isActive }) +
                  (location.pathname === l.to ? ' text-royal' : '')
                }
              >
                {l.label}
              </NavLink>
            ))}
            <Link
              to={ed.header.cta_link}
              onClick={closeMenu}
              className="editorial-btn mt-2 w-full"
            >
              <span>{ed.header.cta_label}</span>
              <Icon name="arrowRight" size={14} className="arrow" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
