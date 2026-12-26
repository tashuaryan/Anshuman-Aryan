import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { useArticles } from '../hooks/useArticles'
import { usePortfolio } from '../hooks/usePortfolio'
import { useSettings } from '../hooks/useSettings'
import { useSEO } from '../hooks/useSEO'
import { supabase } from '../lib/supabase'
import { getEditorial } from '../lib/editorial'
import { demoArticles } from '../lib/demoArticles'
import Reveal from '../components/Reveal'
import Icon from '../components/Icons'
import Newspaper from '../components/editorial/Newspaper'
import { ArrowButton, Eyebrow, Monogram, SectionHead, TextLink } from '../components/editorial/EditorialUI'

const DESK_IMAGE = '/images/writing-desk.jpg'
const ALT_DESK_IMAGE = '/images/desk-alt.jpg'
const PORTRAIT_IMAGE = '/images/portrait.jpg'

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { settings } = useSettings()
  const { articles, loading, error } = useArticles()
  const { portfolio } = usePortfolio()
  const ed = getEditorial(settings)
  const [email, setEmail] = useState('')
  const [subscribeState, setSubscribeState] = useState({ status: '', message: '' })
  const demoParam = searchParams.get('demo')
  const autoDemo =
    import.meta.env.DEV && !loading && articles.length < 7 && demoParam !== '0'
  const demoMode = demoParam === '1' || autoDemo
  const newspaperArticles = demoMode ? demoArticles : articles

  function toggleDemoMode() {
    const next = new URLSearchParams(searchParams)
    if (demoMode) next.set('demo', '0')
    else next.set('demo', '1')
    setSearchParams(next, { replace: true })
  }

  useSEO({
    title: settings.seo?.title || `${settings.site_name} — Writer`,
    description: settings.seo?.description,
    image: settings.seo?.og_image,
  })

  const hero = settings.hero || {}
  const about = settings.about || {}
  const contact = settings.contact || {}
  const aboutHtml = DOMPurify.sanitize(about.content || '')

  async function subscribe(e) {
    e.preventDefault()
    const value = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setSubscribeState({ status: 'error', message: 'Please enter a valid email address.' })
      return
    }
    const { error: err } = await supabaseSubscribe(value)
    if (err && err.code !== '23505') {
      setSubscribeState({
        status: 'error',
        message: 'Could not save your address just now. Please try again shortly.',
      })
      return
    }
    setEmail('')
    setSubscribeState({
      status: 'success',
      message: err?.code === '23505'
        ? 'You are already on the list — thank you.'
        : 'Thank you — you are on the list.',
    })
  }

  return (
    <>
      {/* 2. HERO */}
      <section className="relative overflow-hidden bg-paper">
        <div className="absolute inset-0">
          <img
            src={hero.image_url || DESK_IMAGE}
            alt=""
            className="h-full w-full object-cover object-center md:object-right"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-paper via-paper/95 to-paper/25 md:via-paper/90 md:to-paper/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-paper/70 via-transparent to-paper/30" />

        <div className="relative mx-auto grid min-h-[78vh] max-w-7xl items-center gap-10 px-5 py-16 sm:px-6 md:min-h-[84vh] md:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <div className="max-w-2xl">
            <Reveal>
              <Eyebrow>{ed.hero.eyebrow}</Eyebrow>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-5 font-display text-4xl font-medium leading-[1.03] tracking-tight text-navy sm:mt-6 sm:text-6xl lg:text-[5.2rem]">
                {ed.hero.headline}
                <svg
                  viewBox="0 0 340 18"
                  fill="none"
                  className="mt-2 h-4 w-56 text-royal sm:h-5 sm:w-72"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 12C68 4 168 3 336 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M28 16C110 10 216 8 310 14"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                </svg>
              </h1>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.24em] text-slate-blue">
                {hero.kicker || ed.hero.role}
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="mt-5 max-w-lg text-base leading-[1.8] text-charcoal/80 sm:text-[17px]">
                {ed.hero.intro}
              </p>
            </Reveal>
            <Reveal delay={0.26}>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <ArrowButton to={hero.cta_link || ed.hero.cta_link}>
                  {hero.cta_label || ed.hero.cta_label}
                </ArrowButton>
                <TextLink to="/about">More about me</TextLink>
              </div>
            </Reveal>
          </div>

          <div className="flex justify-start lg:justify-end">
            <Reveal delay={0.3}>
              <figure className="max-w-sm border-l border-royal/50 pl-7 backdrop-blur-[2px]">
                <span className="font-display text-5xl leading-none text-royal/70" aria-hidden="true">
                  “
                </span>
                <blockquote className="mt-1 font-display text-2xl italic leading-[1.35] text-navy sm:text-[1.75rem]">
                  {ed.hero.quote}
                </blockquote>
                <figcaption className="mt-5 font-script text-3xl text-royal">
                  {ed.hero.signature}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. ABOUT */}
      <section id="about" className="border-t border-navy/10 bg-paper py-24 md:py-28">
        <div className="mx-auto grid max-w-7xl items-start gap-14 px-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div className="relative mx-auto max-w-sm lg:mx-0">
              <div className="absolute -bottom-4 -left-4 h-full w-full border border-royal/35" aria-hidden="true" />
              <img
                src={about.image_url || PORTRAIT_IMAGE}
                alt={settings.site_name || 'Anshuman Aryan'}
                loading="lazy"
                className="relative aspect-[4/5] w-full object-cover"
              />
              <p className="relative mt-5 text-[10px] font-semibold uppercase tracking-[0.26em] text-slate-blue">
                {settings.site_name || 'Anshuman Aryan'} · Writer
              </p>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <SectionHead eyebrow={ed.about.eyebrow} title={ed.about.heading} />
            </Reveal>
            <Reveal delay={0.08}>
              {aboutHtml ? (
                <div
                  className="article-content mt-7 max-w-2xl text-[15.5px] leading-[1.85] text-charcoal/80"
                  dangerouslySetInnerHTML={{ __html: aboutHtml }}
                />
              ) : (
                <p className="mt-7 max-w-2xl text-[15.5px] leading-[1.85] text-charcoal/80">
                  {settings.tagline}
                </p>
              )}
              <div className="mt-7">
                <TextLink to="/about">Read the full story</TextLink>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-x-8 gap-y-8 border-t border-navy/15 pt-10 sm:grid-cols-2">
              {ed.about.strengths.map((item, i) => (
                <Reveal key={item.title} delay={i * 0.06}>
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-royal/35 text-royal">
                      <Icon name={item.icon} size={20} />
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-navy">{item.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-charcoal/70">{item.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. PILLARS */}
      <section className="border-y border-navy/10 bg-mist/60 py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHead eyebrow={ed.pillars.eyebrow} title={ed.pillars.heading} align="center" />
          </Reveal>
          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {ed.pillars.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.07}>
                <div
                  className={`h-full px-5 text-center ${
                    i > 0 ? 'lg:border-l lg:border-navy/15' : ''
                  }`}
                >
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-royal/40 bg-paper text-royal">
                    <Icon name={item.icon || 'spark'} size={20} strokeWidth={1.35} />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-semibold tracking-wide text-navy">
                    {item.title}
                  </h3>
                  <div className="mx-auto mt-3 h-px w-8 bg-royal/50" aria-hidden="true" />
                  <p className="mx-auto mt-4 max-w-[15rem] text-sm leading-relaxed text-charcoal/70">
                    {item.text}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. SERVICES */}
      <section className="bg-paper py-24 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[0.75fr_1.25fr]">
          <Reveal>
            <SectionHead eyebrow={ed.services.eyebrow} title={ed.services.heading} className="lg:sticky lg:top-28" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-charcoal/65">
              From a single headline to an entire editorial calendar, each piece is shaped with the
              same care for accuracy, voice and the reader on the other side.
            </p>
          </Reveal>
          <div className="grid gap-7 sm:grid-cols-2">
            {ed.services.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.07}>
                <div className="group relative h-full border border-navy/15 bg-paper px-7 pb-8 pt-12 transition-colors duration-300 hover:border-royal/50 hover:bg-mist/30">
                  <span className="absolute -top-6 left-7 flex h-12 w-12 items-center justify-center rounded-full border border-royal/40 bg-paper text-royal transition-colors duration-300 group-hover:border-royal group-hover:bg-royal group-hover:text-paper">
                    <Icon name={item.icon} size={22} />
                  </span>
                  <h3 className="font-display text-2xl font-semibold text-navy">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal/70">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. SELECTED WORK */}
      <section className="bg-navy py-24 text-paper md:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[0.75fr_1.25fr]">
          <Reveal>
            <Eyebrow className="text-mist/75">{ed.work.eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-paper sm:text-5xl lg:text-[3.4rem]">
              {ed.work.heading}
            </h2>
            <div className="mt-6 h-px w-14 bg-mist/50" aria-hidden="true" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-paper/65">
              A selection of the beats, formats and collaborations that have shaped the work.
            </p>
            <div className="mt-8">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-3 border-b border-paper/35 pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-paper transition-colors hover:border-paper"
              >
                View full portfolio <Icon name="arrowRight" size={15} />
              </Link>
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-3">
            {ed.work.items.map((item, i) => (
              <Reveal key={item.title} delay={i * 0.08}>
                <Link to={item.link} className="group block h-full">
                  <div className="overflow-hidden border border-paper/15 bg-white/5">
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-mist/70">
                    {item.label}
                  </p>
                  <h3 className="mt-2 font-display text-2xl font-medium text-paper transition-colors group-hover:text-mist">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-paper/60">{item.text}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/80 transition-transform duration-300 group-hover:translate-x-1">
                    Explore <Icon name="arrowRight" size={14} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. PROCESS */}
      <section className="border-b border-navy/10 bg-paper py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHead eyebrow={ed.process.eyebrow} title={ed.process.heading} align="center" />
          </Reveal>
          <div className="mt-14 grid gap-4 md:grid-cols-5 md:gap-0">
            {ed.process.steps.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.06}>
                <div
                  className={`relative h-full border border-navy/15 px-5 py-7 md:px-4 ${
                    i < ed.process.steps.length - 1 ? 'md:border-r-0' : ''
                  }`}
                >
                  <span className="font-display text-3xl text-royal/80">0{i + 1}</span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-navy">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-charcoal/70">{step.text}</p>
                  {i < ed.process.steps.length - 1 && (
                    <span
                      className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-royal md:flex"
                      aria-hidden="true"
                    >
                      <Icon name="arrowRight" size={14} />
                    </span>
                  )}
                  {i < ed.process.steps.length - 1 && (
                    <span className="mt-4 flex text-royal md:hidden" aria-hidden="true">
                      <Icon name="arrowRight" size={16} className="rotate-90" />
                    </span>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 8. ARTICLES — BLACK & WHITE WEEKLY NEWSPAPER */}
      <Newspaper
        articles={newspaperArticles}
        siteName={settings.site_name}
        loading={demoMode ? false : loading}
        error={demoMode ? null : error}
        demoMode={demoMode}
        onToggleDemo={toggleDemoMode}
      />

      {/* 8B. TRAVEL DUMP & SONG OF THE WEEK */}
      <section id="life" className="border-b border-navy/10 bg-paper py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHead eyebrow="Off the desk" title="Travel dump & Song of the week" />
              <TextLink to="/portfolio">Open full portfolio</TextLink>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            {/* Travel dump */}
            <Reveal>
              <div className="h-full border border-navy/15 bg-mist/40 p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <Eyebrow>Travel dump</Eyebrow>
                    <h3 className="mt-2 font-display text-2xl font-medium text-navy sm:text-3xl">
                      Places worth remembering
                    </h3>
                  </div>
                  <Link
                    to="/portfolio"
                    className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/70 transition-colors hover:text-navy"
                  >
                    See all →
                  </Link>
                </div>

                {portfolio.travel.length > 0 ? (
                  <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-4">
                    {portfolio.travel.slice(0, 4).map((place) => (
                      <Link
                        key={place.id}
                        to="/portfolio"
                        className="group relative flex aspect-square items-end overflow-hidden border border-navy/15 bg-navy/90"
                      >
                        {place.image_url && (
                          <img
                            src={place.image_url}
                            alt={place.name}
                            loading="lazy"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                        <div className="relative z-10 w-full bg-gradient-to-t from-navy/90 via-navy/55 to-transparent p-3 pt-8 text-paper">
                          <p className="font-display text-lg leading-tight sm:text-xl">{place.name}</p>
                          {(place.visited_on || place.caption) && (
                            <p className="mt-0.5 line-clamp-1 text-[11px] text-paper/80">
                              {place.visited_on || place.caption}
                            </p>
                          )}
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 border border-dashed border-navy/20 bg-paper px-5 py-12 text-center">
                    <p className="font-display text-2xl text-navy">New dispatches coming soon</p>
                    <p className="mt-2 text-sm text-charcoal/65">
                      Add travel photos, places and short notes anytime from Admin → Portfolio → Travel.
                    </p>
                  </div>
                )}
              </div>
            </Reveal>

            {/* Song of the week */}
            <Reveal delay={0.08}>
              <div className="admin-sidebar-ombre flex h-full flex-col justify-between border border-navy/20 p-6 text-paper sm:p-8">
                <div>
                  <Eyebrow className="text-mist/75">Weekly recommendation</Eyebrow>
                  <h3 className="mt-2 font-display text-3xl font-medium text-paper sm:text-4xl">
                    Song of the week
                  </h3>
                  <div className="mt-5 h-px w-12 bg-paper/40" aria-hidden="true" />
                </div>

                {portfolio.song ? (
                  <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center lg:flex-col lg:items-start">
                    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full border border-paper/30 bg-paper/10 p-2 sm:h-36 sm:w-36">
                      {portfolio.song.cover_url ? (
                        <img
                          src={portfolio.song.cover_url}
                          alt={portfolio.song.title}
                          loading="lazy"
                          className="h-full w-full rounded-full object-cover"
                        />
                      ) : (
                        <Icon name="music" size={34} strokeWidth={1.3} className="text-paper/80" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-3xl leading-tight text-paper">
                        {portfolio.song.title}
                      </p>
                      {portfolio.song.artist && (
                        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-mist/80">
                          {portfolio.song.artist}
                        </p>
                      )}
                      {portfolio.song.why && (
                        <p className="mt-4 text-sm leading-relaxed text-paper/75">
                          {portfolio.song.why}
                        </p>
                      )}
                      {portfolio.song.listen_url && /^https?:\/\//i.test(portfolio.song.listen_url) && (
                        <a
                          href={portfolio.song.listen_url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="mt-6 inline-flex items-center gap-2 border border-paper bg-paper px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:bg-transparent hover:text-paper"
                        >
                          Listen now <Icon name="arrowUpRight" size={14} />
                        </a>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mt-8 border border-dashed border-paper/25 p-6 text-paper/80">
                    <Icon name="music" size={26} strokeWidth={1.3} className="opacity-75" />
                    <p className="mt-4 font-display text-2xl text-paper">Pick a track for this week</p>
                    <p className="mt-2 text-sm leading-relaxed text-paper/70">
                      Update the Song of the Week anytime from Admin → Portfolio → Song of the Week.
                    </p>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 9. TESTIMONIALS */}
      <section className="bg-paper py-24 md:py-28">
        <div className="mx-auto max-w-7xl px-6">
          <Reveal>
            <SectionHead eyebrow={ed.testimonials.eyebrow} title={ed.testimonials.heading} align="center" />
          </Reveal>
          <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
            {ed.testimonials.items.map((item, i) => (
              <Reveal key={item.name} delay={i * 0.08}>
                <figure
                  className={`h-full px-2 text-center md:px-7 ${
                    i > 0 ? 'md:border-l md:border-navy/15' : ''
                  }`}
                >
                  <div className="font-display text-7xl leading-none text-royal" aria-hidden="true">
                    “
                  </div>
                  <blockquote className="mt-2 font-display text-xl italic leading-[1.5] text-navy sm:text-[1.4rem]">
                    {item.quote}
                  </blockquote>
                  <figcaption className="mt-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-navy">
                      {item.name}
                    </p>
                    <p className="mt-1 text-xs text-charcoal/55">{item.role}</p>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. NEWSLETTER */}
      <section className="bg-slate-blue py-16 text-paper md:py-20">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-6 md:flex-row md:justify-between">
          <Reveal className="flex items-center gap-6">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-paper/45 text-paper">
              <Icon name="mail" size={26} />
            </span>
            <div>
              <Eyebrow className="text-paper/75">{ed.newsletter.eyebrow}</Eyebrow>
              <h2 className="mt-2 font-display text-3xl font-medium text-paper sm:text-4xl">
                {ed.newsletter.heading}
              </h2>
              <p className="mt-2 max-w-md text-sm text-paper/80">{ed.newsletter.text}</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="w-full max-w-md">
            <form onSubmit={subscribe} className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="h-12 flex-1 border border-paper/45 bg-transparent px-4 text-sm text-paper placeholder:text-paper/60 focus:border-paper focus:outline-none"
              />
              <button
                type="submit"
                className="h-12 shrink-0 border border-paper bg-paper px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:bg-transparent hover:text-paper"
              >
                {ed.newsletter.button}
              </button>
            </form>
            {subscribeState.message && (
              <p
                className={`mt-2 text-xs ${
                  subscribeState.status === 'success' ? 'text-paper' : 'text-paper/90 underline'
                }`}
                role="status"
              >
                {subscribeState.message}
              </p>
            )}
          </Reveal>
        </div>
      </section>

      {/* 11. CONTACT */}
      <section id="contact" className="bg-paper py-24 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-[1.05fr_1fr_auto]">
          <Reveal>
            <div className="overflow-hidden border border-navy/15">
              <img
                src={ALT_DESK_IMAGE}
                alt="A quiet writing desk"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <Eyebrow>{ed.contact.eyebrow}</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-medium leading-[1.08] text-navy sm:text-5xl">
              {ed.contact.heading}
            </h2>
            <div className="mt-6 h-px w-14 bg-royal/60" aria-hidden="true" />
            <p className="mt-6 max-w-md text-sm leading-relaxed text-charcoal/70">
              {ed.contact.text}
            </p>
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="mt-5 inline-block border-b border-navy/30 pb-0.5 text-sm text-navy transition-colors hover:border-royal hover:text-royal"
              >
                {contact.email}
              </a>
            )}
            {contact.location && (
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-charcoal/55">
                {contact.location}
              </p>
            )}
            <div className="mt-8">
              <ArrowButton href={contact.email ? `mailto:${contact.email}` : '/about'}>
                {ed.contact.button}
              </ArrowButton>
            </div>
          </Reveal>

          <Reveal delay={0.14}>
            <div className="flex justify-center lg:justify-end">
              <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-royal/45 p-2.5">
                <Monogram
                  name={settings.site_name || 'Anshuman Aryan'}
                  className="h-full w-full border-royal/25"
                />
                <span className="absolute -bottom-2 rounded-full bg-paper px-3 text-[9px] font-semibold uppercase tracking-[0.24em] text-slate-blue">
                  Est. 2026
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

async function supabaseSubscribe(email) {
  const { error } = await supabase.from('newsletter_subscribers').insert({ email })
  return { error }
}
