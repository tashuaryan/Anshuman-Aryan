import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSEO } from '../../hooks/useSEO'
import Icon from '../../components/Icons'

const navGroups = [
  {
    label: 'Overview',
    items: [{ to: '/admin', end: true, label: 'Dashboard', icon: 'dashboard' }],
  },
  {
    label: 'Editorial',
    items: [
      { to: '/admin/articles', label: 'All articles', icon: 'fileText' },
      { to: '/admin/new', label: 'Write article', icon: 'edit', accent: true },
      { to: '/admin/articles?featured=1', label: 'Featured stories', icon: 'star' },
      { to: '/admin/articles?status=unpublished', label: 'Drafts & scheduled', icon: 'clock' },
      { to: '/admin/categories', label: 'Categories & sections', icon: 'folder' },
    ],
  },
  {
    label: 'Audience',
    items: [
      { to: '/admin/readers', label: 'Readers & accounts', icon: 'users' },
      { to: '/admin/readers?tab=newsletter', label: 'Newsletter list', icon: 'mail' },
      { to: '/admin/readers?tab=bookmarks', label: 'Saved stories', icon: 'bookmark' },
    ],
  },
  {
    label: 'Website',
    items: [
      { to: '/admin/site', label: 'Site content', icon: 'layout' },
      { to: '/admin/portfolio', label: 'Portfolio', icon: 'briefcase' },
      { to: '/admin/media', label: 'Media library', icon: 'image' },
    ],
  },
  {
    label: 'Account',
    items: [{ to: '/admin/settings', label: 'Account & settings', icon: 'settings' }],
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
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [desktopCollapsed, setDesktopCollapsed] = useState(false)

  useSEO({ title: 'Admin — Anshuman Aryan' })

  async function handleSignOut() {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  function isNavActive(to) {
    const [targetPath, targetQuery = ''] = to.split('?')
    if (location.pathname !== targetPath) return false
    const currentParams = new URLSearchParams(location.search)
    if (!targetQuery) {
      if (targetPath === '/admin/articles') {
        return !currentParams.get('featured') && !currentParams.get('status')
      }
      if (targetPath === '/admin/readers') {
        const tab = currentParams.get('tab')
        return !tab || tab === 'accounts'
      }
      return true
    }
    const targetParams = new URLSearchParams(targetQuery)
    for (const [key, value] of targetParams.entries()) {
      if (currentParams.get(key) !== value) return false
    }
    return true
  }

  const linkClass = (active) =>
    'group flex items-center gap-3 rounded-r-sm border-l-2 px-4 py-2.5 text-[13px] tracking-[0.02em] transition-all duration-200 ' +
    (active
      ? 'border-paper bg-paper/15 font-semibold text-paper shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
      : 'border-transparent text-paper/70 hover:bg-paper/10 hover:text-paper')

  const sidebar = (
    <div className="admin-sidebar-ombre flex h-full flex-col text-paper">
      <div className="border-b border-paper/15 px-6 py-6">
        <Link
          to="/admin"
          onClick={() => setDrawerOpen(false)}
          className="font-script text-4xl leading-none text-paper transition-opacity hover:opacity-80"
        >
          {profile?.full_name || 'Anshuman Aryan'}
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="h-px w-6 bg-paper/45" aria-hidden="true" />
          <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-paper/60">
            Content Studio
          </p>
        </div>
      </div>

      <nav className="admin-scroll flex-1 overflow-y-auto px-3 py-5" aria-label="Admin">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-6 last:mb-2">
            <p className="px-4 pb-2 text-[9px] font-semibold uppercase tracking-[0.28em] text-paper/45">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isNavActive(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={linkClass(active)}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <Icon name={item.icon} size={16} strokeWidth={1.4} className="shrink-0 opacity-75 transition-opacity group-hover:opacity-100" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.accent && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full border border-paper/35 text-xs leading-none" aria-hidden="true">
                        ＋
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-paper/15 px-4 py-5">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-sm px-2 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/70 transition-colors hover:text-paper"
        >
          View live site <Icon name="external" size={14} strokeWidth={1.4} />
        </a>

        <div className="mt-3 flex items-center gap-3 border-t border-paper/10 pt-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-paper/40 bg-paper/15 text-[11px] font-semibold text-paper">
            {initials(profile?.full_name || profile?.email || profile?.phone)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-paper">
              {profile?.full_name || 'Administrator'}
            </p>
            <p className="truncate text-[11px] text-paper/55">{profile?.email || profile?.phone}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-3 flex w-full items-center justify-center gap-2 border border-paper/25 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper/80 transition-colors hover:border-paper hover:bg-paper/10 hover:text-paper"
        >
          <Icon name="logOut" size={14} strokeWidth={1.4} /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-ink">
      {/* Desktop collapsible ombre navy sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden w-72 shadow-[8px_0_32px_-18px_rgba(9,20,40,0.55)] transition-transform duration-300 lg:block ${
          desktopCollapsed ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        {sidebar}
      </aside>

      {/* Mobile ombre header */}
      <div className="admin-sidebar-ombre sticky top-0 z-40 flex items-center justify-between px-5 py-3 text-paper lg:hidden">
        <Link to="/admin" onClick={() => setDrawerOpen(false)} className="font-script text-3xl leading-none">
          Anshuman Aryan
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          aria-expanded={drawerOpen}
          aria-controls="admin-mobile-nav"
          className="flex items-center gap-2 rounded-sm border border-paper/30 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-paper"
        >
          <Icon name={drawerOpen ? 'close' : 'menu'} size={15} strokeWidth={1.5} />
          {drawerOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {drawerOpen && (
        <div id="admin-mobile-nav" className="fixed inset-x-0 bottom-0 top-[57px] z-40 overflow-hidden lg:hidden">
          {sidebar}
        </div>
      )}

      <div className={`transition-[padding] duration-300 ${desktopCollapsed ? 'lg:pl-0' : 'lg:pl-72'}`}>
        <div className="hidden items-center gap-3 border-b border-ink/10 bg-[#f6f7fb]/90 px-8 py-3 lg:flex">
          <button
            type="button"
            onClick={() => setDesktopCollapsed((v) => !v)}
            aria-label={desktopCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!desktopCollapsed}
            className="inline-flex items-center gap-2 border border-ink/15 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/75 transition-colors hover:border-ink hover:text-ink"
          >
            <Icon name={desktopCollapsed ? 'menu' : 'close'} size={14} strokeWidth={1.6} />
            <span>{desktopCollapsed ? 'Menu' : 'Hide menu'}</span>
          </button>
          <span className="text-[10px] uppercase tracking-[0.22em] text-ink/40">Content Studio</span>
        </div>
        <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
