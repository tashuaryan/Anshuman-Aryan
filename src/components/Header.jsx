import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'
import { useAuth } from '../context/AuthContext'
import { getEditorial } from '../lib/editorial'
import Icon from './Icons'

export default function Header({ sidebarOpen = false, onToggleSidebar }) {
  const { settings } = useSettings()
  const { session, isAdmin } = useAuth()
  const ed = getEditorial(settings)

  return (
    <header className="sticky top-0 z-50 border-b border-navy/10 bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-expanded={sidebarOpen}
            aria-controls="site-sidebar"
            aria-label={sidebarOpen ? 'Close navigation sidebar' : 'Open navigation sidebar'}
            className="flex h-10 w-10 shrink-0 items-center justify-center border border-navy/25 text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
          >
            <Icon name={sidebarOpen ? 'close' : 'menu'} size={19} strokeWidth={1.6} />
          </button>

          <Link
            to="/"
            className="font-script truncate text-[1.95rem] leading-none text-navy transition-opacity hover:opacity-75 sm:text-[2.5rem]"
            aria-label={`${settings.site_name || 'Anshuman Aryan'} — Home`}
          >
            {settings.site_name || 'Anshuman Aryan'}
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
          <Link
            to={session ? '/saved' : '/login'}
            className="hidden whitespace-nowrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-navy/75 transition-colors hover:text-royal md:inline-flex"
          >
            <Icon name={session ? 'bookmark' : 'user'} size={15} strokeWidth={1.5} />
            <span>{session ? 'Saved' : 'Sign in'}</span>
          </Link>
          <Link
            to={isAdmin ? '/admin' : '/admin/login'}
            className="hidden whitespace-nowrap items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-navy/60 transition-colors hover:text-royal md:inline-flex"
          >
            <Icon name="shield" size={14} strokeWidth={1.5} />
            <span>{isAdmin ? 'Studio' : 'Admin'}</span>
          </Link>
          <Link
            to={ed.header.cta_link}
            className="editorial-btn hidden whitespace-nowrap !px-4 !py-2.5 sm:inline-flex xl:!px-5"
          >
            <span>{ed.header.cta_label}</span>
            <Icon name="arrowRight" size={14} className="arrow" />
          </Link>
        </div>
      </div>
    </header>
  )
}
