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
} from '../../lib/utils'
import { defaultCategories } from '../../lib/defaults'
import RichTextEditor from '../../components/RichTextEditor'
import ImageField from '../../components/admin/ImageField'
import { Button, Card, Badge, Field, Toggle, inputClass, labelClass } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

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
  const [previewMode, setPreviewMode] = useState(false)
  const [backup, setBackup] = useState(() => readBackup(id))
  const [lastBackupAt, setLastBackupAt] = useState(null)
  const now = useNow()

  useSEO({ title: `${id ? 'Edit article' : 'New article'} — Content Studio` })

  // Load existing article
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

  // Debounced local backup while editing (protects unsaved work)
  useEffect(() => {
    if (!dirty || loading) return
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(
          backupKey(id),
          JSON.stringify({ form, savedAt: Date.now() })
        )
        setLastBackupAt(new Date())
      } catch {
        // storage full / unavailable
      }
    }, 900)
    return () => clearTimeout(timer)
  }, [form, dirty, loading, id])

  // Warn before closing tab with unsaved changes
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

  function restoreBackup() {
    if (!backup?.form) return
    setForm({ ...emptyForm, ...backup.form })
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
      const val = String(form.social_links?.[k] || '').trim()
      if (val) cleanLinks[k] = /^https?:\/\//i.test(val) ? val : `https://${val}`
    }
    if (hasConnectorCol || Object.keys(cleanLinks).length > 0) {
      row.social_links = cleanLinks
    }

    setSaving(true)
    let result
    if (id) {
      result = await supabase.from('articles').update(row).eq('id', id)
    } else {
      result = await supabase
        .from('articles')
        .insert({ ...row, author_id: user?.id || null, view_count: 0 })
    }
    setSaving(false)

    if (result.error) {
      const msg = /duplicate key|unique/i.test(result.error.message)
        ? 'That URL slug is already used by another article. Try a different slug.'
        : result.error.message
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

  return (
    <>
      {/* Sticky action bar */}
      <div className="sticky top-0 z-30 -mx-5 mb-6 border-b border-ink/10 bg-[#f6f7fb]/95 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link
              to="/admin/articles"
              onClick={handleBack}
              className="text-xs font-semibold uppercase tracking-[0.18em] text-ink/60 hover:text-accent"
            >
              ← Articles
            </Link>
            <Badge
              tone={statusLabel === 'published' ? 'success' : statusLabel === 'scheduled' ? 'warning' : 'neutral'}
            >
              {statusLabel}
            </Badge>
            <span className="text-xs text-ink/45">
              {dirty ? 'Unsaved changes' : lastBackupAt ? 'Saved locally' : 'All changes saved'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setPreviewMode((v) => !v)}>
              {previewMode ? 'Back to editing' : 'Preview'}
            </Button>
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">Writing studio</p>
          <h1 className="mt-1 font-display text-4xl leading-tight">{id ? 'Edit article' : 'New article'}</h1>
        </div>
        <p className="text-xs text-ink/45">
          {words.toLocaleString('en-IN')} words · {minutes} min read
        </p>
      </div>

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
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

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Main column */}
        <div className="min-w-0 space-y-5">
          <div className="rounded-md border border-ink/10 bg-white p-5">
            <label className="block">
              <span className="sr-only">Title</span>
              <input
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                placeholder="Article headline…"
                className="w-full border-none bg-transparent font-display text-4xl leading-tight outline-none placeholder:text-ink/25 md:text-5xl"
              />
            </label>

            <label className="mt-4 block border-t border-ink/10 pt-4">
              <span className={labelClass}>Short summary / standfirst</span>
              <textarea
                value={form.summary}
                onChange={(e) => update('summary', e.target.value)}
                rows={3}
                placeholder="A short teaser shown on cards, the slider and at the top of the article."
                className={inputClass + ' resize-y'}
              />
            </label>
          </div>

          {previewMode ? (
            <article className="rounded-md border border-ink/10 bg-white p-6 md:p-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">Live preview</p>
              <h1 className="mt-4 font-display text-4xl leading-tight md:text-5xl">
                {form.title || 'Untitled article'}
              </h1>
              {form.image_url && <img src={form.image_url} alt="" className="mt-6 w-full" />}
              {form.summary && (
                <p className="mt-6 font-display text-2xl italic leading-relaxed text-ink/70">{form.summary}</p>
              )}
              <div
                className="article-content mt-6"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </article>
          ) : (
            <div className={previewMode ? 'hidden' : ''}>
              <RichTextEditor
                value={form.content}
                onChange={(html) => update('content', html)}
                placeholder="Tell your story…"
              />
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          <Card title="Publishing" padded={false}>
            <div className="space-y-4 p-5">
              <Toggle
                checked={form.featured}
                onChange={(v) => update('featured', v)}
                label="Feature in slider"
                description="Shows in the big slider on home and category pages."
              />

              <label className="block">
                <span className={labelClass}>Publish date & time</span>
                <input
                  type="datetime-local"
                  value={form.published_at}
                  onChange={(e) => update('published_at', e.target.value)}
                  className={inputClass}
                />
                <span className="mt-1.5 block text-xs text-ink/45">
                  Set a future date and press {scheduledFuture ? '“Schedule”' : '“Publish”'} to schedule it.
                </span>
              </label>

              <div className="rounded-sm bg-sand/70 p-3 text-xs leading-relaxed text-ink/60">
                {form.published
                  ? scheduledFuture
                    ? 'This article is scheduled. It will go live automatically at the chosen time.'
                    : 'This article is live on the website.'
                  : 'This article is a draft and only visible to admins via preview.'}
              </div>
            </div>
          </Card>

          <Card title="Cover image">
            <ImageField
              label="Cover photo"
              value={form.image_url}
              onChange={(url) => update('image_url', url)}
            />
          </Card>

          <Card title="Organise" padded={false}>
            <div className="space-y-4 p-5">
              <Field label="Category">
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

              <Field label="URL slug" hint="Changing this after publishing will break old links.">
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
                    className="mt-1.5 shrink-0 rounded-sm border border-ink/15 px-2.5 text-[11px] uppercase tracking-widest text-ink/60 hover:border-accent hover:text-accent"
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

              <Field label="Audio narration URL" hint="Optional MP3/M4A link to show a Listen player.">
                <input
                  value={form.audio_url}
                  onChange={(e) => update('audio_url', e.target.value)}
                  placeholder="https://…/audio.mp3"
                  className={inputClass}
                />
              </Field>
            </div>
          </Card>

          <Card title="Connectors" description="Link Reddit posts, Instagram reels/posts, threads or source articles.">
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
                <div className="rounded-sm border border-ink/10 bg-paper p-3">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-ink/40">Search preview</p>
                  <p className="mt-1 truncate text-xs text-emerald-700">
                    anshuman-aryan.vercel.app › article › {form.slug || slugify(form.title) || 'slug'}
                  </p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-[#1a0dab]">
                    {form.seo_title || form.title || 'Article title'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-ink/55">
                    {form.seo_description || form.summary || 'Add a meta description to control how this appears in search.'}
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
