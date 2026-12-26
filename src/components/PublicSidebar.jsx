import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCategories } from '../hooks/useCategories'
import { useSettings } from '../hooks/useSettings'
import { useAuth } from '../context/AuthContext'
import { getEditorial } from '../lib/editorial'
import Icon from './Icons'

export default function PublicSidebar({ open, onClose }) {
  const location = useLocation()
  const { categories } = useCategories()
  const { settings } = useSettings()
  const { session, isAdmin } = useAuth()
  const ed = getEditorial(settings)

  useEffect(() => {
    if (!open) return
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const primaryLinks = [
    { to: '/', label: 'Home', icon: 'layout', end: true },
    { to: '/portfolio', label: 'Portfolio', icon: 'briefcase' },
    { to: '/about', label: 'About', icon: 'user' },
    {
      to: session ? '/saved' : '/login',
      label: session ? 'Saved stories' : 'Reader sign in',
      icon: session ? 'bookmark' : 'book',
    },
  ]

  function isActiveLink(to, end = false) {
    if (to.startsWith('/#')) {
      return location.pathname === '/' && location.hash === to.slice(1)
    }
    if (end) return location.pathname === to && !location.hash
    return location.pathname === to || location.pathname.startsWith(to + '/')
  }

  const linkClass = (active) =>
    'group flex items-center gap-3 rounded-r-sm border-l-2 px-4 py-2.5 text-[12px] tracking-[0.04em] transition-all duration-200 ' +
    (active
      ? 'border-paper bg-paper/15 font-semibold text-paper shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
      : 'border-transparent text-paper/75 hover:bg-paper/10 hover:text-paper')

  return (
    <div
      className={`no-print fixed inset-0 z-[70] ${open ? 'pointer-events-auto' : 'pointer-events-none'}`}
      aria-hidden={!open}
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-navy/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Collapsible ombre navy-blue drawer */}
      <aside
        id="site-sidebar"
        aria-label="Site navigation sidebar"
        className={`admin-sidebar-ombre absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col text-paper shadow-[16px_0_48px_-16px_rgba(9,20,40,0.65)] transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-paper/15 px-6 py-5">
          <div className="min-w-0">
            <Link
              to="/"
              onClick={onClose}
              className="font-script block truncate text-4xl leading-none text-paper transition-opacity hover:opacity-80"
              aria-label={`${settings.site_name || 'Anshuman Aryan'} — Home`}
            >
              {settings.site_name || 'Anshuman Aryan'}
            </Link>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="h-px w-6 bg-paper/45" aria-hidden="true" />
              <p className="text-[9px] font-semibold uppercase tracking-[0.26em] text-paper/60">
                Editorial Edition
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center border border-paper/25 text-paper/85 transition-colors hover:border-paper hover:bg-paper/10 hover:text-paper"
          >
            <Icon name="close" size={18} strokeWidth={1.6} />
          </button>
        </div>

        <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-5" aria-label="Sidebar">
          <div className="mb-6">
            <p className="px-4 pb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-paper/45">
              Explore
            </p>
            <div className="space-y-0.5">
              {primaryLinks.map((item) => {
                const active = isActiveLink(item.to, item.end)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className={linkClass(active)}
                  >
                    <Icon
                      name={item.icon}
                      size={15}
                      strokeWidth={1.4}
                      className="shrink-0 opacity-75 transition-opacity group-hover:opacity-100"
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mb-6">
              <p className="px-4 pb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-paper/45">
                Sections
              </p>
              <div className="space-y-0.5">
                <Link
                  to="/#articles"
                  onClick={onClose}
                  aria-current={isActiveLink('/#articles') ? 'page' : undefined}
                  className={linkClass(isActiveLink('/#articles'))}
                >
                  <Icon
                    name="layers"
                    size={14}
                    strokeWidth={1.4}
                    className="shrink-0 opacity-75 transition-opacity group-hover:opacity-100"
                  />
                  <span className="truncate">All</span>
                </Link>
                {categories.map((c) => {
                  const to = `/category/${c.slug}`
                  const active = isActiveLink(to)
                  return (
                    <Link
                      key={c.id}
                      to={to}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={linkClass(active)}
                    >
                      <Icon
                        name="fileText"
                        size={14}
                        strokeWidth={1.4}
                        className="shrink-0 opacity-70 transition-opacity group-hover:opacity-100"
                      />
                      <span className="truncate">{c.name}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          <div>
            <p className="px-4 pb-2 text-[9px] font-semibold uppercase tracking-[0.26em] text-paper/45">
              Off the Desk
            </p>
            <div className="space-y-0.5">
              <Link to="/#life" onClick={onClose} className={linkClass(isActiveLink('/#life'))}>
                <Icon name="spark" size={14} strokeWidth={1.4} className="shrink-0 opacity-75" />
                <span className="truncate">Homepage Highlights</span>
              </Link>
              <Link to="/portfolio#travel" onClick={onClose} className={linkClass(location.pathname === '/portfolio' && location.hash === '#travel')}>
                <Icon name="image" size={14} strokeWidth={1.4} className="shrink-0 opacity-75" />
                <span className="truncate">Travel Dump</span>
              </Link>
              <Link to="/portfolio#song" onClick={onClose} className={linkClass(location.pathname === '/portfolio' && location.hash === '#song')}>
                <Icon name="music" size={14} strokeWidth={1.4} className="shrink-0 opacity-75" />
                <span className="truncate">Song of the Week</span>
              </Link>
            </div>
          </div>
        </nav>

        <div className="border-t border-paper/15 px-4 py-5">
          <Link
            to={ed.header.cta_link}
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 border border-paper bg-paper px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:bg-transparent hover:text-paper"
          >
            <span>{ed.header.cta_label}</span>
            <Icon name="arrowRight" size={13} />
          </Link>

          <Link
            to={isAdmin ? '/admin' : '/admin/login'}
            onClick={onClose}
            className="mt-3 flex w-full items-center justify-center gap-2 border border-paper/25 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/80 transition-colors hover:border-paper hover:bg-paper/10 hover:text-paper"
          >
            <Icon name="shield" size={13} strokeWidth={1.5} />
            <span>{isAdmin ? 'Admin Studio' : 'Admin login'}</span>
          </Link>
        </div>
      </aside>
    </div>
  )
}
