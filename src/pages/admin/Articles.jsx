import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useCategories } from '../../hooks/useCategories'
import { useSEO } from '../../hooks/useSEO'
import { articleStatus, formatDate } from '../../lib/utils'
import { PageHeader, Badge, Button, EmptyState, inputClass } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

const statusTones = { published: 'success', scheduled: 'warning', draft: 'neutral' }

async function fetchAllArticles() {
  const { data, error } = await supabase
    .from('articles')
    .select('id, title, slug, category, subcategory, image_url, featured, published, published_at, updated_at, created_at, view_count')
    .order('updated_at', { ascending: false, nullsFirst: false })
  return { data: data || [], error }
}

export default function Articles() {
  const { user } = useAuth()
  const toast = useToast()
  const { categories } = useCategories({ includeInactive: true })
  const [searchParams, setSearchParams] = useSearchParams()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const initialStatus = searchParams.get('status')
  const statusFilter =
    initialStatus === 'draft' ||
    initialStatus === 'published' ||
    initialStatus === 'scheduled' ||
    initialStatus === 'unpublished'
      ? initialStatus
      : 'all'
  const featuredOnly = searchParams.get('featured') === '1'
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [busyId, setBusyId] = useState(null)

  useSEO({ title: 'Articles — Content Studio' })

  const load = useCallback(async () => {
    const { data, error: err } = await fetchAllArticles()
    if (err) setError(err.message)
    else {
      setError('')
      setArticles(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadInitial() {
      const { data, error: err } = await fetchAllArticles()
      if (cancelled) return
      if (err) setError(err.message)
      else setArticles(data)
      setLoading(false)
    }
    loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return articles.filter((a) => {
      if (q && !a.title.toLowerCase().includes(q) && !a.slug.toLowerCase().includes(q)) return false
      if (statusFilter === 'unpublished') {
        if (articleStatus(a) === 'published') return false
      } else if (statusFilter !== 'all' && articleStatus(a) !== statusFilter) {
        return false
      }
      if (featuredOnly && !a.featured) return false
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false
      return true
    })
  }, [articles, query, statusFilter, featuredOnly, categoryFilter])

  const categoryNames = useMemo(() => {
    const map = new Map(categories.map((c) => [c.slug, c.name]))
    for (const a of articles) if (!map.has(a.category)) map.set(a.category, a.category)
    return [...map.entries()]
  }, [categories, articles])

  async function togglePublish(article) {
    setBusyId(article.id)
    const nextPublished = !article.published
    const patch = nextPublished
      ? { published: true, published_at: new Date().toISOString() }
      : { published: false }
    const { error: err } = await supabase.from('articles').update(patch).eq('id', article.id)
    setBusyId(null)
    if (err) {
      toast.error(err.message)
      return
    }
    setArticles((list) => list.map((a) => (a.id === article.id ? { ...a, ...patch } : a)))
    toast.success(nextPublished ? 'Article published' : 'Article moved to drafts')
  }

  async function toggleFeatured(article) {
    setBusyId(article.id)
    const { error: err } = await supabase
      .from('articles')
      .update({ featured: !article.featured })
      .eq('id', article.id)
    setBusyId(null)
    if (err) {
      toast.error(err.message)
      return
    }
    setArticles((list) =>
      list.map((a) => (a.id === article.id ? { ...a, featured: !a.featured } : a))
    )
    toast.success(article.featured ? 'Removed from featured' : 'Marked as featured')
  }

  async function duplicate(article) {
    setBusyId(article.id)
    const { data, error: err } = await supabase.from('articles').select('*').eq('id', article.id).single()
    if (err) {
      setBusyId(null)
      toast.error(err.message)
      return
    }
    const copy = { ...data }
    delete copy.id
    delete copy.created_at
    delete copy.updated_at
    const { error: insertErr } = await supabase.from('articles').insert({
      ...copy,
      title: `${data.title} (Copy)`,
      slug: `${data.slug}-copy-${Date.now().toString(36)}`,
      published: false,
      featured: false,
      published_at: new Date().toISOString(),
      view_count: 0,
      author_id: user?.id || null,
    })
    setBusyId(null)
    if (insertErr) {
      toast.error(insertErr.message)
      return
    }
    toast.success('Article duplicated as a draft')
    load()
  }

  async function remove(article) {
    if (!window.confirm(`Delete "${article.title}" permanently? This cannot be undone.`)) return
    setBusyId(article.id)
    const { error: err } = await supabase.from('articles').delete().eq('id', article.id)
    setBusyId(null)
    if (err) {
      toast.error(err.message)
      return
    }
    setArticles((list) => list.filter((a) => a.id !== article.id))
    toast.success('Article deleted')
  }

  return (
    <>
      <PageHeader
        kicker="Content"
        title="Articles"
        description="Search, publish, feature, duplicate or remove stories."
        actions={
          <Link to="/admin/new">
            <Button>＋ New article</Button>
          </Link>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_1fr_auto_1fr_auto]">
        <input
          type="search"
          placeholder="Search title or slug…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={inputClass + ' mt-0'}
          aria-label="Search articles"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams)
            if (e.target.value === 'all') next.delete('status')
            else next.set('status', e.target.value)
            setSearchParams(next, { replace: true })
          }}
          className={inputClass + ' mt-0'}
          aria-label="Filter by status"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="unpublished">Drafts &amp; scheduled</option>
          <option value="draft">Drafts only</option>
          <option value="scheduled">Scheduled only</option>
        </select>
        <label className="flex items-center gap-2 self-center whitespace-nowrap text-xs font-medium uppercase tracking-[0.14em] text-ink/60">
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => {
              const next = new URLSearchParams(searchParams)
              if (e.target.checked) next.set('featured', '1')
              else next.delete('featured')
              setSearchParams(next, { replace: true })
            }}
            className="h-4 w-4 accent-[#14264a]"
          />
          Featured only
        </label>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className={inputClass + ' mt-0'}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {categoryNames.map(([slug, name]) => (
            <option key={slug} value={slug}>
              {name}
            </option>
          ))}
        </select>
        <div className="flex items-center justify-end whitespace-nowrap text-sm text-ink/50">
          {filtered.length} of {articles.length} articles
        </div>
      </div>

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <PageLoader label="Loading articles…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={articles.length === 0 ? 'No articles yet' : 'No matching articles'}
          description={
            articles.length === 0
              ? 'Write your first article in the studio.'
              : 'Try changing the search term or filters.'
          }
          action={
            <Link to="/admin/new">
              <Button>Write an article</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => {
            const status = articleStatus(a)
            const busy = busyId === a.id
            return (
              <article
                key={a.id}
                className={`flex flex-wrap items-center gap-4 rounded-md border border-ink/10 bg-white p-4 transition-opacity ${
                  busy ? 'opacity-60' : ''
                }`}
              >
                <div className="h-16 w-24 shrink-0 overflow-hidden rounded-sm bg-sand">
                  {a.image_url ? (
                    <img src={a.image_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-display text-2xl text-ink/20">
                      Aa
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate font-display text-xl leading-tight">{a.title}</h2>
                    {a.featured && <Badge tone="accent">Featured</Badge>}
                    <Badge tone={statusTones[status]}>{status}</Badge>
                  </div>
                  <p className="mt-1 text-[11px] uppercase tracking-widest text-ink/45">
                    {a.category}
                    {a.subcategory ? ` · ${a.subcategory}` : ''}
                    {a.published_at ? ` · ${formatDate(a.published_at)}` : ''}
                    {a.view_count ? ` · ${a.view_count} views` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Link to={`/admin/edit/${a.id}`}>
                    <Button size="sm">Edit</Button>
                  </Link>
                  <a
                    href={`/article/${a.slug}${status === 'published' ? '' : '?preview=1'}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button size="sm" variant="outline">
                      {status === 'published' ? 'View' : 'Preview'}
                    </Button>
                  </a>
                  <Button size="sm" variant="outline" onClick={() => togglePublish(a)} disabled={busy}>
                    {a.published ? 'Unpublish' : 'Publish'}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toggleFeatured(a)} disabled={busy}>
                    {a.featured ? 'Unfeature' : 'Feature'}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => duplicate(a)} disabled={busy}>
                    Duplicate
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(a)} disabled={busy}>
                    Delete
                  </Button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
