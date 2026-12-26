import { motion } from 'motion/react'
import { usePortfolio } from '../hooks/usePortfolio'
import { useSettings } from '../hooks/useSettings'
import { useSEO } from '../hooks/useSEO'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import { ArrowButton, Eyebrow } from '../components/editorial/EditorialUI'
import { PageLoader } from '../components/Loading'
import { excerpt, safeExternalUrl } from '../lib/utils'

const spring = { type: 'spring', stiffness: 260, damping: 22 }

export default function Portfolio() {
  const { portfolio, loading, error } = usePortfolio()
  const { settings } = useSettings()

  useSEO({
    title: `Portfolio — ${settings.site_name}`,
    description: 'Writing portfolio, experience, skills, education and certifications.',
  })

  const bio = excerpt(settings.about?.content, 300) || settings.tagline

  if (loading) return <PageLoader label="Loading portfolio…" />

  if (error) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="font-display text-5xl">Portfolio</h1>
        <p className="mt-4 text-ink/65">Could not load portfolio content. {error}</p>
      </section>
    )
  }

  const { highlights, experiences, skills, education, certifications, travel, clips, song } = portfolio

  return (
    <>
      {/* INTRO */}
      <section className="mx-auto max-w-6xl px-6 pb-12 pt-16 md:pt-20">
        <Eyebrow>The work behind the words</Eyebrow>
        <h1 className="mt-4 font-display text-5xl font-medium leading-[1.02] tracking-tight md:text-7xl">Portfolio</h1>
        <div className="mt-6 h-px w-14 bg-royal/60" aria-hidden="true" />
        <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-charcoal/75">{bio}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <ArrowButton to="/about">More about me</ArrowButton>
          {settings.contact?.email && (
            <ArrowButton href={`mailto:${settings.contact.email}`} variant="outline">
              Get in touch
            </ArrowButton>
          )}
        </div>
      </section>

      {/* HIGHLIGHTS */}
      {highlights.length > 0 && (
        <section className="mx-auto grid max-w-6xl gap-6 px-6 py-10 md:grid-cols-2">
          {highlights.map((h, i) => (
            <Reveal key={h.id} delay={i * 0.08}>
              <motion.div
                whileHover={{ y: -4 }}
                transition={spring}
                className="h-full border border-ink/10 bg-sand p-8"
              >
                <p className="font-display text-6xl text-accent">{h.value}</p>
                <p className="mt-2 text-xs uppercase tracking-widest text-ink/70">{h.label}</p>
              </motion.div>
            </Reveal>
          ))}
        </section>
      )}

      {/* EXPERIENCE */}
      {experiences.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-16">
          <SectionTitle kicker="Where I have written" title="Experience" />
          <div className="space-y-6">
            {experiences.map((job) => {
              const points = Array.isArray(job.points) ? job.points : []
              return (
                <Reveal key={job.id}>
                  <div className="grid gap-4 border border-ink/15 bg-white p-6 transition-shadow hover:shadow-[0_18px_50px_-30px_rgba(10,31,68,0.4)] md:grid-cols-4">
                    <p className="text-xs uppercase tracking-widest text-accent">{job.dates}</p>
                    <div className="md:col-span-3">
                      <h3 className="font-display text-2xl">{job.org}</h3>
                      <p className="text-ink/60">{job.role}</p>
                      {points.length > 0 && (
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink/80">
                          {points.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </section>
      )}

      {/* SKILLS */}
      {skills.length > 0 && (
        <section className="bg-sand py-16">
          <div className="mx-auto max-w-6xl px-6">
            <SectionTitle kicker="What I bring" title="Skills" />
            <div className="flex flex-wrap justify-center gap-3">
              {skills.map((s) => (
                <motion.span
                  key={s.id}
                  whileHover={{ y: -2 }}
                  transition={spring}
                  className="border border-ink/15 bg-paper px-5 py-2 text-sm"
                >
                  {s.name}
                </motion.span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* EDUCATION & CERTIFICATIONS */}
      {(education.length > 0 || certifications.length > 0) && (
        <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2">
          {education.length > 0 && (
            <div>
              <h2 className="font-display text-4xl uppercase tracking-wide">Education</h2>
              <div className="mt-6 space-y-6">
                {education.map((e) => (
                  <div key={e.id}>
                    <h3 className="font-display text-2xl leading-tight">{e.school}</h3>
                    <p className="text-ink/60">{e.detail}</p>
                    <p className="mt-1 text-xs uppercase tracking-widest text-accent">{e.dates}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications.length > 0 && (
            <div>
              <h2 className="font-display text-4xl uppercase tracking-wide">Certifications</h2>
              <ul className="mt-6 space-y-4">
                {certifications.map((c) => (
                  <li key={c.id} className="border-l-2 border-accent pl-4">
                    <p className="font-medium">{c.title}</p>
                    <p className="mt-0.5 text-sm text-ink/60">
                      {[c.issuer, c.date].filter(Boolean).join(' · ')}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* PUBLISHED CLIPS */}
      {clips.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 py-16">
          <SectionTitle kicker="Byline showcase" title="Published Clips" />
          <div className="grid gap-6 md:grid-cols-2">
            {clips.map((clip, i) => {
              const clipUrl = safeExternalUrl(clip.url)
              const Wrapper = clipUrl ? 'a' : 'div'
              const wrapperProps = clipUrl
                ? { href: clipUrl, target: '_blank', rel: 'noreferrer noopener' }
                : {}
              return (
              <Reveal key={clip.id} delay={(i % 2) * 0.08}>
                <Wrapper
                  {...wrapperProps}
                  className="group flex h-full flex-col border border-navy/15 bg-paper p-6 transition-colors hover:border-royal/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-blue">
                    <span>{[clip.publication, clip.published_date].filter(Boolean).join(' · ')}</span>
                    {clip.views_badge && (
                      <span className="border border-royal/30 px-2 py-0.5 text-royal">
                        {clip.views_badge}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-2xl leading-snug text-navy transition-colors group-hover:text-royal">
                    {clip.title}
                  </h3>
                  {clip.excerpt && (
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-charcoal/70">
                      {clip.excerpt}
                    </p>
                  )}
                  {clipUrl && (
                    <span className="mt-auto pt-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-royal">
                      Read on {clip.publication || 'publisher site'} ↗
                    </span>
                  )}
                </Wrapper>
              </Reveal>
              )
            })}
          </div>
        </section>
      )}

      {/* SONG OF THE WEEK */}
      {song && (
        <section id="song" className="bg-ink py-20 text-paper">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-12 px-6 md:flex-row">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 14, ease: 'linear' }}
              className="flex h-56 w-56 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent via-ink to-accent ring-8 ring-paper/10"
            >
              {song.cover_url ? (
                <img
                  src={song.cover_url}
                  alt={song.title}
                  className="h-36 w-36 rounded-full object-cover"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-paper" />
              )}
            </motion.div>

            <Reveal>
              <p className="font-display text-lg italic text-accent">Song of the Week</p>
              <h2 className="mt-2 font-display text-5xl leading-tight">{song.title}</h2>
              {song.artist && <p className="mt-2 text-paper/60">{song.artist}</p>}
              {song.why && <p className="mt-5 max-w-md text-sm leading-relaxed text-paper/70">{song.why}</p>}
              {safeExternalUrl(song.listen_url) && (
                <motion.a
                  href={safeExternalUrl(song.listen_url)}
                  target="_blank"
                  rel="noreferrer noopener"
                  whileHover={{ scale: 1.04 }}
                  transition={spring}
                  className="mt-8 inline-block border border-accent px-6 py-3 text-xs uppercase tracking-widest text-accent transition-colors hover:bg-accent hover:text-paper"
                >
                  Listen ↗
                </motion.a>
              )}
            </Reveal>
          </div>
        </section>
      )}

      {/* TRAVEL */}
      {travel.length > 0 && (
        <section id="travel" className="mx-auto max-w-6xl px-6 py-20">
          <SectionTitle kicker="Pocket full of places" title="Travel Dump" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {travel.map((place, i) => (
              <Reveal key={place.id} delay={(i % 4) * 0.08}>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={spring}
                  className="relative flex aspect-square items-end overflow-hidden bg-gradient-to-br from-sand to-accent/70 p-4"
                >
                  {place.image_url && (
                    <img
                      src={place.image_url}
                      alt={place.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  )}
                  <div className="relative z-10 w-full bg-ink/55 p-3 text-paper backdrop-blur-sm">
                    <p className="font-display text-xl leading-tight">{place.name}</p>
                    {place.visited_on && (
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.16em] text-mist/85">
                        {place.visited_on}
                      </p>
                    )}
                    {place.caption && <p className="mt-1 text-xs text-paper/80">{place.caption}</p>}
                    {!place.caption && place.story && (
                      <p className="mt-1 line-clamp-2 text-xs text-paper/80">{place.story}</p>
                    )}
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {highlights.length === 0 && experiences.length === 0 && skills.length === 0 && (
        <section className="mx-auto max-w-3xl px-6 py-16 text-center">
          <p className="text-ink/60">
            Portfolio content will appear here once added from the admin panel.
          </p>
        </section>
      )}
    </>
  )
}
