import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { defaultCategories } from '../lib/defaults'

export function useCategories({ includeInactive = false } = {}) {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      let catQuery = supabase.from('categories').select('*').order('sort_order', { ascending: true })
      if (!includeInactive) catQuery = catQuery.eq('is_active', true)
      const [catsRes, subsRes] = await Promise.all([
        catQuery,
        supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
      ])
      if (cancelled) return
      if (catsRes.error) {
        setError(catsRes.error.message)
        setCategories(includeInactive ? defaultCategories : defaultCategories.filter((c) => c.is_active))
      } else {
        const subs = subsRes.data || []
        setCategories(
          (catsRes.data || []).map((c) => ({
            ...c,
            subcategories: subs.filter((s) => s.category_id === c.id).sort((a, b) => a.sort_order - b.sort_order),
          }))
        )
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [includeInactive])

  return { categories, loading, error }
}
