import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import Icon from './Icons'

export default function BookmarkButton({ articleId, variant = 'editorial', className = '', onChange }) {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    async function check() {
      if (!user || !articleId) {
        if (active) setSaved(false)
        return
      }
      const { data } = await supabase
        .from('bookmarks')
        .select('id')
        .eq('user_id', user.id)
        .eq('article_id', articleId)
        .maybeSingle()
      if (active) setSaved(Boolean(data))
    }
    check()
    return () => {
      active = false
    }
  }, [user, articleId])

  async function toggle() {
    if (authLoading) return
    if (!user) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    setBusy(true)
    if (saved) {
      const { error } = await supabase
        .from('bookmarks')
        .delete()
        .eq('user_id', user.id)
        .eq('article_id', articleId)
      if (!error) {
        setSaved(false)
        onChange?.(false)
      }
    } else {
      const { error } = await supabase
        .from('bookmarks')
        .insert({ user_id: user.id, article_id: articleId })
      if (!error) {
        setSaved(true)
        onChange?.(true)
      }
    }
    setBusy(false)
  }

  const styles =
    variant === 'newsprint'
      ? 'border-b border-[#141414] pb-0.5 font-bold text-[#141414] hover:opacity-65'
      : 'inline-flex items-center gap-2 border border-navy/30 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper'

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      title={user ? (saved ? 'Remove from saved stories' : 'Save story for later') : 'Sign in (optional) to save stories'}
      className={`inline-flex items-center gap-2 transition-opacity disabled:opacity-50 ${styles} ${className}`}
    >
      <Icon
        name="bookmark"
        size={variant === 'newsprint' ? 13 : 15}
        strokeWidth={1.6}
        className={saved ? 'fill-current' : ''}
      />
      <span>{saved ? 'Saved' : user ? 'Save story' : 'Save (sign in)'}</span>
    </button>
  )
}
