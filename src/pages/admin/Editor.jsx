import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useCategories } from '../../hooks/useCategories'
import { useNow } from '../../hooks/useNow'
import { useSEO } from '../../hooks/useSEO'
import {
  slugify,
  countWords,
  readingMinutes,
  toLocalInput,
  fromLocalInput,
  formatDate,
  stripHtml,
  normalizeExternalUrl,
} from '../../lib/utils'
import { defaultCategories } from '../../lib/defaults'
import RichTextEditor from '../../components/RichTextEditor'
import ImageField from '../../components/admin/ImageField'
import ArticleConnectors from '../../components/ArticleConnectors'
import { Button, Card, Badge, Field, Toggle, inputClass, labelClass } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'
import Icon from '../../components/Icons'

const emptyForm = {
  title: '',
  slug: '',
  category: 'sports',
  subcategory: '',
  summary: '',
  content: '',
  image_url: '',
  featured: false,
  published: false,
  published_at: '',
  seo_title: '',
  seo_description: '',
  tags: '',
  audio_url: '',
  author_name: '',
  social_links: {
    reddit: '',
    instagram: '',
    twitter: '',
    youtube: '',
    linkedin: '',
    source: '',
  },
}

const CONNECTOR_FIELDS = [
  ['reddit', 'Reddit URL', 'https://www.reddit.com/r/…'],
  ['instagram', 'Instagram URL', 'https://www.instagram.com/p/…'],
  ['twitter', 'X / Twitter URL', 'https://x.com/…'],
  ['youtube', 'YouTube URL', 'https://www.youtube.com/watch?v=…'],
  ['linkedin', 'LinkedIn URL', 'https://www.linkedin.com/posts/…'],
  ['source', 'Original source URL', 'https://…'],
]

function backupKey(id) {
  return `writers-arena:article-backup:${id || 'new'}`
}

function readBackup(id) {
  try {
    const raw = localStorage.getItem(backupKey(id))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && parsed.form ? parsed : null
  } catch {
    return null
  }
}

function nextSundayIso() {
  const d = new Date()
  const day = d.getDay()
  const diff = day === 0 ? 7 : 7 - day
  d.setDate(d.getDate() + diff)
  d.setHours(9, 0, 0, 0)
  return d.toISOString()
}

function tomorrowNineIso() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(9, 0, 0, 0)
  return d.toISOString()
}

function MediaPickerModal({ open, onClose, onSelect, title = 'Choose from Media Library' }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    let cancelled = false
    async function load() {
      setLoading(true)
      const { data } = await supabase
        .from('media')
        .select('id, url, name, alt, created_at')
        .order('created_at', { ascending: false })
        .limit(60)
      if (!cancelled) {
        setItems(data || [])
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [open])

  if (!open) return null

  const filtered = items.filter((m) => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (m.name || '').toLowerCase().includes(q) || (m.alt || '').toLowerCase().includes(q)
  })

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div onClick={onClose} className="absolute inset-0 bg-navy/50 backdrop-blur-[2px]" />
      <div className="relative z-10 flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-md border border-navy/15 bg-white shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-navy/10 px-5 py-4">
          <h2 className="font-display text-2xl text-navy">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="flex h-8 w-8 items-center justify-center border border-navy/20 text-navy hover:bg-navy hover:text-paper"
          >
            <Icon name="close" size={16} />
          </button>
        </header>
        <div className="border-b border-navy/10 px-5 py-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search uploaded images…"
            className={inputClass + ' !mt-0'}
          />
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="py-12 text-center text-sm text-charcoal/55">Loading media…</p>
          ) : filtered.length === 0 ? (
            <p className="py-12 text-center text-sm text-charcoal/55">
              No images found. Upload one from the editor or Media Library.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item)
                    onClose()
                  }}
                  className="group overflow-hidden rounded-sm border border-navy/15 bg-paper text-left transition-all hover:border-navy hover:shadow-md"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-mist">
                    <img
                      src={item.url}
                      alt={item.alt || item.name}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <p className="truncate px-2 py-1.5 text-[11px] font-medium text-navy">
                    {item.name || 'Image'}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Editor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()
  const { categories } = useCategories({ includeInactive: true })

  const [form, setForm] = useState(emptyForm)
  const [slugTouched, setSlugTouched] = useState(false)
  const [hasExtendedCols, setHasExtendedCols] = useState(false)
  const [hasConnectorCol, setHasConnectorCol] = useState(false)
  const [loading, setLoading] = useState(!!id)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [viewMode, setViewMode] = useState('write') // write | split | preview
  const [previewStyle, setPreviewStyle] = useState('newsprint') // editorial | newsprint
  const [mediaTarget, setMediaTarget] = useState(null) // 'cover' | 'body' | null
  const [backup, setBackup] = useState(() => readBackup(id))
  const [lastBackupAt, setLastBackupAt] = useState(null)
  const now = useNow()

  useSEO({ title: `${id ? 'Edit article' : 'Write article'} — Content Studio` })

  useEffect(() => {
    if (!id) return
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase.from('articles').select('*').eq('id', id).single()
      if (cancelled) return
      if (err) {
        setError(err.message)
        setLoading(false)
        return
      }
      setForm({
        title: data.title || '',
        slug: data.slug || '',
        category: data.category || 'sports',
        subcategory: data.subcategory || '',
        summary: data.summary || '',
        content: data.content || '',
        image_url: data.image_url || '',
        featured: !!data.featured,
        published: !!data.published,
        published_at: toLocalInput(data.published_at) || toLocalInput(new Date().toISOString()),
        seo_title: data.seo_title || '',
        seo_description: data.seo_description || '',
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : '',
        audio_url: data.audio_url || '',
        author_name: data.author_name || '',
        social_links: {
          reddit: data.social_links?.reddit || '',
          instagram: data.social_links?.instagram || '',
          twitter: data.social_links?.twitter || '',
          youtube: data.social_links?.youtube || '',
          linkedin: data.social_links?.linkedin || '',
          source: data.social_links?.source || '',
        },
      })
      setHasExtendedCols('audio_url' in data && 'author_name' in data)
      setHasConnectorCol('social_links' in data)
      setSlugTouched(true)
      setDirty(false)
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  useEffect(() => {
    if (!dirty || loading) return
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(backupKey(id), JSON.stringify({ form, savedAt: Date.now() }))
        setLastBackupAt(new Date())
      } catch {
        // storage full / unavailable
      }
    }, 900)
    return () => clearTimeout(timer)
  }, [form, dirty, loading, id])

  useEffect(() => {
    if (!dirty) return
    function onBeforeUnload(e) {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const update = useCallback(
    (key, value) => {
      setForm((prev) => {
        const next = { ...prev, [key]: value }
        if (key === 'title' && !id && !slugTouched) next.slug = slugify(value)
        if (key === 'category') next.subcategory = ''
        return next
      })
      setDirty(true)
    },
    [id, slugTouched]
  )

  const updateConnector = useCallback((key, value) => {
    setForm((prev) => ({
      ...prev,
      social_links: { ...prev.social_links, [key]: value },
    }))
    setDirty(true)
  }, [])

  const categoryList = useMemo(() => {
    const base = categories.length > 0 ? categories : defaultCategories
    const list = [...base]
    if (form.category && !list.some((c) => c.slug === form.category)) {
      list.push({ id: form.category, slug: form.category, name: form.category, subcategories: [] })
    }
    return list
  }, [categories, form.category])

  const selectedCategory = categoryList.find((c) => c.slug === form.category)
  const subcategoryList = useMemo(() => {
    const subs = (selectedCategory?.subcategories || []).map((s) => s.name)
    if (form.subcategory && !subs.includes(form.subcategory)) subs.push(form.subcategory)
    return subs
  }, [selectedCategory, form.subcategory])

  const words = useMemo(() => countWords(form.content), [form.content])
  const minutes = useMemo(() => readingMinutes(form.content), [form.content])

  const scheduledFuture = Boolean(
    form.published_at && new Date(form.published_at).getTime() > now
  )
  const statusLabel = !form.published ? 'draft' : scheduledFuture ? 'scheduled' : 'published'
  const mainButtonLabel = form.published
    ? scheduledFuture
      ? 'Update schedule'
      : 'Update'
    : scheduledFuture
      ? 'Schedule'
      : 'Publish'

  const checklist = [
    { label: 'Headline added', ok: form.title.trim().length > 0 },
    { label: 'Standfirst / summary added', ok: form.summary.trim().length >= 20 },
    { label: 'Body copy written (100+ words)', ok: words >= 100 },
    { label: 'Cover photo added', ok: Boolean(form.image_url.trim()) },
    { label: 'Tags or sub-topic set', ok: Boolean(form.tags.trim() || form.subcategory) },
    { label: 'SEO title under 65 chars', ok: (form.seo_title || form.title).length > 0 && (form.seo_title || form.title).length <= 65 },
  ]
  const readinessScore = Math.round(
    (checklist.filter((c) => c.ok).length / checklist.length) * 100
  )

  function restoreBackup() {
    if (!backup?.form) return
    setForm({ ...emptyForm, ...backup.form, social_links: { ...emptyForm.social_links, ...(backup.form.social_links || {}) } })
    setSlugTouched(!!backup.form.slug)
    setDirty(true)
    setBackup(null)
    toast.success('Local backup restored')
  }

  function discardBackup() {
    try {
      localStorage.removeItem(backupKey(id))
    } catch {
      // ignore
    }
    setBackup(null)
  }

  function handleMediaSelect(item) {
    if (mediaTarget === 'cover') {
      update('image_url', item.url)
      toast.success('Cover image selected')
    } else if (mediaTarget === 'body') {
      const safeAlt = String(item.alt || item.name || '').replace(/"/g, '&quot;')
      update(
        'content',
        `${form.content || ''}<figure><img src="${item.url}" alt="${safeAlt}" /></figure><p></p>`
      )
      toast.success('Image added to article body')
    }
  }

  async function save(publishAction) {
    if (saving) return
    setError('')
    const title = form.title.trim()
    if (!title) {
      setError('Add a title before saving.')
      return
    }
    if (publishAction && !form.summary.trim()) {
      setError('Add a short summary before publishing.')
      return
    }
    if (publishAction && !stripHtml(form.content)) {
      setError('Write some article content before publishing.')
      return
    }

    const finalSlug = slugify(form.slug || title)
    if (!finalSlug) {
      setError('The URL slug is empty. Add a title or a custom slug.')
      return
    }

    const publishIso = fromLocalInput(form.published_at) || new Date().toISOString()
    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)

    const row = {
      title,
      slug: finalSlug,
      category: form.category,
      subcategory: form.subcategory || null,
      summary: form.summary.trim(),
      content: form.content,
      image_url: form.image_url || null,
      featured: !!form.featured,
      published: !!publishAction,
      published_at: publishIso,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      tags,
      reading_minutes: minutes,
    }
    if (hasExtendedCols || form.audio_url.trim()) {
      row.audio_url = form.audio_url.trim() || null
    }
    if (hasExtendedCols || form.author_name.trim()) {
      row.author_name = form.author_name.trim() || null
    }
    const cleanLinks = {}
    for (const [k] of CONNECTOR_FIELDS) {
      const val = normalizeExternalUrl(form.social_links?.[k])
      if (val) cleanLinks[k] = val
    }
    if (hasConnectorCol || Object.keys(cleanLinks).length > 0) {
      row.social_links = cleanLinks
    }

    setSaving(true)
    const result = id
      ? await supabase.from('articles').update(row).eq('id', id)
      : await supabase.from('articles').insert({ ...row, author_id: user?.id || null, view_count: 0 })
    setSaving(false)

    if (result.error) {
      const raw = result.error.message || ''
      const msg = /duplicate key|unique/i.test(raw)
        ? 'That URL slug is already used by another article. Try a different slug.'
        : /social_links|audio_url|author_name/i.test(raw) && /column|schema cache/i.test(raw)
          ? 'Please run the latest Supabase migrations (004 and 005) to save connectors, audio URL, or custom byline.'
          : raw
      setError(msg)
      return
    }

    try {
      localStorage.removeItem(backupKey(id))
    } catch {
      // ignore
    }
    setDirty(false)
    setBackup(null)

    if (!publishAction) toast.success('Draft saved')
    else if (scheduledFuture) toast.success(`Article scheduled for ${formatDate(publishIso, { long: true })}`)
    else toast.success(id && statusLabel === 'published' ? 'Article updated' : 'Article published')

    navigate('/admin/articles')
  }

  function handleBack(e) {
    if (dirty && !window.confirm('You have unsaved changes. Leave this page anyway?')) {
      e.preventDefault()
    }
  }

  if (loading) return <PageLoader label="Loading article…" />

  const previewHtml = DOMPurify.sanitize(form.content || '')
  const previewCard = (
    <article
      className={
        previewStyle === 'newsprint'
          ? 'newsprint border border-[#141414]/25 p-6 shadow-sm md:p-8'
          : 'rounded-md border border-navy/10 bg-white p-6 shadow-sm md:p-8'
      }
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-current/15 pb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] opacity-70">
          {previewStyle === 'newsprint' ? 'Weekly Broadsheet Preview' : 'Editorial Page Preview'}
        </p>
        <div className="flex items-center gap-1">
          {[
            ['newsprint', 'Newspaper'],
            ['editorial', 'Editorial'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setPreviewStyle(key)}
              className={`border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] ${
                previewStyle === key
                  ? 'border-current bg-current/15 font-bold'
                  : 'border-current/25 opacity-65 hover:opacity-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
        {form.title || 'Untitled article'}
      </h1>
      <p className="mt-3 text-[10px] uppercase tracking-[0.2em] opacity-70">
        By {form.author_name || 'Anshuman Aryan'} · {minutes} min read
      </p>
      {form.image_url && (
        <img
          src={form.image_url}
          alt=""
          className={`mt-6 aspect-[16/9] w-full object-cover ${previewStyle === 'newsprint' ? 'np-photo border border-[#141414]/25' : ''}`}
        />
      )}
      {form.summary && (
        <p className={`mt-6 font-display text-xl leading-relaxed ${previewStyle === 'newsprint' ? 'np-dropcap np-justify' : 'italic text-ink/70'}`}>
          {form.summary}
        </p>
      )}
      <div
        className={`article-content mt-6 ${previewStyle === 'newsprint' ? 'newsprint np-justify' : ''}`}
        dangerouslySetInnerHTML={{ __html: previewHtml }}
      />
      <ArticleConnectors
        links={form.social_links}
        variant={previewStyle === 'newsprint' ? 'newsprint' : 'editorial'}
        className="mt-8"
      />
    </article>
  )

  return (
    <>
      <MediaPickerModal
        open={Boolean(mediaTarget)}
        onClose={() => setMediaTarget(null)}
        onSelect={handleMediaSelect}
        title={mediaTarget === 'cover' ? 'Select cover photo' : 'Insert image from Media Library'}
      />

      {/* Sticky action bar docked beneath studio header */}
      <div className="sticky top-[61px] z-20 -mx-4 mb-6 border-b border-navy/10 bg-[#f4f5f8]/95 px-4 py-2.5 backdrop-blur sm:-mx-8 sm:px-8 sm:py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/articles"
              onClick={handleBack}
              className="text-[11px] font-semibold uppercase tracking-[0.18em] text-navy/65 hover:text-navy"
            >
              ← Articles
            </Link>
            <Badge
              tone={statusLabel === 'published' ? 'success' : statusLabel === 'scheduled' ? 'warning' : 'neutral'}
            >
              {statusLabel}
            </Badge>
            <span className="text-xs text-charcoal/50">
              {dirty ? 'Unsaved changes' : lastBackupAt ? 'Saved locally' : 'All changes saved'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex overflow-hidden rounded-sm border border-navy/20 bg-white">
              {[
                ['write', 'Write'],
                ['split', 'Split'],
                ['preview', 'Preview'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setViewMode(key)}
                  className={`px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    viewMode === key ? 'bg-navy text-paper' : 'text-navy/65 hover:bg-mist'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={() => save(false)} disabled={saving}>
              Save draft
            </Button>
            <Button size="sm" onClick={() => save(true)} disabled={saving}>
              {saving ? 'Saving…' : mainButtonLabel}
            </Button>
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-blue">
            Writing Studio
          </p>
          <h1 className="mt-1 font-display text-4xl font-medium leading-tight text-navy">
            {id ? 'Edit article' : 'Write a new article'}
          </h1>
        </div>
        <p className="text-xs font-medium text-charcoal/55">
          {words.toLocaleString('en-IN')} words · {minutes} min read · Readiness {readinessScore}%
        </p>
      </div>

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {backup && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>
            An unsaved local backup from {new Date(backup.savedAt).toLocaleString('en-IN')} was found
            {backup.form?.title ? ` (“${backup.form.title}”)` : ''}.
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={restoreBackup}>
              Restore
            </Button>
            <Button size="sm" variant="ghost" onClick={discardBackup}>
              Discard
            </Button>
          </div>
        </div>
      )}

      <div className={`grid gap-6 ${viewMode === 'split' ? 'lg:grid-cols-1' : 'lg:grid-cols-[minmax(0,1fr)_340px]'}`}>
        {/* Main column */}
        <div className="min-w-0 space-y-5">
          <div className="rounded-md border border-navy/10 bg-white p-5 shadow-[0_1px_3px_rgba(14,30,61,0.04)]">
            <label className="block">
              <span className="sr-only">Title</span>
              <input
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder="Write a compelling headline…"
                className="w-full border-none bg-transparent font-display text-3xl font-medium leading-tight text-navy outline-none placeholder:text-navy/25 sm:text-4xl md:text-5xl"
              />
            </label>

            <label className="mt-4 block border-t border-navy/10 pt-4">
              <div className="flex items-center justify-between">
                <span className={labelClass}>Short summary / standfirst</span>
                <span className="text-[10px] text-charcoal/45">
                  {form.summary.length} chars
                </span>
              </div>
              <textarea
                value={form.summary}
                onChange={(e) => update('summary', e.target.value)}
                rows={3}
                placeholder="A short teaser shown on cards, the weekly broadsheet, and at the top of the article."
                className={inputClass + ' resize-y'}
              />
            </label>
          </div>

          {viewMode === 'preview' ? (
            previewCard
          ) : viewMode === 'split' ? (
            <div className="grid gap-5 xl:grid-cols-2">
              <RichTextEditor
                value={form.content}
                onChange={(html) => update('content', html)}
                placeholder="Tell your story…"
                onOpenMediaPicker={() => setMediaTarget('body')}
              />
              <div className="xl:sticky xl:top-[128px] xl:max-h-[calc(100vh-150px)] xl:overflow-y-auto">
                {previewCard}
              </div>
            </div>
          ) : (
            <RichTextEditor
              value={form.content}
              onChange={(html) => update('content', html)}
              placeholder="Tell your story…"
              onOpenMediaPicker={() => setMediaTarget('body')}
            />
          )}
        </div>

        {/* Sidebar */}
        <aside className={`space-y-5 ${viewMode === 'split' ? 'grid gap-5 sm:grid-cols-2 xl:grid-cols-3 sm:space-y-0' : ''}`}>
          <Card title="Readiness" description={`${readinessScore}% complete for publishing`}>
            <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-mist">
              <div
                className="h-full bg-navy transition-all duration-300"
                style={{ width: `${readinessScore}%` }}
              />
            </div>
            <ul className="space-y-2 text-xs text-charcoal/70">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-center gap-2">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                      item.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-mist text-navy/40'
                    }`}
                  >
                    {item.ok ? '✓' : '·'}
                  </span>
                  <span className={item.ok ? 'text-navy' : ''}>{item.label}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="Publishing" padded={false}>
            <div className="space-y-4 p-5">
              <Toggle
                checked={form.featured}
                onChange={(v) => update('featured', v)}
                label="Feature in slider"
                description="Shows in the hero slider on category pages."
              />

              <label className="block">
                <span className={labelClass}>Publish date &amp; time</span>
                <input
                  type="datetime-local"
                  value={form.published_at}
                  onChange={(e) => update('published_at', e.target.value)}
                  className={inputClass}
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => update('published_at', toLocalInput(new Date().toISOString()))}
                    className="border border-navy/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy/70 hover:border-navy hover:text-navy"
                  >
                    Now
                  </button>
                  <button
                    type="button"
                    onClick={() => update('published_at', toLocalInput(tomorrowNineIso()))}
                    className="border border-navy/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy/70 hover:border-navy hover:text-navy"
                  >
                    Tomorrow 9 AM
                  </button>
                  <button
                    type="button"
                    onClick={() => update('published_at', toLocalInput(nextSundayIso()))}
                    className="border border-navy/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-navy/70 hover:border-navy hover:text-navy"
                  >
                    Next Sunday
                  </button>
                </div>
              </label>

              <div className="rounded-sm bg-mist/70 p-3 text-xs leading-relaxed text-charcoal/70">
                {form.published
                  ? scheduledFuture
                    ? 'Scheduled — goes live automatically at the chosen time.'
                    : 'Live on the website right now.'
                  : 'Saved as a draft (visible only to admins via preview).'}
              </div>
            </div>
          </Card>

          <Card title="Cover image">
            <ImageField
              label="Cover photo"
              value={form.image_url}
              onChange={(url) => update('image_url', url)}
            />
            <div className="mt-3 space-y-2 border-t border-navy/10 pt-3">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setMediaTarget('cover')}
              >
                Choose from Media Library
              </Button>
              <Field label="Or paste image URL">
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) => update('image_url', e.target.value)}
                  placeholder="https://…"
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          <Card title="Organise" padded={false}>
            <div className="space-y-4 p-5">
              <Field label="Category / section">
                <select
                  value={form.category}
                  onChange={(e) => update('category', e.target.value)}
                  className={inputClass}
                >
                  {categoryList.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Sub-topic">
                <select
                  value={form.subcategory}
                  onChange={(e) => update('subcategory', e.target.value)}
                  className={inputClass}
                >
                  <option value="">None</option>
                  {subcategoryList.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="URL slug" hint="Changing this after publishing breaks old links.">
                <div className="flex gap-2">
                  <input
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true)
                      update('slug', e.target.value)
                    }}
                    placeholder="article-url-slug"
                    className={inputClass + ' min-w-0 flex-1'}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setSlugTouched(true)
                      update('slug', slugify(form.title))
                    }}
                    className="mt-1.5 shrink-0 rounded-sm border border-navy/20 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-navy/70 hover:border-navy hover:text-navy"
                  >
                    Auto
                  </button>
                </div>
              </Field>

              <Field label="Tags" hint="Comma separated, e.g. NFL, analysis">
                <input
                  value={form.tags}
                  onChange={(e) => update('tags', e.target.value)}
                  placeholder="NFL, analysis"
                  className={inputClass}
                />
              </Field>

              <Field label="Byline / author" hint="Optional override; defaults to Anshuman Aryan.">
                <input
                  value={form.author_name}
                  onChange={(e) => update('author_name', e.target.value)}
                  placeholder="Anshuman Aryan"
                  className={inputClass}
                />
              </Field>

              <Field label="Audio narration URL" hint="Optional MP3/M4A link for a Listen player.">
                <input
                  type="url"
                  value={form.audio_url}
                  onChange={(e) => update('audio_url', e.target.value)}
                  placeholder="https://…/audio.mp3"
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          <Card title="Connectors" description="Link Reddit posts, Instagram reels/posts, threads or sources.">
            <div className="space-y-3">
              {CONNECTOR_FIELDS.map(([key, label, placeholder]) => (
                <Field key={key} label={label}>
                  <input
                    type="url"
                    value={form.social_links?.[key] || ''}
                    onChange={(e) => updateConnector(key, e.target.value)}
                    placeholder={placeholder}
                    className={inputClass}
                  />
                </Field>
              ))}
            </div>
          </Card>

          <Card title="SEO" padded={false}>
            <div className="space-y-4 p-5">
              <Field
                label="SEO title"
                hint={`${(form.seo_title || form.title || '').length}/60 characters recommended`}
              >
                <input
                  value={form.seo_title}
                  onChange={(e) => update('seo_title', e.target.value)}
                  placeholder={form.title || 'Defaults to the article title'}
                  className={inputClass}
                />
              </Field>
              <Field
                label="Meta description"
                hint={`${(form.seo_description || form.summary || '').length}/160 characters recommended`}
              >
                <textarea
                  value={form.seo_description}
                  onChange={(e) => update('seo_description', e.target.value)}
                  rows={3}
                  placeholder={form.summary || 'Defaults to the short summary'}
                  className={inputClass + ' resize-y'}
                />
              </Field>

              {(form.seo_title || form.title) && (
                <div className="rounded-sm border border-navy/10 bg-paper p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-navy/45">Search preview</p>
                  <p className="mt-1 truncate text-xs text-emerald-700">
                    anshuman-aryan.vercel.app › article › {form.slug || slugify(form.title) || 'slug'}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-[#1a0dab]">
                    {form.seo_title || form.title || 'Article title'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-charcoal/60">
                    {form.seo_description ||
                      form.summary ||
                      'Add a meta description to control how this appears in search.'}
                  </p>
                </div>
              )}
            </div>
          </Card>
        </aside>
      </div>
    </>
  )
}
