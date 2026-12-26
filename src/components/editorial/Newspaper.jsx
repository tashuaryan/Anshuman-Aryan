import { useCallback, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { useReducedMotion } from 'motion/react'
import { supabase } from '../../lib/supabase'
import { formatDate } from '../../lib/utils'
import Icon from '../Icons'
import { Eyebrow, SectionHead } from './EditorialUI'

const PER_PAGE = 6
const FALLBACK_IMAGES = [
  '/images/work-manuscript.jpg',
  '/images/work-sports.jpg',
  '/images/work-screen.jpg',
  '/images/desk-alt.jpg',
]
const EDITION_DATE = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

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

function Masthead({ siteName, compact = false }) {
  return (
    <header className={compact ? 'mb-6' : 'mb-8'}>
      <div className="np-rule-light flex flex-wrap items-center justify-between gap-2 pb-2 text-[9px] uppercase tracking-[0.22em]">
        <span>Vol. I · No. 01</span>
        <span>Sports &amp; Screen ·Daily Edition</span>
        <span>{EDITION_DATE}</span>
      </div>
      <div className="py-4 text-center sm:py-5">
        <p className="text-[9px] uppercase tracking-[0.35em]">The written edition of</p>
        <h3 className={`np-masthead mt-1 uppercase ${compact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-6xl md:text-7xl'}`}>
          {siteName || 'Anshuman Aryan'}
        </h3>
      </div>
      <div className="np-double-rule" />
      <div className="np-rule-light mt-1.5 flex flex-wrap items-center justify-between gap-2 pb-3 text-[9px] uppercase tracking-[0.22em]">
        <span>Stories from the stadium and the screen</span>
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

function SmallerStory({ article, index, onOpen }) {
  return (
    <article className="np-rule-light mb-5 pb-5 last:mb-0 last:pb-0">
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
        className="text-[9px] font-bold uppercase tracking-[0.2em] underline underline-offset-4 transition-opacity hover:opacity-65"
      >
        Continue reading →
      </button>
    </article>
  )
}

function NewspaperSheet({ items, startIndex, siteName, pageIndex, pageCount, onOpen, onCornerClick, showCorner, turning }) {
  const [lead, ...rest] = items
  return (
    <div className="newsprint relative border border-[#141414]/25 px-5 py-6 shadow-[0_2px_10px_rgba(0,0,0,0.12)] sm:px-8 sm:py-8 md:px-10 md:py-10">
      <Masthead siteName={siteName} />

      {lead && <LeadStory article={lead} index={startIndex} onOpen={onOpen} />}

      {rest.length > 0 && (
        <div className="np-columns mt-6" style={{ columnFill: 'balance' }}>
          {rest.map((article, i) => (
            <SmallerStory
              key={article.id}
              article={article}
              index={startIndex + i + 1}
              onOpen={onOpen}
            />
          ))}
        </div>
      )}

      <footer className="np-double-rule mt-8 flex flex-wrap items-center justify-between gap-2 pt-3 text-[9px] uppercase tracking-[0.24em]">
        <span>Printed in the quiet hours</span>
        <span aria-live="polite">
          Page {pageIndex + 1} of {pageCount}
        </span>
        <span>By {siteName || 'Anshuman Aryan'}</span>
      </footer>

      {showCorner && (
        <button
          type="button"
          onClick={onCornerClick}
          disabled={turning}
          aria-label="Turn to next page"
          className="np-turn-corner group absolute right-0 top-0 z-20 h-16 w-16 sm:h-20 sm:w-20"
        >
          <span className="np-turn-corner-fold" aria-hidden="true" />
          <span className="absolute bottom-1.5 right-2 text-[8px] font-bold uppercase tracking-[0.12em] opacity-60 transition-opacity group-hover:opacity-100">
            Turn
          </span>
        </button>
      )}
    </div>
  )
}

function ArticleSheet({ article, pageIndex, onClose }) {
  const cleanHtml = DOMPurify.sanitize(article.content || '')
  return (
    <div className="newsprint border border-[#141414]/25 px-5 py-6 shadow-[0_2px_10px_rgba(0,0,0,0.12)] sm:px-8 sm:py-8 md:px-10 md:py-10">
      <Masthead siteName="The Reading Room" compact />
      <div className="np-rule-light flex flex-wrap items-center justify-between gap-3 pb-4 text-[10px] uppercase tracking-[0.22em]">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 font-bold transition-opacity hover:opacity-65"
        >
          <Icon name="arrowLeft" size={14} strokeWidth={1.8} /> Back to Page {pageIndex + 1}
        </button>
        <span>{storyLabel(article)}</span>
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
          className="newsprint np-justify article-content np-columns text-[15px] leading-[1.75]"
          dangerouslySetInnerHTML={{ __html: cleanHtml }}
        />

        <div className="np-rule-light mt-10 flex flex-wrap items-center justify-between gap-3 pt-4 text-[10px] uppercase tracking-[0.2em]">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 font-bold transition-opacity hover:opacity-65"
          >
            <Icon name="arrowLeft" size={14} strokeWidth={1.8} /> Return to Page {pageIndex + 1}
          </button>
          <Link
            to={`/article/${article.slug}`}
            className="border-b border-[#141414] pb-0.5 font-bold transition-opacity hover:opacity-65"
          >
            Open standalone page →
          </Link>
        </div>
      </article>
    </div>
  )
}

export default function Newspaper({ articles = [], siteName, loading, error }) {
  const reduceMotion = useReducedMotion()
  const pages = useMemo(() => chunkArticles(articles), [articles])
  const [pageIndex, setPageIndex] = useState(0)
  const [turn, setTurn] = useState(null)
  const [openArticle, setOpenArticle] = useState(null)
  const [loadingArticle, setLoadingArticle] = useState(false)
  const touchStart = useRef(null)
  const swiped = useRef(false)

  const safeIndex = Math.min(pageIndex, Math.max(0, pages.length - 1))
  const isTurning = Boolean(turn)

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

  function finishTurn() {
    if (!turn) return
    setPageIndex(turn.to)
    setTurn(null)
  }

  async function openStory(article) {
    if (swiped.current) return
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
            title="The daily edition"
            className="max-w-xl"
          />
          <p className="max-w-sm text-sm leading-relaxed text-charcoal/70">
            Every story, set in black and white like a printed broadsheet. Turn the page, or open an
            article to read it in the same edition.
          </p>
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
            <Eyebrow>No stories yet</Eyebrow>
            <p className="mt-3 font-display text-3xl">The presses are resting.</p>
            <p className="mt-2 text-sm">New writing will appear here as soon as it is published.</p>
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
              <ArticleSheet article={openArticle} pageIndex={safeIndex} onClose={() => setOpenArticle(null)} />
            ) : (
              <div
                className="np-stage"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                aria-label={`Newspaper edition, page ${safeIndex + 1} of ${pages.length}`}
              >
                {/* Underlying sheet revealed during a turn, or the active sheet at rest */}
                <div className={isTurning ? 'np-sheet-base' : ''}>
                  <NewspaperSheet
                    items={pages[turn ? turn.to : safeIndex]}
                    startIndex={(turn ? turn.to : safeIndex) * PER_PAGE}
                    siteName={siteName}
                    pageIndex={turn ? turn.to : safeIndex}
                    pageCount={pages.length}
                    onOpen={openStory}
                    onCornerClick={() => turnPage(1)}
                    showCorner={!isTurning && safeIndex < pages.length - 1}
                    turning={isTurning}
                  />
                </div>

                {turn && (
                  <div
                    key={`${turn.kind}-${turn.from}-${turn.to}`}
                    className={`np-sheet ${turn.kind === 'next' ? 'turn-next' : 'turn-prev'}`}
                    onAnimationEnd={(e) => {
                      if (e.currentTarget === e.target) finishTurn()
                    }}
                    aria-hidden="true"
                  >
                    <div className="np-face">
                      <NewspaperSheet
                        items={pages[turn.kind === 'next' ? turn.from : turn.to]}
                        startIndex={(turn.kind === 'next' ? turn.from : turn.to) * PER_PAGE}
                        siteName={siteName}
                        pageIndex={turn.kind === 'next' ? turn.from : turn.to}
                        pageCount={pages.length}
                        onOpen={() => {}}
                        showCorner={false}
                        turning
                      />
                    </div>
                    <div className="np-face-back" />
                    <div className="np-shade" />
                    <div className="np-curl-corner" />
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
