import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'
import { supabase } from '../lib/supabase'
import { formatDate } from '../lib/utils'
import { Eyebrow } from '../components/editorial/EditorialUI'
import Icon from '../components/Icons'
import BookmarkButton from '../components/BookmarkButton'
import { PageLoader } from '../components/Loading'

export default function SavedStories() {
  const { session, profile, loading: authLoading, isAdmin, signOut } = useAuth()
  const location = useLocation()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useSEO({ title: 'Saved stories — Anshuman Aryan' })

  useEffect(() => {
    if (!session) return
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase
        .from('bookmarks')
        .select('id, article_id, created_at, articles(id, title, slug, summary, category, subcategory, published_at, reading_minutes, image_url)')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false })
      if (cancelled) return
      if (err) setError(err.message)
      else setItems(data || [])
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [session])

  if (!authLoading && !session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-navy/15 pb-8">
        <div>
          <Eyebrow>Your reading list</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.04] text-navy md:text-6xl">
            Saved stories
          </h1>
          <p className="mt-3 text-sm text-charcoal/60">
            {profile?.full_name || profile?.email || 'Reader'} ·{' '}
            {items.length} {items.length === 1 ? 'story' : 'stories'} saved
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex items-center border border-navy/30 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
            >
              Content studio
            </Link>
          )}
          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-2 border border-ink/15 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-ink/60 transition-colors hover:border-ink hover:text-ink"
          >
            <Icon name="logOut" size={14} /> Sign out
          </button>
        </div>
      </div>

      {loading ? (
        <div className="pt-10">
          <PageLoader label="Loading your reading list…" />
        </div>
      ) : error ? (
        <p className="mt-8 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="font-display text-3xl text-navy">Nothing saved yet.</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-charcoal/60">
            Use the Save story button on any article or in the newspaper reading room to build your
            personal reading list.
          </p>
          <Link to="/#articles" className="editorial-btn mt-8">
            <span>Browse the edition</span>
            <Icon name="arrowRight" size={14} className="arrow" />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-navy/10">
          {items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-start gap-5 py-7">
              {item.articles?.image_url && (
                <img
                  src={item.articles.image_url}
                  alt=""
                  className="hidden h-24 w-32 shrink-0 border border-navy/15 object-cover grayscale sm:block"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-royal">
                  {item.articles?.subcategory || item.articles?.category || 'Story'}
                  {item.articles?.published_at ? ` · ${formatDate(item.articles.published_at, { long: true })}` : ''}
                </p>
                {item.articles ? (
                  <Link
                    to={`/article/${item.articles.slug}`}
                    className="mt-2 block font-display text-2xl font-medium leading-tight text-navy transition-colors hover:text-royal sm:text-3xl"
                  >
                    {item.articles.title}
                  </Link>
                ) : (
                  <p className="mt-2 font-display text-2xl text-charcoal/40">This story is no longer available</p>
                )}
                {item.articles?.summary && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-charcoal/65">
                    {item.articles.summary}
                  </p>
                )}
                <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-charcoal/45">
                  Saved {formatDate(item.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {item.articles && (
                  <>
                    <BookmarkButton
                      articleId={item.articles.id}
                      onChange={(isSaved) => {
                        if (!isSaved) {
                          setItems((list) => list.filter((row) => row.id !== item.id))
                        }
                      }}
                    />
                    <Link
                      to={`/article/${item.articles.slug}`}
                      aria-label={`Read ${item.articles.title}`}
                      className="flex h-10 w-10 items-center justify-center border border-navy/30 text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
                    >
                      <Icon name="arrowRight" size={15} />
                    </Link>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
