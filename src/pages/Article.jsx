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
import { demoArticles } from '../lib/demoArticles'
import ArticleCard from '../components/ArticleCard'
import Reveal from '../components/Reveal'
import SectionTitle from '../components/SectionTitle'
import { Eyebrow } from '../components/editorial/EditorialUI'
import BookmarkButton from '../components/BookmarkButton'
import ArticleConnectors from '../components/ArticleConnectors'
import Icon from '../components/Icons'
import { PageLoader } from '../components/Loading'

function readFontPref() {
  try {
    const value = localStorage.getItem('aa:reader-font-size')
    return value === 'sm' || value === 'lg' ? value : 'md'
  } catch {
    return 'md'
  }
}

function ReadingProgress({ totalMinutes }) {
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

  const remaining =
    totalMinutes && progress < 99
      ? Math.max(1, Math.ceil(totalMinutes * (1 - progress / 100)))
      : 0

  return (
    <>
      <div className="no-print fixed left-0 top-0 z-[60] h-1 w-full bg-transparent" aria-hidden="true">
        <div className="h-full bg-royal transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>
      {remaining > 0 && progress > 4 && (
        <div className="no-print pointer-events-none fixed bottom-5 left-5 z-40 hidden rounded-sm border border-navy/15 bg-paper/95 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/70 shadow-sm backdrop-blur sm:block">
          ~{remaining} min left
        </div>
      )}
    </>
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
  const [fontSize, setFontSize] = useState(() => readFontPref())
  const demoArticle = demoArticles.find((a) => a.slug === slug) || null
  const loading = !demoArticle && state.slug !== slug
  const article = demoArticle || (loading ? null : state.article)
  const error = demoArticle || loading ? null : state.error

  function changeFontSize(next) {
    setFontSize(next)
    try {
      localStorage.setItem('aa:reader-font-size', next)
    } catch {
      // ignore storage errors
    }
  }

  useEffect(() => {
    if (demoArticle) return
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
  }, [slug, isPreviewRequest, demoArticle])

  const canView = article && (article.published || (isPreviewRequest && isAdmin))
  const { articles: related } = useArticles({
    category: canView && !demoArticle ? article.category : undefined,
    excludeIds: canView && !demoArticle ? [article.id] : [],
    limit: 3,
    skip: !canView || Boolean(demoArticle),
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
  const categoryLink = `/category/${article.category}`
  const cleanHtml = DOMPurify.sanitize(article.content || '')
  const bodySizeClass =
    fontSize === 'sm'
      ? '!text-[0.95rem] !leading-[1.75]'
      : fontSize === 'lg'
        ? '!text-[1.22rem] !leading-[1.9]'
        : ''

  return (
    <>
      <ReadingProgress totalMinutes={article.reading_minutes} />
      <article className="print-article mx-auto max-w-3xl px-6 py-14 md:py-20">
        {article.is_demo && (
          <div className="no-print mb-8 rounded-sm border border-navy/20 bg-mist/60 px-4 py-3 text-sm text-navy">
            Demo preview article —{' '}
            <Link to="/?demo=1#articles" className="underline underline-offset-4">
              back to the weekly demo edition
            </Link>
            .
          </div>
        )}
        {isPreviewRequest && isAdmin && !article.published && (
          <div className="no-print mb-8 rounded-sm border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Preview mode — this article is not published yet.
          </div>
        )}

        <Link
          to={categoryLink}
          className="no-print text-xs uppercase tracking-[0.2em] text-accent transition-colors hover:text-ink"
        >
          ← {article.subcategory || article.category}
        </Link>

        <h1 className="mt-6 font-display text-4xl font-medium leading-[1.05] sm:text-5xl md:text-6xl">
          {article.title}
        </h1>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-navy/15 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal/55">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>By {article.author_name || settings.site_name || 'Anshuman Aryan'}</span>
            {date && <span>· {date}</span>}
            {article.reading_minutes ? <span>· {article.reading_minutes} min read</span> : null}
            {article.view_count ? <span>· {article.view_count.toLocaleString('en-IN')} views</span> : null}
          </div>
          <div className="no-print flex items-center gap-3">
            <div className="inline-flex items-center border border-navy/20" role="group" aria-label="Text size">
              {['sm', 'md', 'lg'].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => changeFontSize(sz)}
                  aria-pressed={fontSize === sz}
                  className={`px-2 py-1 text-[9px] font-bold uppercase ${
                    fontSize === sz ? 'bg-navy text-paper' : 'text-navy/65 hover:bg-mist'
                  }`}
                >
                  {sz === 'sm' ? 'S' : sz === 'lg' ? 'L' : 'M'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-navy/70 transition-colors hover:text-royal"
            >
              <Icon name="printer" size={14} strokeWidth={1.6} /> Print
            </button>
          </div>
        </div>

        {article.audio_url && (
          <div className="no-print mt-8 border border-navy/15 bg-mist/60 px-5 py-4">
            <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-navy">
              <Icon name="headphones" size={14} strokeWidth={1.6} /> Listen to this article
            </p>
            <audio controls preload="none" src={article.audio_url} className="w-full" />
          </div>
        )}

        {article.image_url && (
          <figure className="mt-8">
            <img src={article.image_url} alt={article.title} className="w-full" />
          </figure>
        )}

        {article.summary && (
          <p className="mt-8 font-display text-2xl italic leading-relaxed text-ink/70">{article.summary}</p>
        )}

        <div className={`article-content mt-8 ${bodySizeClass}`} dangerouslySetInnerHTML={{ __html: cleanHtml }} />

        <ArticleConnectors links={article.social_links} className="mt-10" />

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

        <div className="no-print mt-12 flex flex-wrap items-center justify-between gap-4 border-y border-ink/10 py-5">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs uppercase tracking-[0.2em] text-ink/50">Share this story</span>
            {!article.is_demo && <BookmarkButton articleId={article.id} />}
          </div>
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
        <section className="no-print bg-sand py-20">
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
