import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useArticles } from '../hooks/useArticles'
import { useCategories } from '../hooks/useCategories'
import { useSettings } from '../hooks/useSettings'
import { useSEO } from '../hooks/useSEO'
import Slider from '../components/Slider'
import ArticleCard from '../components/ArticleCard'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import { PageLoader } from '../components/Loading'

export default function Category({ slug: slugProp }) {
  const params = useParams()
  const slug = slugProp || params.slug
  const { categories, loading: catLoading } = useCategories()
  const { settings } = useSettings()
  const { articles, loading, error } = useArticles({ category: slug })
  const [subFilter, setSubFilter] = useState('')

  const category = categories.find((c) => c.slug === slug)

  useSEO({
    title: `${category?.name || 'Category'} — ${settings.site_name}`,
    description: category?.description || settings.seo?.description,
  })

  const filtered = useMemo(() => {
    if (!subFilter) return articles
    return articles.filter((a) => a.subcategory === subFilter)
  }, [articles, subFilter])

  const { slides, others } = useMemo(() => {
    const featured = filtered.filter((a) => a.featured)
    const source = (featured.length > 0 ? featured : filtered).slice(0, 5)
    const ids = source.map((a) => a.id)
    return {
      slides: source,
      others: filtered.filter((a) => !ids.includes(a.id)).slice(0, 12),
    }
  }, [filtered])

  const subcategories = category?.subcategories || []

  if (catLoading && !category) return <PageLoader />

  if (!category && !catLoading) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <p className="font-display text-lg italic text-accent">404</p>
        <h1 className="mt-2 font-display text-5xl">Category not found</h1>
        <Link to="/" className="mt-6 inline-block text-sm text-accent hover:underline">
          Back to home
        </Link>
      </section>
    )
  }

  return (
    <>
      <section className="border-b border-ink/10 bg-sand">
        <div className="mx-auto max-w-6xl px-6 pb-12 pt-16 md:pt-20">
          <p className="font-display text-xl italic text-accent">{category?.kicker}</p>
          <h1 className="mt-1 font-display text-6xl uppercase tracking-wide md:text-8xl">
            {category?.name}
          </h1>
          {category?.description && (
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink/65">{category.description}</p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12">
        {subcategories.length > 0 && (
          <div className="mb-10 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubFilter('')}
              className={
                'rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-colors ' +
                (!subFilter
                  ? 'border-accent bg-accent text-paper'
                  : 'border-ink/20 text-ink/70 hover:border-accent hover:text-accent')
              }
            >
              All
            </button>
            {subcategories.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubFilter(s.name)}
                className={
                  'rounded-full border px-4 py-1.5 text-xs uppercase tracking-widest transition-colors ' +
                  (subFilter === s.name
                    ? 'border-accent bg-accent text-paper'
                    : 'border-ink/20 text-ink/70 hover:border-accent hover:text-accent')
                }
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {loading && <PageLoader label="Loading stories…" />}
        {error && (
          <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Could not load articles. {error}
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <p className="rounded-sm border border-dashed border-ink/20 px-6 py-16 text-center text-ink/55">
            No stories here yet. Check back soon.
          </p>
        )}

        {slides.length > 0 && <Slider slides={slides} />}
      </section>

      {others.length > 0 && (
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-8">
          <SectionTitle kicker="Keep reading" title="More Stories" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) * 0.08}>
                <ArticleCard article={a} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
