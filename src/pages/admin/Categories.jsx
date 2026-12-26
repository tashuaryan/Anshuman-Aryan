import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useToast } from '../../context/ToastContext'
import { useSEO } from '../../hooks/useSEO'
import { useSiteData } from '../../context/SiteDataContext'
import { slugify } from '../../lib/utils'
import {
  PageHeader,
  Card,
  Badge,
  Button,
  Field,
  Toggle,
  EmptyState,
  inputClass,
} from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

const emptyCategory = {
  name: '',
  slug: '',
  kicker: '',
  description: '',
  accent: '#14264a',
  sort_order: 0,
  is_active: true,
}

function SubcategoryRow({ sub, onChanged }) {
  const toast = useToast()
  const [name, setName] = useState(sub.name)
  const [slug, setSlug] = useState(sub.slug)
  const [order, setOrder] = useState(sub.sort_order)
  const [busy, setBusy] = useState(false)
  const dirty = name !== sub.name || slug !== sub.slug || Number(order) !== sub.sort_order

  async function save() {
    if (!name.trim()) return toast.error('Sub-topic name is required')
    setBusy(true)
    const { error } = await supabase
      .from('subcategories')
      .update({ name: name.trim(), slug: slugify(slug || name), sort_order: Number(order) || 0 })
      .eq('id', sub.id)
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success('Sub-topic updated')
    onChanged()
  }

  async function remove() {
    if (!window.confirm(`Delete sub-topic "${sub.name}"?`)) return
    setBusy(true)
    const { error } = await supabase.from('subcategories').delete().eq('id', sub.id)
    setBusy(false)
    if (error) return toast.error(error.message)
    toast.success('Sub-topic deleted')
    onChanged()
  }

  return (
    <div className="flex flex-wrap items-end gap-2 border-b border-ink/5 py-2 last:border-0">
      <Field label="Name" className="min-w-[140px] flex-1">
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Slug" className="w-36">
        <input value={slug} onChange={(e) => setSlug(e.target.value)} className={inputClass} />
      </Field>
      <Field label="Order" className="w-20">
        <input
          type="number"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Button size="sm" variant="outline" onClick={save} disabled={busy || !dirty}>
        Save
      </Button>
      <Button size="sm" variant="danger" onClick={remove} disabled={busy}>
        Delete
      </Button>
    </div>
  )
}

function AddSubcategory({ categoryId, onCreated }) {
  const toast = useToast()
  const [name, setName] = useState('')
  const [order, setOrder] = useState(0)
  const [busy, setBusy] = useState(false)

  async function add(e) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    const { error } = await supabase.from('subcategories').insert({
      category_id: categoryId,
      name: name.trim(),
      slug: slugify(name),
      sort_order: Number(order) || 0,
    })
    setBusy(false)
    if (error) {
      toast.error(/duplicate/i.test(error.message) ? 'A sub-topic with this name already exists.' : error.message)
      return
    }
    setName('')
    setOrder(0)
    toast.success('Sub-topic added')
    onCreated()
  }

  return (
    <form onSubmit={add} className="mt-4 flex flex-wrap items-end gap-2 rounded-sm bg-sand/60 p-3">
      <Field label="New sub-topic" className="min-w-[160px] flex-1">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Cricket"
          className={inputClass}
        />
      </Field>
      <Field label="Order" className="w-20">
        <input
          type="number"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
          className={inputClass}
        />
      </Field>
      <Button type="submit" size="sm" disabled={busy || !name.trim()}>
        {busy ? 'Adding…' : 'Add'}
      </Button>
    </form>
  )
}

async function fetchAllCategories() {
  const [catsRes, subsRes] = await Promise.all([
    supabase.from('categories').select('*').order('sort_order', { ascending: true }),
    supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
  ])
  if (catsRes.error || subsRes.error) {
    return {
      error: catsRes.error?.message || subsRes.error?.message || 'Failed to load categories',
      categories: [],
    }
  }
  const subs = subsRes.data || []
  return {
    error: '',
    categories: (catsRes.data || []).map((c) => ({
      ...c,
      subcategories: subs.filter((s) => s.category_id === c.id),
    })),
  }
}

export default function Categories() {
  const toast = useToast()
  const { refreshCategories } = useSiteData()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyCategory)
  const [saving, setSaving] = useState(false)

  useSEO({ title: 'Categories — Content Studio' })

  const load = useCallback(async () => {
    const { error: err, categories: list } = await fetchAllCategories()
    setError(err)
    if (!err) setCategories(list)
    setLoading(false)
    refreshCategories()
  }, [refreshCategories])

  useEffect(() => {
    let cancelled = false
    async function loadInitial() {
      const { error: err, categories: list } = await fetchAllCategories()
      if (cancelled) return
      if (err) setError(err)
      else setCategories(list)
      setLoading(false)
    }
    loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  function startNew() {
    const nextOrder = categories.reduce((m, c) => Math.max(m, c.sort_order || 0), 0) + 1
    setEditingId('new')
    setForm({ ...emptyCategory, sort_order: nextOrder })
  }

  function startEdit(cat) {
    setEditingId(cat.id)
    setForm({
      name: cat.name || '',
      slug: cat.slug || '',
      kicker: cat.kicker || '',
      description: cat.description || '',
      accent: cat.accent || '#14264a',
      sort_order: cat.sort_order || 0,
      is_active: !!cat.is_active,
    })
  }

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  async function saveCategory(e) {
    e.preventDefault()
    if (!form.name.trim()) return toast.error('Category name is required')
    const slug = slugify(form.slug || form.name)
    if (!slug) return toast.error('Category slug is required')
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      slug,
      kicker: form.kicker.trim(),
      description: form.description.trim(),
      accent: form.accent || '#14264a',
      sort_order: Number(form.sort_order) || 0,
      is_active: !!form.is_active,
    }
    const result =
      editingId === 'new'
        ? await supabase.from('categories').insert(payload)
        : await supabase.from('categories').update(payload).eq('id', editingId)
    setSaving(false)
    if (result.error) {
      toast.error(/duplicate/i.test(result.error.message) ? 'That category slug already exists.' : result.error.message)
      return
    }
    toast.success(editingId === 'new' ? 'Category created' : 'Category updated')
    setEditingId(null)
    setForm(emptyCategory)
    load()
  }

  async function toggleActive(cat) {
    const { error: err } = await supabase
      .from('categories')
      .update({ is_active: !cat.is_active })
      .eq('id', cat.id)
    if (err) return toast.error(err.message)
    toast.success(cat.is_active ? 'Category hidden from site' : 'Category is now live')
    load()
  }

  async function removeCategory(cat) {
    if (
      !window.confirm(
        `Delete "${cat.name}"? Its sub-topics will also be deleted. Existing articles keep their category text.`
      )
    )
      return
    const { error: err } = await supabase.from('categories').delete().eq('id', cat.id)
    if (err) return toast.error(err.message)
    toast.success('Category deleted')
    load()
  }

  return (
    <>
      <PageHeader
        kicker="Content"
        title="Categories & sub-topics"
        description="Categories appear in the navigation and each gets its own page. Sub-topics become filter chips."
        actions={<Button onClick={startNew}>＋ New category</Button>}
      />

      {error && (
        <p className="mb-5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {editingId && (
        <Card
          title={editingId === 'new' ? 'New category' : 'Edit category'}
          className="mb-6"
          actions={
            <>
              <Button variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                Cancel
              </Button>
              <Button size="sm" onClick={saveCategory} disabled={saving}>
                {saving ? 'Saving…' : 'Save category'}
              </Button>
            </>
          }
        >
          <form onSubmit={saveCategory} className="grid gap-4 md:grid-cols-2">
            <Field label="Name">
              <input value={form.name} onChange={(e) => update('name', e.target.value)} className={inputClass} />
            </Field>
            <Field label="Slug" hint="Used in the URL: /category/slug">
              <input value={form.slug} onChange={(e) => update('slug', e.target.value)} placeholder="auto from name" className={inputClass} />
            </Field>
            <Field label="Kicker / tagline" hint="Small italic line above the category title.">
              <input value={form.kicker} onChange={(e) => update('kicker', e.target.value)} className={inputClass} />
            </Field>
            <Field label="Accent colour">
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  type="color"
                  value={form.accent}
                  onChange={(e) => update('accent', e.target.value)}
                  className="h-10 w-12 cursor-pointer border border-ink/15 bg-white p-0.5"
                />
                <input value={form.accent} onChange={(e) => update('accent', e.target.value)} className={inputClass + ' mt-0'} />
              </div>
            </Field>
            <Field label="Description" className="md:col-span-2">
              <textarea
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
                rows={2}
                className={inputClass + ' resize-y'}
              />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => update('sort_order', e.target.value)}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end pb-1">
              <Toggle
                checked={form.is_active}
                onChange={(v) => update('is_active', v)}
                label="Visible on the website"
              />
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <PageLoader label="Loading categories…" />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories yet"
          description="Create your first category to start organising articles."
          action={<Button onClick={startNew}>＋ New category</Button>}
        />
      ) : (
        <div className="space-y-5">
          {categories.map((cat) => (
            <Card
              key={cat.id}
              title={cat.name}
              description={`/category/${cat.slug}${cat.kicker ? ` · ${cat.kicker}` : ''}`}
              actions={
                <>
                  {!cat.is_active && <Badge tone="warning">Hidden</Badge>}
                  <Button size="sm" variant="outline" onClick={() => startEdit(cat)}>
                    Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => toggleActive(cat)}>
                    {cat.is_active ? 'Hide' : 'Show'}
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => removeCategory(cat)}>
                    Delete
                  </Button>
                </>
              }
            >
              {cat.description && <p className="mb-4 text-sm leading-relaxed text-ink/60">{cat.description}</p>}

              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">
                Sub-topics ({cat.subcategories.length})
              </p>
              <div className="mt-2">
                {cat.subcategories.length === 0 ? (
                  <p className="text-sm text-ink/45">No sub-topics yet.</p>
                ) : (
                  cat.subcategories.map((sub) => (
                    <SubcategoryRow key={sub.id} sub={sub} onChanged={load} />
                  ))
                )}
              </div>

              <AddSubcategory categoryId={cat.id} onCreated={load} />
            </Card>
          ))}
        </div>
      )}
    </>
  )
}
