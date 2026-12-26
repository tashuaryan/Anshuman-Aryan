import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { useSettings } from '../hooks/useSettings'
import { useSEO } from '../hooks/useSEO'
import { PageLoader } from '../components/Loading'

export default function About() {
  const { settings, loading } = useSettings()
  const about = settings.about || {}

  useSEO({
    title: `${about.title || 'About'} — ${settings.site_name}`,
    description: about.kicker || settings.seo?.description,
  })

  if (loading) return <PageLoader />

  return (
    <>
      <section className="border-b border-ink/10 bg-sand">
        <div className="mx-auto max-w-6xl px-6 pb-14 pt-16 md:pt-20">
          <p className="font-display text-xl italic text-accent">{about.kicker}</p>
          <h1 className="mt-2 max-w-3xl font-display text-5xl leading-[1.02] md:text-7xl">
            {about.title}
          </h1>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-3">
        <div className="md:col-span-2">
          <div
            className="article-content"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(about.content || '') }}
          />
        </div>

        <aside className="space-y-8">
          {about.image_url && (
            <img src={about.image_url} alt={settings.site_name} className="w-full object-cover" />
          )}

          <div className="border border-ink/15 bg-white p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/50">Get in touch</p>
            <div className="mt-4 space-y-2 text-sm">
              {settings.contact?.email && (
                <p>
                  <span className="text-ink/50">Email: </span>
                  <a href={`mailto:${settings.contact.email}`} className="text-accent hover:underline">
                    {settings.contact.email}
                  </a>
                </p>
              )}
              {settings.contact?.phone && (
                <p>
                  <span className="text-ink/50">Phone: </span>
                  <a href={`tel:${settings.contact.phone}`} className="hover:text-accent">
                    {settings.contact.phone}
                  </a>
                </p>
              )}
              {settings.contact?.location && (
                <p>
                  <span className="text-ink/50">Location: </span>
                  {settings.contact.location}
                </p>
              )}
            </div>
            <Link
              to="/portfolio"
              className="mt-6 inline-block bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.2em] text-paper transition-colors hover:bg-accent"
            >
              View portfolio
            </Link>
          </div>
        </aside>
      </section>
    </>
  )
}
