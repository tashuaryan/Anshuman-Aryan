import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'
import { useCategories } from '../hooks/useCategories'
import Icon from './Icons'

const socialFields = [
  ['twitter', 'Twitter / X'],
  ['instagram', 'Instagram'],
  ['linkedin', 'LinkedIn'],
  ['youtube', 'YouTube'],
]
export default function Footer() {
  const { settings } = useSettings()
  const { categories } = useCategories()
  const socials = socialFields.filter(([key]) => settings.social?.[key])
  const copyrightYear = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-paper/10 bg-navy text-paper">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1.3fr_0.8fr_0.8fr_1fr] md:py-20">
        <div>
          <Link
            to="/"
            className="font-script text-5xl leading-none text-paper transition-opacity hover:opacity-75"
            aria-label={`${settings.site_name || 'Anshuman Aryan'} — Home`}
          >
            {settings.site_name || 'Anshuman Aryan'}
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/65">
            {settings.tagline || settings.footer?.text}
          </p>
          <p className="mt-5 font-script text-3xl text-mist/80">
            {settings.site_name || 'Anshuman Aryan'}
          </p>
        </div>

        <div>
          <p className="eyebrow text-mist/60">Quick links</p>
          <ul className="mt-5 space-y-3 text-sm text-paper/75">
            <li><Link to="/" className="transition-colors hover:text-paper">Home</Link></li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/category/${c.slug}`} className="transition-colors hover:text-paper">
                  {c.name}
                </Link>
              </li>
            ))}
            <li><Link to="/portfolio" className="transition-colors hover:text-paper">Portfolio</Link></li>
            <li><Link to="/about" className="transition-colors hover:text-paper">About</Link></li>
            <li><Link to="/#contact" className="transition-colors hover:text-paper">Contact</Link></li>
            <li>
              <a
                href="/rss.xml"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-paper"
              >
                <Icon name="rss" size={13} /> RSS feed
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-mist/60">Elsewhere</p>
          {socials.length > 0 ? (
            <ul className="mt-5 space-y-3 text-sm text-paper/75">
              {socials.map(([key, label]) => (
                <li key={key}>
                  <a
                    href={settings.social[key]}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-paper"
                  >
                    {label} <Icon name="arrowUpRight" size={13} />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-paper/50">Social links coming soon.</p>
          )}
        </div>

        <div>
          <p className="eyebrow text-mist/60">Get in touch</p>
          <ul className="mt-5 space-y-3 text-sm text-paper/75">
            {settings.contact?.email ? (
              <li>
                <a href={`mailto:${settings.contact.email}`} className="transition-colors hover:text-paper">
                  {settings.contact.email}
                </a>
              </li>
            ) : null}
            {settings.contact?.phone ? (
              <li>
                <a href={`tel:${settings.contact.phone}`} className="transition-colors hover:text-paper">
                  {settings.contact.phone}
                </a>
              </li>
            ) : null}
            {settings.contact?.location ? <li>{settings.contact.location}</li> : null}
            <li>
              <Link to="/#contact" className="inline-flex items-center gap-2 text-paper/90 transition-colors hover:text-mist">
                Let’s work together <Icon name="arrowRight" size={14} />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-paper/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-6 text-[11px] uppercase tracking-[0.16em] text-paper/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {copyrightYear} {settings.site_name || 'Anshuman Aryan'}. {settings.footer?.text}</p>
          <div className="flex flex-wrap items-center gap-4">
            <p>{settings.footer?.note}</p>
            <span className="hidden text-paper/25 sm:inline" aria-hidden="true">·</span>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 text-paper/65 transition-colors hover:text-paper"
            >
              <Icon name="shield" size={12} strokeWidth={1.6} />
              Admin login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
