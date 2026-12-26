import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { useSettings } from '../hooks/useSettings'
import { useSEO } from '../hooks/useSEO'
import { getEditorial } from '../lib/editorial'
import { ArrowButton, Eyebrow, SectionHead } from '../components/editorial/EditorialUI'
import Icon from '../components/Icons'
import { PageLoader } from '../components/Loading'

export default function About() {
  const { settings, loading } = useSettings()
  const about = settings.about || {}
  const ed = getEditorial(settings)

  useSEO({
    title: `${about.title || 'About'} — ${settings.site_name}`,
    description: about.kicker || settings.seo?.description,
  })

  if (loading) return <PageLoader />

  return (
    <>
      <section className="border-b border-navy/10 bg-mist/60">
        <div className="mx-auto max-w-7xl px-6 pb-14 pt-16 md:pb-16 md:pt-20">
          <Eyebrow>{about.kicker || ed.about.eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-4xl font-display text-5xl font-medium leading-[1.03] tracking-tight text-navy md:text-7xl">
            {about.title || ed.about.heading}
          </h1>
          <div className="mt-6 h-px w-14 bg-royal/60" aria-hidden="true" />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-14 px-6 py-20 md:py-24 md:grid-cols-[1fr_0.75fr]">
        <div>
          <SectionHead eyebrow="The byline" title="A little more about me" />
          <div
            className="article-content mt-8 max-w-2xl text-[16px] leading-[1.85]"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(about.content || '') }}
          />
          <div className="mt-10">
            <ArrowButton to="/portfolio">View portfolio</ArrowButton>
          </div>
        </div>

        <aside className="space-y-8">
          <div className="relative">
            <div className="absolute -bottom-3 -left-3 h-full w-full border border-royal/35" aria-hidden="true" />
            <img
              src={about.image_url || '/images/portrait.jpg'}
              alt={settings.site_name}
              className="relative aspect-[4/5] w-full object-cover"
            />
          </div>

          <div className="border border-navy/15 bg-paper p-6">
            <Eyebrow>Get in touch</Eyebrow>
            <div className="mt-4 space-y-2 text-sm text-charcoal/80">
              {settings.contact?.email && (
                <p>
                  <span className="text-charcoal/55">Email: </span>
                  <a href={`mailto:${settings.contact.email}`} className="text-royal hover:underline">
                    {settings.contact.email}
                  </a>
                </p>
              )}
              {settings.contact?.phone && (
                <p>
                  <span className="text-charcoal/55">Phone: </span>
                  <a href={`tel:${settings.contact.phone}`} className="hover:text-royal">
                    {settings.contact.phone}
                  </a>
                </p>
              )}
              {settings.contact?.location && (
                <p>
                  <span className="text-charcoal/55">Location: </span>
                  {settings.contact.location}
                </p>
              )}
            </div>
            <Link
              to="/#contact"
              className="mt-6 inline-block border-b border-navy/30 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:border-royal hover:text-royal"
            >
              Let’s work together →
            </Link>
          </div>
        </aside>
      </section>

      <section className="border-t border-navy/10 bg-paper py-20">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHead eyebrow={ed.pillars.eyebrow} title={ed.pillars.heading} align="center" />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {ed.pillars.items.map((item) => (
              <div key={item.title} className="border-t border-navy/15 pt-6 text-center">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-royal/40 bg-paper text-royal">
                  <Icon name={item.icon || 'spark'} size={18} strokeWidth={1.35} />
                </span>
                <h3 className="mt-4 font-display text-2xl font-semibold text-navy">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
