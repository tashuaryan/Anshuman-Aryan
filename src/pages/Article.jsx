import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../hooks/useSettings'
import { useArticles } from '../hooks/useArticles'
import { useSEO } from '../hooks/useSEO'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../lib/utils'
import ArticleCard from '../components/ArticleCard'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import { Eyebrow } from '../components/editorial/EditorialUI'
import { PageLoader } from '../components/Loading'

function ReadingProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement
      const total = doc.scrollHeight - doc.clientHeight
      setProgress(total > 0 ? Math.min(100, Math.max(0, (doc.scrollTop / total) * 100)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="fixed left-0 top-0 z-[60] h-1 w-full bg-transparent" aria-hidden="true">
      <div className="h-full bg-royal transition-[width] duration-150" style={{ width: `${progress}%` }} />
    </div>
  )
}

export default function Article() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const isPreviewRequest = searchParams.get('preview') === '1'
  const { isAdmin } = useAuth()
  const { settings } = useSettings()
  const toast = useToast()

  const [state, setState] = useState({ slug: null, article: null, error: null })
  const loading = state.slug !== slug
  const article = loading ? null : state.article
  const error = loading ? null : state.error

  useEffect(() => {
    let cancelled = false

    async function load() {
      const { data, error: err } = await supabase
        .from('articles')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()
      if (cancelled) return
      setState({
        slug,
        article: err ? null : data,
        error: err ? err.message : null,
      })
      if (data && data.published && !isPreviewRequest) {
        supabase.rpc('increment_view_count', { article_slug: slug }).then(() => {})
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [slug, isPreviewRequest])

  const canView = article && (article.published || (isPreviewRequest && isAdmin))
  const { articles: related } = useArticles({
    category: canView ? article.category : undefined,
    excludeIds: canView ? [article.id] : [],
    limit: 3,
  })

  const pageUrl = typeof window !== 'undefined' ? window.location.href : ''
  const shareText = canView ? encodeURIComponent(`${article.title} — ${pageUrl}`) : ''
  const shareUrl = encodeURIComponent(pageUrl)

  useSEO({
    title: canView
      ? `${article.seo_title || article.title} — ${settings.site_name}`
      : `Article not found — ${settings.site_name}`,
    description: canView ? article.seo_description || article.summary : undefined,
    image: canView ? article.image_url : undefined,
    type: 'article',
    url: pageUrl,
  })

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast.success('Link copied to clipboard')
    } catch {
      toast.error('Could not copy link')
    }
  }

  if (loading) return <PageLoader label="Loading article…" />

  if (error) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24">
        <h1 className="font-display text-5xl">Something went wrong</h1>
        <p className="mt-4 text-ink/65">{error}</p>
        <Link to="/" className="mt-6 inline-block text-accent hover:underline">
          Back to home
        </Link>
      </section>
    )
  }

  if (!canView) {
    return (
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <Eyebrow>404</Eyebrow>
        <h1 className="mt-4 font-display text-5xl text-navy">Article not found</h1>
        <p className="mt-4 text-charcoal/60">This story may have been moved or is not published yet.</p>
        <Link to="/" className="mt-6 inline-block border-b border-royal pb-0.5 text-royal">
          Back to home
        </Link>
      </section>
    )
  }

  const date = formatDate(article.published_at, { long: true })
  const categoryLink = `/${article.category}`
  const cleanHtml = DOMPurify.sanitize(article.content || '')

  return (
    <>
      <ReadingProgress />
      <article className="mx-auto max-w-3xl px-6 py-14 md:py-20">
        {isPreviewRequest && isAdmin && !article.published && (
          <div className="mb-8 rounded-sm border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Preview mode — this article is not published yet.
          </div>
        )}

        <Link
          to={categoryLink}
          className="text-xs uppercase tracking-[0.2em] text-accent transition-colors hover:text-ink"
        >
          ← {article.subcategory || article.category}
        </Link>

        <h1 className="mt-6 font-display text-4xl font-medium leading-[1.05] sm:text-5xl md:text-6xl">
          {article.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-navy/15 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal/55">
          {date && <span>{date}</span>}
          {article.reading_minutes ? <span>· {article.reading_minutes} min read</span> : null}
          {article.view_count ? <span>· {article.view_count.toLocaleString('en-IN')} views</span> : null}
        </div>

        {article.image_url && (
          <figure className="mt-8">
            <img src={article.image_url} alt={article.title} className="w-full" />
          </figure>
        )}

        {article.summary && (
          <p className="mt-8 font-display text-2xl italic leading-relaxed text-ink/70">{article.summary}</p>
        )}

        <div className="article-content mt-8" dangerouslySetInnerHTML={{ __html: cleanHtml }} />

        {Array.isArray(article.tags) && article.tags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-sand px-3 py-1 text-xs uppercase tracking-widest text-ink/60"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-5">
          <span className="text-xs uppercase tracking-[0.2em] text-ink/50">Share this story</span>
          <div className="flex flex-wrap gap-2 text-xs uppercase tracking-widest">
            <a
              href={`https://twitter.com/intent/tweet?text=${shareText}`}
              target="_blank"
              rel="noreferrer noopener"
              className="border border-ink/15 px-3 py-2 transition-colors hover:border-accent hover:text-accent"
            >
              X / Twitter
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
              target="_blank"
              rel="noreferrer noopener"
              className="border border-ink/15 px-3 py-2 transition-colors hover:border-accent hover:text-accent"
            >
              Facebook
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
              target="_blank"
              rel="noreferrer noopener"
              className="border border-ink/15 px-3 py-2 transition-colors hover:border-accent hover:text-accent"
            >
              LinkedIn
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="border border-ink/15 px-3 py-2 transition-colors hover:border-accent hover:text-accent"
            >
              Copy link
            </button>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-sand py-20">
          <div className="mx-auto max-w-6xl px-6">
            <SectionTitle kicker="Continue reading" title="Related Stories" />
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a, i) => (
                <Reveal key={a.id} delay={i * 0.08}>
                  <ArticleCard article={a} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
