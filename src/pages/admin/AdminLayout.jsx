import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSEO } from '../../hooks/useSEO'

const navGroups = [
  {
    label: 'Content',
    items: [
      { to: '/admin', end: true, label: 'Dashboard' },
      { to: '/admin/articles', label: 'All articles' },
      { to: '/admin/new', label: 'Write article' },
      { to: '/admin/categories', label: 'Categories' },
    ],
  },
  {
    label: 'Website',
    items: [
      { to: '/admin/site', label: 'Site content' },
      { to: '/admin/portfolio', label: 'Portfolio' },
      { to: '/admin/media', label: 'Media library' },
      { to: '/admin/settings', label: 'Account & settings' },
    ],
  },
]

function initials(text) {
  const value = (text || 'A').trim()
  return value.slice(0, 2).toUpperCase()
}

export default function AdminLayout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [openPath, setOpenPath] = useState(null)
  const open = openPath === location.pathname

  useSEO({ title: 'Admin — Anshuman Aryan' })

  async function handleSignOut() {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  const linkClass = ({ isActive }) =>
    'flex items-center justify-between rounded-r-sm border-l-2 px-4 py-2.5 text-sm transition-colors ' +
    (isActive
      ? 'border-accent bg-paper/10 font-medium text-paper'
      : 'border-transparent text-paper/60 hover:bg-paper/5 hover:text-paper')

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="border-b border-paper/10 px-6 py-6">
        <Link to="/admin" className="font-display text-2xl font-semibold text-paper">
          Anshuman Aryan <span className="text-accent">.</span>
        </Link>
        <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-paper/40">Content Studio</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Admin">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-6">
            <p className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-paper/35">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={linkClass}
                  onClick={() => setOpenPath(null)}
                >
                  <span>{item.label}</span>
                  {item.to === '/admin/new' && <span aria-hidden="true">＋</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-paper/10 px-4 py-5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-sm px-2 py-2 text-xs uppercase tracking-[0.18em] text-paper/60 transition-colors hover:text-paper"
        >
          View live site <span aria-hidden="true">↗</span>
        </a>

        <div className="mt-4 flex items-center gap-3 rounded-sm bg-paper/5 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-paper">
            {initials(profile?.full_name || profile?.email || profile?.phone)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-paper">
              {profile?.full_name || 'Administrator'}
            </p>
            <p className="truncate text-[11px] text-paper/50">{profile?.email || profile?.phone}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-3 w-full rounded-sm border border-paper/15 px-3 py-2 text-xs uppercase tracking-[0.18em] text-paper/75 transition-colors hover:border-accent hover:text-accent"
        >
          Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-ink">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-ink lg:block">{sidebar}</aside>

      {/* Mobile header */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink/10 bg-ink px-5 py-3 text-paper lg:hidden">
        <Link to="/admin" className="font-display text-xl font-semibold" onClick={() => setOpenPath(null)}>
          Content Studio
        </Link>
        <button
          type="button"
          onClick={() => setOpenPath(open ? null : location.pathname)}
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
          className="rounded-sm border border-paper/20 px-3 py-1.5 text-[11px] uppercase tracking-[0.18em]"
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </div>

      {open && (
        <div id="admin-mobile-nav" className="fixed inset-x-0 bottom-0 top-[53px] z-40 overflow-y-auto bg-ink lg:hidden">
          {sidebar}
        </div>
      )}

      <div className="lg:pl-72">
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
