import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { useReducedMotion } from 'motion/react'
import { supabase } from '../../lib/supabase'
import { formatDate } from '../../lib/utils'
import { useCategories } from '../../hooks/useCategories'
import Icon from '../Icons'
import BookmarkButton from '../BookmarkButton'
import ArticleConnectors from '../ArticleConnectors'
import { Eyebrow, SectionHead } from './EditorialUI'

const PER_PAGE = 6
const FALLBACK_IMAGES = [
  '/images/work-manuscript.jpg',
  '/images/work-sports.jpg',
  '/images/work-screen.jpg',
  '/images/desk-alt.jpg',
]
function getEditionDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function chunkArticles(list) {
  const pages = []
  for (let i = 0; i < list.length; i += PER_PAGE) {
    pages.push(list.slice(i, i + PER_PAGE))
  }
  return pages
}

function imageFor(article, index) {
  return article.image_url || FALLBACK_IMAGES[index % FALLBACK_IMAGES.length]
}

function storyLabel(article) {
  return article.subcategory || article.category || 'Edition'
}

function getIssueNumber(totalArticles) {
  const count = Math.max(1, Number(totalArticles) || 1)
  return String(count).padStart(2, '0')
}

function readFontPref() {
  try {
    const value = localStorage.getItem('aa:reader-font-size')
    return value === 'sm' || value === 'lg' ? value : 'md'
  } catch {
    return 'md'
  }
}

function Masthead({ siteName, sectionLabel = 'All sections', issueNumber = '01', compact = false }) {
  const editionDate = useMemo(() => getEditionDate(), [])
  return (
    <header className={compact ? 'mb-6' : 'mb-8'}>
      <div className="np-rule-light flex flex-wrap items-center justify-between gap-2 pb-2 text-[9px] uppercase tracking-[0.22em]">
        <span>Vol. I · No. {issueNumber}</span>
        <span>{sectionLabel} · Weekly Edition</span>
        <span>{editionDate}</span>
      </div>
      <div className="py-4 text-center sm:py-5">
        <p className="text-[9px] uppercase tracking-[0.35em]">The written edition of</p>
        <h3 className={`np-masthead mt-1 uppercase ${compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-6xl md:text-7xl'}`}>
          {siteName || 'Anshuman Aryan'}
        </h3>
      </div>
      <div className="np-double-rule" />
      <div className="np-rule-light mt-1.5 flex flex-wrap items-center justify-between gap-2 pb-3 text-[9px] uppercase tracking-[0.22em]">
        <span>Dispatches &amp; essays from {sectionLabel}</span>
        <span>Price: A quiet moment</span>
      </div>
    </header>
  )
}

function LeadStory({ article, index, onOpen }) {
  return (
    <article className="np-rule pb-7 pt-6">
      <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.22em]">
        <span className="border border-[#141414] px-2 py-0.5">Lead Story</span>
        <span>{storyLabel(article)}</span>
        {article.reading_minutes ? <span>· {article.reading_minutes} min read</span> : null}
      </div>
      <div className="mt-4 grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:gap-8">
        <div>
          <button
            type="button"
            onClick={() => onOpen(article)}
            className="block text-left transition-opacity hover:opacity-70"
          >
            <h4 className="font-display text-3xl font-bold leading-[1.05] sm:text-4xl lg:text-[2.9rem]">
              {article.title}
            </h4>
          </button>
          <p className="mt-3 text-[10px] uppercase tracking-[0.2em]">
            By {article.author_name || 'Anshuman Aryan'}
            {article.published_at ? ` · ${formatDate(article.published_at, { long: true })}` : ''}
          </p>
          <div className="np-rule-light mt-4 pt-4">
            {article.summary ? (
              <p className="np-justify np-dropcap text-[15px] leading-[1.6]">{article.summary}</p>
            ) : (
              <p className="np-justify np-dropcap text-[15px] leading-[1.6]">
                A story from the desk of Anshuman Aryan. Open the edition to read the full piece.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpen(article)}
            className="mt-4 inline-flex items-center gap-2 border-b border-[#141414] pb-0.5 text-[10px] font-bold uppercase tracking-[0.22em] transition-opacity hover:opacity-65"
          >
            Read this story <Icon name="arrowRight" size={13} strokeWidth={1.8} />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onOpen(article)}
          className="block w-full text-left"
          aria-label={`Read ${article.title}`}
        >
          <div className="overflow-hidden border border-[#141414]/25">
            <img
              src={imageFor(article, index)}
              alt=""
              loading="lazy"
              className="np-photo aspect-[4/3] w-full object-cover"
            />
          </div>
          <p className="mt-2 text-[9px] uppercase tracking-[0.18em] opacity-70">
            {storyLabel(article)} · Photograph
          </p>
        </button>
      </div>
    </article>
  )
}

function SmallerStory({ article, index, onOpen, layout = 'grid', className = '' }) {
  if (layout === 'wide') {
    return (
      <article className={`np-rule-light pt-6 ${className}`}>
        <div className="grid items-start gap-6 md:grid-cols-[0.42fr_0.58fr]">
          <button
            type="button"
            onClick={() => onOpen(article)}
            className="block w-full text-left"
            aria-label={`Read ${article.title}`}
          >
            <img
              src={imageFor(article, index + 1)}
              alt=""
              loading="lazy"
              className="np-photo aspect-[16/10] w-full border border-[#141414]/25 object-cover"
            />
          </button>
          <div>
            <p className="text-[9px] uppercase tracking-[0.22em]">{storyLabel(article)}</p>
            <button
              type="button"
              onClick={() => onOpen(article)}
              className="mt-2 block text-left transition-opacity hover:opacity-70"
            >
              <h4 className="font-display text-2xl font-bold leading-[1.1] sm:text-3xl">{article.title}</h4>
            </button>
            <p className="np-justify np-dropcap mt-3 text-[13.5px] leading-[1.6]">
              {article.summary || 'Turn to the full story for the complete report from our desk.'}
            </p>
            <button
              type="button"
              onClick={() => onOpen(article)}
              className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] underline underline-offset-4 transition-opacity hover:opacity-65"
            >
              Continue reading →
            </button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className={`flex h-full flex-col ${className}`}>
      <p className="text-[9px] uppercase tracking-[0.22em]">{storyLabel(article)}</p>
      <button
        type="button"
        onClick={() => onOpen(article)}
        className="mt-2 block text-left transition-opacity hover:opacity-70"
      >
        <h4 className="font-display text-xl font-bold leading-[1.12] sm:text-2xl">{article.title}</h4>
      </button>
      <div className="my-3 flex items-start gap-3">
        <img
          src={imageFor(article, index + 1)}
          alt=""
          loading="lazy"
          className="np-photo h-20 w-24 shrink-0 border border-[#141414]/25 object-cover"
        />
        <p className="np-justify np-dropcap text-[12.5px] leading-[1.55]">
          {article.summary || 'Turn to the full story for the complete report from our desk.'}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onOpen(article)}
        className="mt-auto self-start text-[9px] font-bold uppercase tracking-[0.2em] underline underline-offset-4 transition-opacity hover:opacity-65"
      >
        Continue reading →
      </button>
    </article>
  )
}

function BalancedStories({ rest, startIndex, onOpen }) {
  // Choose a balanced broadsheet layout for every partly filled page (1–5 smaller stories).
  if (rest.length === 1) {
    return <SmallerStory article={rest[0]} index={startIndex + 1} onOpen={onOpen} layout="wide" className="mt-6" />
  }

  if (rest.length === 2) {
    return (
      <div className="np-rule-light mt-6 grid gap-6 pt-6 md:grid-cols-2 md:gap-0 md:divide-x md:divide-[#141414]/25">
        {rest.map((article, i) => (
          <SmallerStory
            key={article.id}
            article={article}
            index={startIndex + i + 1}
            onOpen={onOpen}
            className={`border-b border-[#141414]/20 pb-6 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0 ${
              i === 0 ? 'md:pr-7' : 'md:pl-7'
            }`}
          />
        ))}
      </div>
    )
  }

  if (rest.length === 3) {
    return (
      <div className="np-rule-light mt-6 grid gap-6 pt-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#141414]/25">
        {rest.map((article, i) => (
          <SmallerStory
            key={article.id}
            article={article}
            index={startIndex + i + 1}
            onOpen={onOpen}
            className={`border-b border-[#141414]/20 pb-6 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0 ${
              i === 0 ? 'md:pr-6' : i === 2 ? 'md:pl-6' : 'md:px-6'
            }`}
          />
        ))}
      </div>
    )
  }

  // 4 smaller stories -> balanced 2x2 grid; 5 smaller stories -> 2-column row over 3-column row.
  const topRow = rest.slice(0, 2)
  const bottomRow = rest.slice(2)

  return (
    <div className="mt-6 space-y-6">
      <div className="np-rule-light grid gap-6 pt-6 md:grid-cols-2 md:gap-0 md:divide-x md:divide-[#141414]/25">
        {topRow.map((article, i) => (
          <SmallerStory
            key={article.id}
            article={article}
            index={startIndex + i + 1}
            onOpen={onOpen}
            className={`border-b border-[#141414]/20 pb-6 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0 ${
              i === 0 ? 'md:pr-7' : 'md:pl-7'
            }`}
          />
        ))}
      </div>
      <div
        className={`np-rule-light grid gap-6 pt-6 md:gap-0 md:divide-x md:divide-[#141414]/25 ${
          bottomRow.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        {bottomRow.map((article, i) => (
          <SmallerStory
            key={article.id}
            article={article}
            index={startIndex + i + 3}
            onOpen={onOpen}
            className={`border-b border-[#141414]/20 pb-6 last:border-b-0 last:pb-0 md:border-b-0 md:pb-0 ${
              bottomRow.length === 3
                ? i === 0
                  ? 'md:pr-6'
                  : i === 2
                    ? 'md:pl-6'
                    : 'md:px-6'
                : i === 0
                  ? 'md:pr-7'
                  : 'md:pl-7'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

function NewspaperSheet({
  items,
  startIndex,
  siteName,
  sectionLabel,
  issueNumber,
  pageIndex,
  pageCount,
  onOpen,
  onNextClick,
  onPrevClick,
  showNext,
  showPrev,
  turning,
}) {
  const [lead, ...rest] = items
  return (
    <div className="newsprint relative border border-[#141414]/25 px-5 pb-14 pt-6 sm:px-8 sm:pb-16 sm:pt-8 md:px-10 md:pb-16 md:pt-10">
      <Masthead siteName={siteName} sectionLabel={sectionLabel} issueNumber={issueNumber} />

      {lead && <LeadStory article={lead} index={startIndex} onOpen={onOpen} />}

      {rest.length > 0 && <BalancedStories rest={rest} startIndex={startIndex} onOpen={onOpen} />}

      <footer className="np-double-rule mt-8 flex flex-wrap items-center justify-between gap-2 pt-3 text-[9px] uppercase tracking-[0.24em]">
        <span>Printed in the quiet hours</span>
        <span aria-live="polite">
          Page {pageIndex + 1} of {pageCount}
        </span>
        <span>By {siteName || 'Anshuman Aryan'}</span>
      </footer>

      {/* Top-right dog-ear corner (Next page) */}
      {showNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNextClick?.()
          }}
          disabled={turning}
          aria-label="Turn to next page (top corner)"
          title="Click to turn page"
          className="np-turn-corner group absolute right-0 top-0 z-30 h-14 w-14 sm:h-20 sm:w-20"
        >
          <span className="np-turn-corner-fold-tr" aria-hidden="true" />
          <span className="pointer-events-none absolute right-1.5 top-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#141414]/75 transition-opacity group-hover:text-[#141414]">
            Next
          </span>
        </button>
      )}

      {/* Bottom-right Moon+ Reader dog-ear corner (Next page) */}
      {showNext && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onNextClick?.()
          }}
          disabled={turning}
          aria-label="Turn to next page (bottom corner)"
          title="Click to peel to next page"
          className="np-turn-corner group absolute bottom-0 right-0 z-30 h-16 w-16 sm:h-24 sm:w-24"
        >
          <span className="np-turn-corner-fold-br" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-1.5 right-2 text-[8px] font-bold uppercase tracking-[0.12em] text-[#141414]/80 transition-opacity group-hover:text-[#141414]">
            Turn →
          </span>
        </button>
      )}

      {/* Bottom-left Moon+ Reader dog-ear corner (Previous page) */}
      {showPrev && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onPrevClick?.()
          }}
          disabled={turning}
          aria-label="Turn to previous page (bottom corner)"
          title="Click to turn back"
          className="np-turn-corner group absolute bottom-0 left-0 z-30 h-16 w-16 sm:h-24 sm:w-24"
        >
          <span className="np-turn-corner-fold-bl" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-1.5 left-2 text-[8px] font-bold uppercase tracking-[0.12em] text-[#141414]/80 transition-opacity group-hover:text-[#141414]">
            ← Back
          </span>
        </button>
      )}
    </div>
  )
}

function ArticleSheet({ article, pageIndex, sectionLabel, issueNumber, onClose, bookmarkControl }) {
  const cleanHtml = DOMPurify.sanitize(article.content || '')
  const [fontSize, setFontSize] = useState(() => readFontPref())
  const sizeClass =
    fontSize === 'sm'
      ? '!text-[13.5px] !leading-[1.7]'
      : fontSize === 'lg'
        ? '!text-[17.5px] !leading-[1.85]'
        : '!text-[15px] !leading-[1.75]'

  function changeSize(next) {
    setFontSize(next)
    try {
      localStorage.setItem('aa:reader-font-size', next)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="newsprint print-article border border-[#141414]/25 px-5 py-6 shadow-[0_2px_10px_rgba(0,0,0,0.12)] sm:px-8 sm:py-8 md:px-10 md:py-10">
      <Masthead siteName="The Reading Room" sectionLabel={sectionLabel} issueNumber={issueNumber} compact />
      <div className="np-rule-light no-print flex flex-wrap items-center justify-between gap-3 pb-4 text-[10px] uppercase tracking-[0.22em]">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 font-bold transition-opacity hover:opacity-65"
        >
          <Icon name="arrowLeft" size={14} strokeWidth={1.8} /> Back to Page {pageIndex + 1}
        </button>
        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center border border-[#141414]/30" role="group" aria-label="Text size">
            {['sm', 'md', 'lg'].map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => changeSize(sz)}
                aria-pressed={fontSize === sz}
                className={`px-2 py-1 text-[9px] font-bold uppercase ${
                  fontSize === sz ? 'bg-[#141414] text-[#f1eee6]' : 'text-[#141414]/70 hover:bg-[#141414]/10'
                }`}
              >
                {sz === 'sm' ? 'S' : sz === 'lg' ? 'L' : 'M'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 font-bold transition-opacity hover:opacity-65"
          >
            <Icon name="printer" size={13} strokeWidth={1.7} /> Print
          </button>
          <span>{storyLabel(article)}</span>
        </div>
      </div>

      <article className="mx-auto max-w-4xl py-8">
        <h3 className="font-display text-4xl font-bold leading-[1.05] sm:text-5xl md:text-6xl">
          {article.title}
        </h3>
        <p className="mt-4 text-[10px] uppercase tracking-[0.22em]">
          By {article.author_name || 'Anshuman Aryan'}
          {article.published_at ? ` · ${formatDate(article.published_at, { long: true })}` : ''}
          {article.reading_minutes ? ` · ${article.reading_minutes} min read` : ''}
        </p>
        <div className="np-double-rule my-5" />

        {article.audio_url && (
          <div className="no-print mb-6 border border-[#141414]/25 bg-[#e9e5db] px-4 py-3">
            <p className="mb-2 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.22em]">
              <Icon name="headphones" size={13} strokeWidth={1.7} /> Listen to this story
            </p>
            <audio controls preload="none" src={article.audio_url} className="w-full" />
          </div>
        )}

        {article.image_url && (
          <figure className="mb-6">
            <img
              src={article.image_url}
              alt={article.title}
              className="np-photo aspect-[16/9] w-full border border-[#141414]/25 object-cover"
            />
            <figcaption className="mt-1.5 text-[9px] uppercase tracking-[0.2em] opacity-70">
              {storyLabel(article)} · {article.title}
            </figcaption>
          </figure>
        )}

        {article.summary && (
          <p className="np-justify np-dropcap mb-7 font-display text-2xl leading-[1.4]">
            {article.summary}
          </p>
        )}

        <div
          className={`newsprint np-justify article-content np-columns ${sizeClass}`}
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />

        <ArticleConnectors links={article.social_links} variant="newsprint" />

        <div className="np-rule-light no-print mt-10 flex flex-wrap items-center justify-between gap-3 pt-4 text-[10px] uppercase tracking-[0.2em]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 font-bold transition-opacity hover:opacity-65"
          >
            <Icon name="arrowLeft" size={14} strokeWidth={1.8} /> Return to Page {pageIndex + 1}
          </button>
          <div className="flex flex-wrap items-center gap-5">
            {bookmarkControl}
            <Link
              to={`/article/${article.slug}`}
              className="border-b border-[#141414] pb-0.5 font-bold transition-opacity hover:opacity-65"
            >
              Open standalone page →
            </Link>
          </div>
        </div>
      </article>
    </div>
  )
}

export default function Newspaper({
  articles = [],
  siteName,
  loading,
  error,
  demoMode = false,
  onToggleDemo,
}) {
  const reduceMotion = useReducedMotion()
  const { categories } = useCategories()
  const [section, setSection] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [pageIndex, setPageIndex] = useState(0)
  const [turn, setTurn] = useState(null)
  const [openArticle, setOpenArticle] = useState(null)
  const [loadingArticle, setLoadingArticle] = useState(false)
  const touchStart = useRef(null)
  const swiped = useRef(false)

  const sections = useMemo(
    () => [{ slug: 'all', name: 'All' }, ...categories],
    [categories]
  )
  const issueNumber = useMemo(() => getIssueNumber(articles.length), [articles.length])
  const visibleArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return articles.filter((a) => {
      if (section !== 'all' && String(a.category || '').toLowerCase() !== section) return false
      if (!q) return true
      return (
        String(a.title || '').toLowerCase().includes(q) ||
        String(a.summary || '').toLowerCase().includes(q) ||
        String(a.subcategory || '').toLowerCase().includes(q)
      )
    })
  }, [articles, section, searchQuery])
  const pages = useMemo(() => chunkArticles(visibleArticles), [visibleArticles])
  const activeSection = sections.find((s) => s.slug === section)
  const sectionLabel = section === 'all' ? 'All Sections' : activeSection?.name || section

  const safeIndex = Math.min(pageIndex, Math.max(0, pages.length - 1))
  const isTurning = Boolean(turn)

  function selectSection(slug) {
    if (slug === section) return
    setSection(slug)
    setPageIndex(0)
    setTurn(null)
    setOpenArticle(null)
  }

  const turnPage = useCallback(
    (step) => {
      if (openArticle || isTurning) return
      const from = safeIndex
      const to = from + step
      if (to < 0 || to >= pages.length) return
      if (reduceMotion) {
        setPageIndex(to)
        return
      }
      setTurn({ kind: step > 0 ? 'next' : 'prev', from, to })
    },
    [openArticle, isTurning, safeIndex, pages.length, reduceMotion]
  )

  const finishTurn = useCallback(() => {
    setTurn((current) => {
      if (!current) return null
      setPageIndex(current.to)
      return null
    })
  }, [])

  // Safety timeout guarantees a turn always completes even if animationend is skipped.
  useEffect(() => {
    if (!turn) return
    const timer = window.setTimeout(finishTurn, 780)
    return () => window.clearTimeout(timer)
  }, [turn, finishTurn])

  // Keyboard arrows to flip pages when not typing inside an input.
  useEffect(() => {
    function onKey(e) {
      if (openArticle || isTurning) return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowRight') turnPage(1)
      if (e.key === 'ArrowLeft') turnPage(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openArticle, isTurning, turnPage])

  async function openStory(article) {
    if (swiped.current) return
    if (article.is_demo) {
      setOpenArticle(article)
      return
    }
    setLoadingArticle(true)
    const { data } = await supabase.from('articles').select('*').eq('id', article.id).maybeSingle()
    setOpenArticle(data || article)
    setLoadingArticle(false)
  }

  function onTouchStart(e) {
    if (openArticle || isTurning || e.touches.length !== 1) return
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    swiped.current = false
  }

  function onTouchEnd(e) {
    if (!touchStart.current || openArticle || isTurning) return
    const dx = e.changedTouches[0].clientX - touchStart.current.x
    const dy = e.changedTouches[0].clientY - touchStart.current.y
    touchStart.current = null
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      swiped.current = true
      turnPage(dx < 0 ? 1 : -1)
      window.setTimeout(() => {
        swiped.current = false
      }, 250)
    }
  }

  return (
    <section id="articles" className="relative border-y border-navy/10 bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHead
            eyebrow="The Articles"
            title="The weekly edition"
            className="max-w-xl"
          />
          <p className="max-w-sm text-sm leading-relaxed text-charcoal/70">
            Every story, set in black and white like a printed weekly broadsheet. Choose a section
            below, turn the page, or open an article to read it in the same edition.
          </p>
        </div>

        {(demoMode || (import.meta.env.DEV && !loading && articles.length < 7 && onToggleDemo)) && (
          <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3 border border-navy/20 bg-paper px-4 py-2.5 text-xs text-navy">
            <span>
              {demoMode
                ? `Previewing ${articles.length} demo articles (${pages.length} broadsheet ${pages.length === 1 ? 'page' : 'pages'}) — turn pages with Next, corner click, or swipe.`
                : `Only ${articles.length} live ${articles.length === 1 ? 'article' : 'articles'} found — load 15 demo stories to test multi-page turning.`}
            </span>
            {onToggleDemo && (
              <button
                type="button"
                onClick={() => {
                  setSection('all')
                  setPageIndex(0)
                  setTurn(null)
                  setOpenArticle(null)
                  onToggleDemo()
                }}
                className="shrink-0 border border-navy px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:bg-navy hover:text-paper"
              >
                {demoMode ? 'Show live only' : 'Load demo edition'}
              </button>
            )}
          </div>
        )}

        {/* Newspaper subsections + subtle archive search */}
        <div className="no-print mb-6 flex flex-col gap-3 border-y border-[#141414]/25 py-3 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Article sections"
            className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0"
          >
            {sections.map((s) => {
              const count =
                s.slug === 'all'
                  ? articles.length
                  : articles.filter((a) => String(a.category || '').toLowerCase() === s.slug).length
              const selected = s.slug === section
              return (
                <button
                  key={s.slug}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => selectSection(s.slug)}
                  className={`shrink-0 border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.22em] transition-colors ${
                    selected
                      ? 'border-[#141414] bg-[#141414] text-[#f1eee6]'
                      : 'border-[#141414]/30 bg-transparent text-[#141414] hover:border-[#141414] hover:bg-[#141414]/5'
                  }`}
                >
                  {s.name}
                  <span className={`ml-2 text-[9px] font-normal ${selected ? 'text-[#f1eee6]/65' : 'text-[#141414]/50'}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
          <label className="relative flex w-full items-center md:w-64">
            <span className="sr-only">Search edition</span>
            <Icon name="search" size={14} className="pointer-events-none absolute left-3 text-[#141414]/55" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPageIndex(0)
                setTurn(null)
              }}
              placeholder="Search archive…"
              className="w-full border border-[#141414]/30 bg-[#f8f6f1]/70 py-2 pl-9 pr-3 text-xs text-[#141414] outline-none placeholder:text-[#141414]/45 focus:border-[#141414]"
            />
          </label>
        </div>

        {loading && (
          <div className="newsprint border border-[#141414]/25 px-8 py-16 text-center text-sm uppercase tracking-[0.22em]">
            Setting the press…
          </div>
        )}
        {error && (
          <div className="border border-navy/20 bg-paper px-5 py-4 text-sm text-navy">
            Could not load the edition right now. {error}
          </div>
        )}
        {!loading && !error && pages.length === 0 && (
          <div className="newsprint border border-[#141414]/25 px-8 py-16 text-center">
            <Eyebrow>{section === 'all' ? 'No stories yet' : `${sectionLabel} edition`}</Eyebrow>
            <p className="mt-3 font-display text-3xl">No stories in this section yet.</p>
            <p className="mt-2 text-sm">
              {section === 'all'
                ? 'New writing will appear here as soon as it is published.'
                : 'Choose All for the full edition, or check back after the next publication.'}
            </p>
          </div>
        )}

        {loadingArticle && (
          <div className="pointer-events-none fixed inset-x-0 top-24 z-50 flex justify-center">
            <span className="border border-[#141414] bg-[#f1eee6] px-4 py-2 text-[10px] uppercase tracking-[0.22em] text-[#141414]">
              Opening the edition…
            </span>
          </div>
        )}

        {!loading && !error && pages.length > 0 && (
          <>
            {openArticle ? (
              <ArticleSheet
                article={openArticle}
                pageIndex={safeIndex}
                sectionLabel={sectionLabel}
                issueNumber={issueNumber}
                onClose={() => setOpenArticle(null)}
                bookmarkControl={
                  openArticle.is_demo ? (
                    <span className="border border-[#141414]/35 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.18em] opacity-70">
                      Demo story
                    </span>
                  ) : (
                    <BookmarkButton articleId={openArticle.id} variant="newsprint" />
                  )
                }
              />
            ) : (
              <div
                className="np-stage"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                aria-label={`Newspaper edition, page ${safeIndex + 1} of ${pages.length}`}
              >
                {/* Base sheet underneath the peeling curl */}
                <div className="np-sheet-base">
                  <NewspaperSheet
                    items={pages[turn ? (turn.kind === 'prev' ? turn.from : turn.to) : safeIndex]}
                    startIndex={(turn ? (turn.kind === 'prev' ? turn.from : turn.to) : safeIndex) * PER_PAGE}
                    siteName={siteName}
                    sectionLabel={sectionLabel}
                    issueNumber={issueNumber}
                    pageIndex={turn ? (turn.kind === 'prev' ? turn.from : turn.to) : safeIndex}
                    pageCount={pages.length}
                    onOpen={openStory}
                    onNextClick={() => turnPage(1)}
                    onPrevClick={() => turnPage(-1)}
                    showNext={!isTurning && safeIndex < pages.length - 1}
                    showPrev={!isTurning && safeIndex > 0}
                    turning={isTurning}
                  />
                </div>

                {/* Moon+ Reader / Apple Books realistic curling page layer */}
                {turn && (
                  <div
                    key={`${turn.kind}-${turn.from}-${turn.to}`}
                    aria-hidden="true"
                  >
                    <div className={`np-under-shadow ${turn.kind === 'next' ? 'turn-next' : 'turn-prev'}`} />
                    <div className={`np-peel ${turn.kind === 'next' ? 'turn-next' : 'turn-prev'}`}>
                      <NewspaperSheet
                        items={pages[turn.kind === 'next' ? turn.from : turn.to]}
                        startIndex={(turn.kind === 'next' ? turn.from : turn.to) * PER_PAGE}
                        siteName={siteName}
                        sectionLabel={sectionLabel}
                        issueNumber={issueNumber}
                        pageIndex={turn.kind === 'next' ? turn.from : turn.to}
                        pageCount={pages.length}
                        onOpen={() => {}}
                        showNext={false}
                        showPrev={false}
                        turning
                      />
                    </div>
                    <div
                      className={`np-cylinder ${turn.kind === 'next' ? 'turn-next' : 'turn-prev'}`}
                      onAnimationEnd={finishTurn}
                    />
                  </div>
                )}
              </div>
            )}

            {!openArticle && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => turnPage(-1)}
                  disabled={safeIndex === 0 || isTurning}
                  className="inline-flex items-center gap-2.5 border border-navy/35 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Icon name="arrowLeft" size={15} /> Previous
                </button>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-navy/70" aria-live="polite">
                  Page {safeIndex + 1} <span className="mx-1 text-navy/35">/</span> {pages.length}
                  <span className="ml-4 hidden text-[10px] font-normal tracking-[0.14em] text-charcoal/50 sm:inline">
                    Click the corner or swipe to turn
                  </span>
                </p>
                <button
                  type="button"
                  onClick={() => turnPage(1)}
                  disabled={safeIndex === pages.length - 1 || isTurning}
                  className="inline-flex items-center gap-2.5 border border-navy/35 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper disabled:cursor-not-allowed disabled:opacity-35"
                >
                  Next <Icon name="arrowRight" size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
