import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

export const LIST_COLUMNS =
  'id, title, slug, category, subcategory, summary, image_url, featured, published, published_at, created_at, reading_minutes, tags, author_id'

export function useArticles({
  category,
  subcategory,
  limit,
  featured,
  excludeIds,
  includeUnpublished = false,
  skip = false,
} = {}) {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(!skip)
  const [error, setError] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const excludeKey = (excludeIds || []).join(',')

  useEffect(() => {
    if (skip) return
    let cancelled = false

    async function load() {
      let query = supabase
        .from('articles')
        .select(LIST_COLUMNS)
        .order('published_at', { ascending: false, nullsFirst: false })

      if (!includeUnpublished) {
        query = query.eq('published', true)
        query = query.or(`published_at.is.null,published_at.lte.${new Date().toISOString()}`)
      }
      if (category) query = query.eq('category', category)
      if (subcategory) query = query.eq('subcategory', subcategory)
      if (featured) query = query.eq('featured', true)
      if (excludeKey) {
        const ids = excludeKey.split(',').filter(Boolean)
        if (ids.length > 0) query = query.not('id', 'in', `(${ids.join(',')})`)
      }
      if (limit) query = query.limit(limit)

      const { data, error: err } = await query
      if (cancelled) return
      if (err) {
        setError(err.message)
        setArticles([])
      } else {
        setError(null)
        setArticles(data || [])
      }
      setLoading(false)
    }

    load()
    return () => {
      cancelled = true
    }
  }, [category, subcategory, limit, featured, excludeKey, includeUnpublished, skip, reloadKey])

  return {
    articles: skip ? [] : articles,
    loading: skip ? false : loading,
    error: skip ? null : error,
    reload: () => setReloadKey((k) => k + 1),
  }
}
