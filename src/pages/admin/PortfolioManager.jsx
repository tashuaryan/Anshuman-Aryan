import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../context/ToastContext'
import { useSEO } from '../../hooks/useSEO'
import { normalizeExternalUrl } from '../../lib/utils'
import ImageField from '../../components/admin/ImageField'
import { PageHeader, Card, Button, Field, EmptyState, inputClass } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

const sections = [
  {
    key: 'highlights',
    table: 'portfolio_highlights',
    label: 'Highlights',
    sortable: true,
    primary: 'value',
    subtitle: 'label',
    empty: { value: '', label: '' },
    fields: [
      { name: 'value', label: 'Big number / value', placeholder: '500K+', required: true },
      { name: 'label', label: 'Label', placeholder: 'Pageviews on MSN articles', required: true },
    ],
  },
  {
    key: 'experiences',
    table: 'experiences',
    label: 'Experience',
    sortable: true,
    primary: 'org',
    subtitle: 'role',
    empty: { org: '', role: '', dates: '', points: [] },
    fields: [
      { name: 'org', label: 'Organisation', required: true },
      { name: 'role', label: 'Role / title' },
      { name: 'dates', label: 'Dates', placeholder: 'Mar 2026 - Present' },
      { name: 'points', label: 'Bullet points (one per line)', type: 'list', rows: 5 },
    ],
  },
  {
    key: 'skills',
    table: 'skills',
    label: 'Skills',
    sortable: true,
    primary: 'name',
    subtitle: 'category',
    empty: { name: '', category: '' },
    fields: [
      { name: 'name', label: 'Skill', required: true },
      { name: 'category', label: 'Category (optional)', placeholder: 'e.g. SEO' },
    ],
  },
  {
    key: 'education',
    table: 'education',
    label: 'Education',
    sortable: true,
    primary: 'school',
    subtitle: 'detail',
    empty: { school: '', detail: '', dates: '' },
    fields: [
      { name: 'school', label: 'Degree / qualification', required: true },
      { name: 'detail', label: 'Institution / details' },
      { name: 'dates', label: 'Dates / score', placeholder: 'Jul 2021 - Jun 2025 | CGPA 7.57 / 10' },
    ],
  },
  {
    key: 'certifications',
    table: 'certifications',
    label: 'Certifications',
    sortable: true,
    primary: 'title',
    subtitle: 'issuer',
    empty: { title: '', issuer: '', date: '' },
    fields: [
      { name: 'title', label: 'Certification title', required: true },
      { name: 'issuer', label: 'Issuer / platform' },
      { name: 'date', label: 'Date / result', placeholder: 'July 2026' },
    ],
  },
  {
    key: 'clips',
    table: 'published_clips',
    label: 'Published Clips',
    sortable: true,
    primary: 'title',
    subtitle: 'publication',
    empty: { title: '', publication: '', url: '', published_date: '', views_badge: '', excerpt: '' },
    fields: [
      { name: 'title', label: 'Headline / clip title', required: true },
      { name: 'publication', label: 'Publication (e.g. MSN, Reddit)', required: true },
      { name: 'url', label: 'External article link', placeholder: 'https://…', required: true },
      { name: 'published_date', label: 'Date / month', placeholder: 'Mar 2026' },
      { name: 'views_badge', label: 'Reach badge (optional)', placeholder: '500K+ views' },
      { name: 'excerpt', label: 'Short summary', type: 'textarea', rows: 2 },
    ],
  },
  {
    key: 'travel',
    table: 'travel_places',
    label: 'Travel',
    sortable: true,
    primary: 'name',
    subtitle: 'caption',
    empty: { name: '', caption: '', visited_on: '', story: '', image_url: '' },
    fields: [
      { name: 'name', label: 'Place name', required: true },
      { name: 'visited_on', label: 'Date / season (optional)', placeholder: 'Oct 2026' },
      { name: 'caption', label: 'Short caption' },
      { name: 'story', label: 'Travel note (optional)', type: 'textarea', rows: 3 },
      { name: 'image_url', label: 'Photo', type: 'image' },
    ],
  },
  {
    key: 'song',
    table: 'song_of_day',
    label: 'Song of the Week',
    sortable: false,
    primary: 'title',
    subtitle: 'artist',
    empty: { title: '', artist: '', why: '', listen_url: '', cover_url: '', is_active: true },
    fields: [
      { name: 'title', label: 'Song title', required: true },
      { name: 'artist', label: 'Artist' },
      { name: 'why', label: 'Why this song?', type: 'textarea', rows: 3 },
      { name: 'listen_url', label: 'Listen link', placeholder: 'https://open.spotify.com/…' },
      { name: 'cover_url', label: 'Cover art', type: 'image' },
      { name: 'is_active', label: 'Show on portfolio', type: 'checkbox' },
    ],
  },
]

function toForm(section, item) {
  const base = item || section.empty
  const out = {}
  for (const f of section.fields) {
    const value = base[f.name]
    if (f.type === 'list') out[f.name] = Array.isArray(value) ? value.join('\n') : ''
    else if (f.type === 'checkbox') out[f.name] = value === undefined ? true : !!value
    else out[f.name] = value ?? ''
  }
  return out
}

async function fetchAllPortfolio() {
  const results = await Promise.all(
    sections.map((s) => {
      const q = s.sortable
        ? supabase.from(s.table).select('*').order('sort_order', { ascending: true })
        : supabase.from(s.table).select('*').order('created_at', { ascending: false })
      return q
    })
  )
  // Ignore missing table error for newly added published_clips until migration 004 is applied.
  const firstError = results.find((r, i) => r.error && sections[i].key !== 'clips')?.error
  const next = {}
  sections.forEach((s, i) => {
    next[s.key] = results[i].error ? [] : results[i].data || []
  })
  return { next, error: firstError ? firstError.message : '' }
}

export default function PortfolioManager() {
  const toast = useToast()
  const [activeKey, setActiveKey] = useState('highlights')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // { item: null | row }
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)

  const section = sections.find((s) => s.key === activeKey)

  useSEO({ title: 'Portfolio — Content Studio' })

  const load = useCallback(async () => {
    const { next, error: err } = await fetchAllPortfolio()
    setError(err)
    setData(next)
    setLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadInitial() {
      const { next, error: err } = await fetchAllPortfolio()
      if (cancelled) return
      setError(err)
      setData(next)
      setLoading(false)
    }
    loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  function switchTab(key) {
    setActiveKey(key)
    setEditing(null)
    setForm({})
  }

  function startAdd() {
    setEditing({ item: null })
    setForm(toForm(section, null))
  }

  function startEdit(item) {
    setEditing({ item })
    setForm(toForm(section, item))
  }

  async function submit(e) {
    e.preventDefault()
    if (saving) return

    const payload = {}
    for (const f of section.fields) {
      const raw = form[f.name]
      if (f.type === 'list') {
        payload[f.name] = String(raw || '')
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean)
      } else if (f.type === 'checkbox') {
        payload[f.name] = !!raw
      } else if (f.name === 'url' || f.name === 'listen_url') {
        payload[f.name] = normalizeExternalUrl(raw)
      } else {
        payload[f.name] = String(raw || '').trim()
      }
    }

    if (!payload[section.primary]) {
      toast.error('Please fill in the required field.')
      return
    }
    const requiredMissing = section.fields.find(
      (f) => f.required && (!payload[f.name] || (Array.isArray(payload[f.name]) && payload[f.name].length === 0))
    )
    if (requiredMissing) {
      toast.error(`Please fill in "${requiredMissing.label}".`)
      return
    }

    // Empty optional values become null for cleaner data.
    for (const f of section.fields) {
      if (f.type !== 'checkbox' && f.type !== 'list' && !f.required && payload[f.name] === '') {
        payload[f.name] = null
      }
    }

    setSaving(true)
    let error
    let savedId = editing?.item?.id || null

    if (editing?.item) {
      const res = await supabase.from(section.table).update(payload).eq('id', editing.item.id)
      error = res.error
    } else {
      if (section.sortable) {
        const maxOrder = (data[section.key] || []).reduce((m, it) => Math.max(m, it.sort_order || 0), 0)
        payload.sort_order = maxOrder + 1
      }
      const res = await supabase.from(section.table).insert(payload).select('id').single()
      error = res.error
      savedId = res.data?.id
    }

    if (!error && section.key === 'song' && payload.is_active && savedId) {
      const res = await supabase.from('song_of_day').update({ is_active: false }).neq('id', savedId)
      if (res.error) error = res.error
    }

    setSaving(false)
    if (error) {
      const msg = /published_clips|visited_on|story/i.test(error.message || '') && /does not exist|schema cache/i.test(error.message || '')
        ? 'Please run migration 20261226000004_editorial_features.sql in Supabase SQL Editor first.'
        : error.message
      toast.error(msg)
      return
    }
    toast.success(editing?.item ? 'Saved' : 'Added')
    setEditing(null)
    setForm({})
    load()
  }

  async function remove(item) {
    const label = item[section.primary] || 'this item'
    if (!window.confirm(`Delete "${label}"?`)) return
    const { error: err } = await supabase.from(section.table).delete().eq('id', item.id)
    if (err) return toast.error(err.message)
    toast.success('Deleted')
    load()
  }

  async function move(index, dir) {
    const target = index + dir
    const items = data[section.key] || []
    if (target < 0 || target >= items.length) return
    const reordered = [...items]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    const updates = reordered.map((item, i) => {
      if (item.sort_order === i + 1) return null
      return supabase.from(section.table).update({ sort_order: i + 1 }).eq('id', item.id)
    })
    const results = await Promise.all(updates.filter(Boolean))
    const firstErr = results.find((r) => r.error)?.error
    if (firstErr) toast.error(firstErr.message)
    load()
  }

  const items = data[activeKey] || []

  return (
    <>
      <PageHeader
        kicker="Website"
        title="Portfolio"
        description="Everything on the portfolio page is managed here — highlights, experience, skills, education, certifications, published clips, travel posts and the song of the week."
        actions={<Button onClick={startAdd}>＋ Add to {section.label}</Button>}
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {sections.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => switchTab(s.key)}
            className={
              'rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ' +
              (activeKey === s.key
                ? 'border-ink bg-ink text-paper'
                : 'border-ink/15 bg-white text-ink/60 hover:border-accent hover:text-accent')
            }
          >
            {s.label}
            <span className="ml-1.5 opacity-60">{(data[s.key] || []).length}</span>
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {editing && (
        <Card
          title={editing.item ? `Edit ${section.label}` : `Add to ${section.label}`}
          className="mb-6"
          actions={
            <>
              <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={submit} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </Button>
            </>
          }
        >
          <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
            {section.fields.map((f) => {
              if (f.type === 'image') {
                return (
                  <div key={f.name} className="md:col-span-2 md:max-w-sm">
                    <ImageField
                      label={f.label}
                      value={form[f.name] || ''}
                      onChange={(url) => setForm((prev) => ({ ...prev, [f.name]: url }))}
                      aspect="aspect-[4/3]"
                    />
                  </div>
                )
              }
              if (f.type === 'checkbox') {
                return (
                  <label key={f.name} className="flex items-center gap-3 self-end pb-2 text-sm">
                    <input
                      type="checkbox"
                      checked={!!form[f.name]}
                      onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.checked }))}
                      className="h-4 w-4"
                    />
                    {f.label}
                  </label>
                )
              }
              if (f.type === 'textarea' || f.type === 'list') {
                return (
                  <Field
                    key={f.name}
                    label={f.label}
                    hint={f.type === 'list' ? 'Each line becomes a bullet point.' : undefined}
                    className={section.fields.length > 2 ? 'md:col-span-2' : ''}
                  >
                    <textarea
                      value={form[f.name] || ''}
                      onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                      rows={f.rows || 4}
                      placeholder={f.placeholder}
                      className={inputClass + ' resize-y'}
                    />
                  </Field>
                )
              }
              return (
                <Field key={f.name} label={f.label}>
                  <input
                    value={form[f.name] || ''}
                    onChange={(e) => setForm((prev) => ({ ...prev, [f.name]: e.target.value }))}
                    placeholder={f.placeholder}
                    className={inputClass}
                  />
                </Field>
              )
            })}
            <div className="md:col-span-2 md:hidden">
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <PageLoader label="Loading portfolio…" />
      ) : items.length === 0 ? (
        <EmptyState
          title={`No ${section.label.toLowerCase()} yet`}
          description="Add your first entry — it will appear on the public portfolio page immediately."
          action={<Button onClick={startAdd}>＋ Add entry</Button>}
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <article
              key={item.id}
              className="flex flex-wrap items-center gap-4 rounded-md border border-ink/10 bg-white p-4"
            >
              {item.image_url || item.cover_url ? (
                <img
                  src={item.image_url || item.cover_url}
                  alt=""
                  className="h-16 w-16 shrink-0 rounded-sm object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand font-display text-lg text-ink/45">
                  {index + 1}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-xl leading-tight">
                  {item[section.primary] || 'Untitled'}
                  {section.key === 'song' && item.is_active ? (
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-sans font-semibold uppercase tracking-wider text-emerald-700">
                      Active
                    </span>
                  ) : null}
                </p>
                {section.subtitle && item[section.subtitle] && (
                  <p className="mt-0.5 truncate text-sm text-ink/55">{item[section.subtitle]}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {section.sortable && (
                  <>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => move(index, -1)}
                      disabled={index === 0}
                      aria-label="Move up"
                    >
                      ↑
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => move(index, 1)}
                      disabled={index === items.length - 1}
                      aria-label="Move down"
                    >
                      ↓
                    </Button>
                  </>
                )}
                <Button size="sm" variant="outline" onClick={() => startEdit(item)}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => remove(item)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
