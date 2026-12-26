import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { defaultCategories, defaultSettings, mergeSettings } from '../lib/defaults'

const SiteDataContext = createContext(null)

export function SiteDataProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings)
  const [categories, setCategories] = useState([])
  const [settingsLoading, setSettingsLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [settingsError, setSettingsError] = useState(null)
  const [categoriesError, setCategoriesError] = useState(null)

  const refreshSettings = useCallback(async () => {
    const { data, error } = await supabase
      .from('site_settings')
      .select('data, updated_at')
      .eq('id', 1)
      .maybeSingle()
    if (error) {
      setSettingsError(error.message)
      setSettings(defaultSettings)
    } else {
      setSettingsError(null)
      setSettings(mergeSettings(data?.data))
    }
    setSettingsLoading(false)
  }, [])

  const refreshCategories = useCallback(async () => {
    const [catsRes, subsRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }),
      supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
    ])
    if (catsRes.error) {
      setCategoriesError(catsRes.error.message)
      setCategories(defaultCategories)
    } else {
      setCategoriesError(null)
      const subs = subsRes.data || []
      setCategories(
        (catsRes.data || []).map((c) => ({
          ...c,
          subcategories: subs
            .filter((s) => s.category_id === c.id)
            .sort((a, b) => a.sort_order - b.sort_order),
        }))
      )
    }
    setCategoriesLoading(false)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadInitial() {
      const [settingsRes, catsRes, subsRes] = await Promise.all([
        supabase.from('site_settings').select('data, updated_at').eq('id', 1).maybeSingle(),
        supabase.from('categories').select('*').order('sort_order', { ascending: true }),
        supabase.from('subcategories').select('*').order('sort_order', { ascending: true }),
      ])
      if (cancelled) return

      if (settingsRes.error) {
        setSettingsError(settingsRes.error.message)
        setSettings(defaultSettings)
      } else {
        setSettingsError(null)
        setSettings(mergeSettings(settingsRes.data?.data))
      }
      setSettingsLoading(false)

      if (catsRes.error) {
        setCategoriesError(catsRes.error.message)
        setCategories(defaultCategories)
      } else {
        setCategoriesError(null)
        const subs = subsRes.data || []
        setCategories(
          (catsRes.data || []).map((c) => ({
            ...c,
            subcategories: subs
              .filter((s) => s.category_id === c.id)
              .sort((a, b) => a.sort_order - b.sort_order),
          }))
        )
      }
      setCategoriesLoading(false)
    }
    loadInitial()
    return () => {
      cancelled = true
    }
  }, [])

  const activeCategories = useMemo(
    () => categories.filter((c) => c.is_active !== false),
    [categories]
  )

  const value = useMemo(
    () => ({
      settings,
      settingsLoading,
      settingsError,
      refreshSettings,
      allCategories: categories,
      categories: activeCategories,
      categoriesLoading,
      categoriesError,
      refreshCategories,
    }),
    [
      settings,
      settingsLoading,
      settingsError,
      refreshSettings,
      categories,
      activeCategories,
      categoriesLoading,
      categoriesError,
      refreshCategories,
    ]
  )

  return <SiteDataContext.Provider value={value}>{children}</SiteDataContext.Provider>
}

export function useSiteData() {
  const ctx = useContext(SiteDataContext)
  if (!ctx) throw new Error('useSiteData must be used inside <SiteDataProvider>')
  return ctx
}
