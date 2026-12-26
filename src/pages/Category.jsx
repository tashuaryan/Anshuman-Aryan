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
import { Eyebrow } from '../components/editorial/EditorialUI'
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
        <Eyebrow>404</Eyebrow>
        <h1 className="mt-4 font-display text-5xl text-navy">Category not found</h1>
        <Link to="/" className="mt-6 inline-block border-b border-royal pb-0.5 text-sm text-royal">
          Back to home
        </Link>
      </section>
    )
  }

  const filterClass = (active) =>
    'border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ' +
    (active
      ? 'border-navy bg-navy text-paper'
      : 'border-navy/20 text-navy/70 hover:border-royal hover:text-royal')

  return (
    <>
      <section className="border-b border-navy/10 bg-mist/60">
        <div className="mx-auto max-w-7xl px-6 pb-14 pt-16 md:pb-16 md:pt-20">
          <Eyebrow>{category?.kicker || 'Editorial desk'}</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.02] tracking-tight text-navy md:text-7xl">
            {category?.name}
          </h1>
          <div className="mt-6 h-px w-14 bg-royal/60" aria-hidden="true" />
          {category?.description && (
            <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-charcoal/75">
              {category.description}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        {subcategories.length > 0 && (
          <div className="mb-10 flex flex-wrap gap-2">
            <button type="button" onClick={() => setSubFilter('')} className={filterClass(!subFilter)}>
              All
            </button>
            {subcategories.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubFilter(s.name)}
                className={filterClass(subFilter === s.name)}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}

        {loading && <PageLoader label="Loading stories…" />}
        {error && (
          <div className="border border-navy/20 bg-paper px-4 py-3 text-sm text-navy">
            Could not load articles. {error}
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <p className="border border-dashed border-navy/20 px-6 py-16 text-center text-charcoal/55">
            No stories here yet. Check back soon.
          </p>
        )}

        {slides.length > 0 && <Slider slides={slides} />}
      </section>

      {others.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-8">
          <SectionTitle kicker="Keep reading" title="More Stories" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((a, i) => (
              <Reveal key={a.id} delay={(i % 3) * 0.08}>
                <ArticleCard article={a} index={i} />
              </Reveal>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
