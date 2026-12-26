import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { useArticles } from '../hooks/useArticles'
import { useSettings } from '../hooks/useSettings'
import { useCategories } from '../hooks/useCategories'
import { useSEO } from '../hooks/useSEO'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import ArticleCard from '../components/ArticleCard'
import Slider from '../components/Slider'
import { PageLoader } from '../components/Loading'

export default function Home() {
  const { settings } = useSettings()
  const { categories } = useCategories()
  const { articles, loading, error } = useArticles({ limit: 30 })

  useSEO({
    title: settings.seo?.title || `${settings.site_name} — Writer`,
    description: settings.seo?.description,
    image: settings.seo?.og_image,
  })

  const hero = settings.hero || {}
  const featured = articles.filter((a) => a.featured)
  const slideSource = (featured.length > 0 ? featured : articles).slice(0, 5)
  const slideIds = slideSource.map((a) => a.id)
  const latest = articles.filter((a) => !slideIds.includes(a.id)).slice(0, 6)

  const sections = categories
    .map((cat) => ({
      category: cat,
      items: articles.filter((a) => a.category === cat.slug).slice(0, 3),
    }))
    .filter((s) => s.items.length > 0)

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink text-paper">
        {hero.image_url && (
          <img
            src={hero.image_url}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink/95 to-accent/40" />
        <div className="relative mx-auto flex min-h-[72vh] max-w-6xl flex-col justify-center px-6 py-24">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs uppercase tracking-[0.3em] text-paper/60"
          >
            {hero.kicker}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1 }}
            className="mt-5 max-w-4xl font-display text-5xl font-medium leading-[0.95] tracking-tight sm:text-6xl md:text-8xl"
          >
            {hero.title || settings.site_name}
          </motion.h1>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 64 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-8 h-px bg-accent"
          />
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-7 max-w-xl font-display text-2xl italic leading-relaxed text-paper/75 md:text-3xl"
          >
            {hero.subtitle || settings.tagline}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              to={hero.cta_link || '/sports'}
              className="bg-paper px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-accent hover:text-paper"
            >
              {hero.cta_label || 'Read the latest'}
            </Link>
            <Link
              to="/portfolio"
              className="border border-paper/35 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-paper transition-colors hover:border-accent hover:text-accent"
            >
              View portfolio
            </Link>
          </motion.div>
        </div>
      </section>

      {/* FEATURED */}
      {!loading && !error && slideSource.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pt-20">
          <SectionTitle kicker="Editor's picks" title="Featured Stories" />
          <Slider slides={slideSource} />
        </section>
      )}

      {/* LATEST */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <SectionTitle kicker="Fresh off the keyboard" title="Latest Posts" />

        {loading && <PageLoader label="Loading stories…" />}
        {error && (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Could not load articles right now. {error}
          </div>
        )}
        {!loading && !error && articles.length === 0 && (
          <p className="text-center text-ink/60">No stories published yet. Check back soon.</p>
        )}

        {latest.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) * 0.08}>
                <ArticleCard article={a} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* CATEGORY SECTIONS */}
      {sections.map(({ category, items }, idx) => (
        <section key={category.id} className={idx % 2 === 0 ? 'bg-sand py-20' : 'py-20'}>
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-display text-lg italic text-accent">{category.kicker}</p>
                <h2 className="mt-1 font-display text-5xl uppercase tracking-wide">{category.name}</h2>
              </div>
              <Link
                to={`/category/${category.slug}`}
                className="text-xs uppercase tracking-[0.2em] text-ink/70 transition-colors hover:text-accent"
              >
                View all {category.name} →
              </Link>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((a, i) => (
                <Reveal key={a.id} delay={i * 0.08}>
                  <ArticleCard article={a} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ))}

      {/* ABOUT CTA */}
      <section className="bg-ink py-20 text-paper">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 px-6 md:flex-row md:items-center">
          <div>
            <p className="font-display text-lg italic text-accent">{settings.about?.kicker}</p>
            <h2 className="mt-2 font-display text-4xl leading-tight md:text-5xl">
              {settings.about?.title}
            </h2>
            <p className="mt-3 max-w-xl text-paper/65">
              Sports media, SEO and stories that connect with readers.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/about"
              className="bg-paper px-6 py-3 text-xs uppercase tracking-[0.2em] text-ink transition-colors hover:bg-accent hover:text-paper"
            >
              About me
            </Link>
            <Link
              to="/portfolio"
              className="border border-paper/30 px-6 py-3 text-xs uppercase tracking-[0.2em] text-paper transition-colors hover:border-accent hover:text-accent"
            >
              Portfolio
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
