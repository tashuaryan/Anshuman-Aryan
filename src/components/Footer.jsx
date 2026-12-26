import { Link } from 'react-router-dom'
import { useSettings } from '../hooks/useSettings'
import { useCategories } from '../hooks/useCategories'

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
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-ink/10 bg-sand">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
        <div>
          <Link to="/" className="font-display text-3xl font-semibold">
            {settings.site_name || 'Anshuman Aryan'} <span className="text-accent">.</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/65">{settings.tagline}</p>
          {settings.contact?.email && (
            <a
              href={`mailto:${settings.contact.email}`}
              className="mt-4 inline-block text-sm text-accent hover:underline"
            >
              {settings.contact.email}
            </a>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/50">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-ink/75">
            <li>
              <Link to="/" className="hover:text-accent">
                Home
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/category/${c.slug}`} className="hover:text-accent">
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/portfolio" className="hover:text-accent">
                Portfolio
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-accent">
                About
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/50">Connect</p>
          {socials.length > 0 ? (
            <ul className="mt-4 space-y-2 text-sm text-ink/75">
              {socials.map(([key, label]) => (
                <li key={key}>
                  <a
                    href={settings.social[key]}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="hover:text-accent"
                  >
                    {label} ↗
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink/55">Social links coming soon.</p>
          )}
          {settings.contact?.location && (
            <p className="mt-4 text-sm text-ink/60">{settings.contact.location}</p>
          )}
        </div>
      </div>

      <div className="border-t border-ink/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-5 text-xs text-ink/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.site_name || 'Anshuman Aryan'}. {settings.footer?.text}
          </p>
          <p>{settings.footer?.note}</p>
        </div>
      </div>
    </footer>
  )
}
