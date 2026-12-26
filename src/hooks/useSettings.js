import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { mergeSettings, defaultSettings } from '../lib/defaults'

export function useSettings() {
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const { data, error: err } = await supabase
        .from('site_settings')
        .select('data, updated_at')
        .eq('id', 1)
        .maybeSingle()
      if (cancelled) return
      if (err) {
        setError(err.message)
        setSettings(defaultSettings)
      } else {
        setSettings(mergeSettings(data?.data))
      }
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return { settings, loading, error }
}
