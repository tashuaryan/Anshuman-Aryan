import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { uploadImage, deleteImage } from '../../lib/uploadImage'
import { useToast } from '../../context/ToastContext'
import { useSEO } from '../../hooks/useSEO'
import { formatDate } from '../../lib/utils'
import { PageHeader, Button, EmptyState, inputClass } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

async function fetchMediaRows() {
  const { data, error } = await supabase
    .from('media')
    .select('*')
    .order('created_at', { ascending: false })
  return { data: data || [], error }
}

export default function MediaLibrary() {
  const toast = useToast()
  const inputRef = useRef(null)
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [query, setQuery] = useState('')

  useSEO({ title: 'Media library — Content Studio' })

  const load = useCallback(async () => {
    const { data, error: err } = await fetchMediaRows()
    if (err) setError(err.message)
    else {
      setError('')
      setMedia(data)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadInitial() {
      const { data, error: err } = await fetchMediaRows()
      if (cancelled) return
      if (err) setError(err.message)
      else setMedia(data)
      setLoading(false)
    }
    loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  async function handleFiles(e) {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return
    setUploading(true)
    let ok = 0
    for (const file of files) {
      try {
        await uploadImage(file, { alt: file.name.replace(/\.[^.]+$/, '') })
        ok += 1
      } catch (err) {
        toast.error(`${file.name}: ${err.message}`)
      }
    }
    setUploading(false)
    if (ok > 0) {
      toast.success(`${ok} image${ok > 1 ? 's' : ''} uploaded`)
      await load()
    }
  }

  async function copyUrl(item) {
    try {
      await navigator.clipboard.writeText(item.url)
      toast.success('Image URL copied')
    } catch {
      toast.error('Could not copy URL')
    }
  }

  async function editAlt(item) {
    const next = window.prompt('Alt text (describe the image for accessibility)', item.alt || '')
    if (next === null) return
    setBusyId(item.id)
    const { error: err } = await supabase.from('media').update({ alt: next.trim() }).eq('id', item.id)
    setBusyId(null)
    if (err) return toast.error(err.message)
    setMedia((list) => list.map((m) => (m.id === item.id ? { ...m, alt: next.trim() } : m)))
    toast.success('Alt text updated')
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.name}"? If it is used in an article, that image will stop appearing.`)) return
    setBusyId(item.id)
    try {
      await deleteImage(item.path)
      setMedia((list) => list.filter((m) => m.id !== item.id))
      toast.success('Image deleted')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const filtered = media.filter((m) => {
    if (!query.trim()) return true
    const q = query.trim().toLowerCase()
    return (m.name || '').toLowerCase().includes(q) || (m.alt || '').toLowerCase().includes(q)
  })

  const totalBytes = media.reduce((sum, m) => sum + (m.size || 0), 0)

  return (
    <>
      <PageHeader
        kicker="Website"
        title="Media library"
        description="All images uploaded from the editor, cover pickers and this page. Copy a URL or remove unused files."
        actions={
          <>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
              multiple
              onChange={handleFiles}
              className="hidden"
            />
            <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
              {uploading ? 'Uploading…' : '＋ Upload images'}
            </Button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or alt text…"
          className={inputClass + ' mt-0 max-w-sm'}
          aria-label="Search media"
        />
        <span className="text-sm text-ink/50">
          {media.length} images · {formatBytes(totalBytes)} total
        </span>
      </div>

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <PageLoader label="Loading media…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title={media.length === 0 ? 'No images yet' : 'No matching images'}
          description={
            media.length === 0
              ? 'Upload images here, or add them while writing an article. Recommended: JPG/PNG/WEBP under 10 MB.'
              : 'Try a different search.'
          }
          action={
            media.length === 0 ? (
              <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
                Upload images
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`overflow-hidden rounded-md border border-ink/10 bg-white transition-opacity ${
                busyId === item.id ? 'opacity-60' : ''
              }`}
            >
              <a href={item.url} target="_blank" rel="noreferrer" className="block aspect-[4/3] bg-sand">
                <img src={item.url} alt={item.alt || item.name} className="h-full w-full object-cover" loading="lazy" />
              </a>
              <div className="p-3">
                <p className="truncate text-sm font-medium" title={item.name}>
                  {item.name || item.path}
                </p>
                <p className="mt-0.5 truncate text-xs text-ink/45">
                  {formatBytes(item.size)}
                  {item.size ? ' · ' : ''}
                  {formatDate(item.created_at)}
                </p>
                {item.alt && (
                  <p className="mt-1 line-clamp-1 text-xs text-ink/50" title={item.alt}>
                    Alt: {item.alt}
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => copyUrl(item)}>
                    Copy URL
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => editAlt(item)}>
                    Alt
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => remove(item)} disabled={busyId === item.id}>
                    Delete
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
