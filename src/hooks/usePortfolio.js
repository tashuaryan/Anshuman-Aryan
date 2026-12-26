import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const emptyPortfolio = {
  highlights: [],
  experiences: [],
  skills: [],
  education: [],
  certifications: [],
  travel: [],
  clips: [],
  song: null,
}

export function usePortfolio() {
  const [portfolio, setPortfolio] = useState(emptyPortfolio)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [highlights, experiences, skills, education, certifications, travel, song, clips] =
        await Promise.all([
          supabase.from('portfolio_highlights').select('*').order('sort_order', { ascending: true }),
          supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
          supabase.from('skills').select('*').order('sort_order', { ascending: true }),
          supabase.from('education').select('*').order('sort_order', { ascending: true }),
          supabase.from('certifications').select('*').order('sort_order', { ascending: true }),
          supabase.from('travel_places').select('*').order('sort_order', { ascending: true }),
          supabase.from('song_of_day').select('*').eq('is_active', true).order('created_at', { ascending: false }).limit(1),
          supabase.from('published_clips').select('*').order('sort_order', { ascending: true }),
        ])
      if (cancelled) return
      const firstError =
        highlights.error ||
        experiences.error ||
        skills.error ||
        education.error ||
        certifications.error ||
        travel.error ||
        song.error
      if (firstError) setError(firstError.message)
      setPortfolio({
        highlights: highlights.data || [],
        experiences: experiences.data || [],
        skills: skills.data || [],
        education: education.data || [],
        certifications: certifications.data || [],
        travel: travel.data || [],
        // published_clips is added by migration 004; degrade gracefully if not applied yet.
        clips: clips.error ? [] : clips.data || [],
        song: song.data?.[0] || null,
      })
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  return { portfolio, loading, error }
}
