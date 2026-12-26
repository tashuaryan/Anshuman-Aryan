import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useSEO } from '../hooks/useSEO'
import { Eyebrow } from '../components/editorial/EditorialUI'
import Icon from '../components/Icons'

function readerError(message) {
  const m = String(message || '')
  if (/invalid login credentials/i.test(m)) return 'Incorrect email or password. Please try again.'
  if (/email not confirmed/i.test(m)) return 'Please confirm your email address before signing in.'
  if (/user already registered/i.test(m)) return 'An account with this email already exists. Try signing in instead.'
  if (/password should be at least/i.test(m)) return 'Please choose a password of at least 6 characters.'
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a moment and try again.'
  if (/signups? not allowed/i.test(m)) return 'New accounts are currently unavailable. Please try again later.'
  return m || 'Something went wrong. Please try again.'
}

export default function ReaderLogin() {
  const { session, profile, loading, isAdmin, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useSEO({ title: 'Reader sign in — Anshuman Aryan' })

  const from = location.state?.from || '/saved'

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')

    if (mode === 'signup') {
      const { data, error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/saved`,
        },
      })
      setBusy(false)
      if (err) {
        setError(readerError(err.message))
        return
      }
      if (!data.session) {
        setNotice('Check your inbox to confirm your email, then sign in to save stories.')
        setMode('signin')
        return
      }
      navigate('/saved', { replace: true })
      return
    }

    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    setBusy(false)
    if (err) {
      setError(readerError(err.message))
      return
    }
    navigate(from, { replace: true })
  }

  async function handleSignOut() {
    await signOut()
    navigate('/', { replace: true })
  }

  return (
    <section className="mx-auto max-w-5xl px-6 py-16 md:py-24">
      <div className="grid items-start gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <div>
          <Eyebrow>Reader area</Eyebrow>
          <h1 className="mt-4 font-display text-5xl font-medium leading-[1.04] text-navy md:text-6xl">
            Your reading room
          </h1>
          <div className="mt-6 h-px w-14 bg-royal/60" aria-hidden="true" />
          <p className="mt-6 text-[15px] leading-relaxed text-charcoal/75">
            Signing in is completely optional. Every article stays open to read. An account simply
            lets you keep a private list of stories to return to.
          </p>
          <ul className="mt-8 space-y-3 border-t border-navy/10 pt-6 text-sm text-charcoal/75">
            {[
              'Save stories from the newspaper or article pages',
              'Pick up where you left off on any device',
              'No newsletter emails unless you ask for them',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Icon name="arrowRight" size={14} className="mt-1 shrink-0 text-royal" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-navy/15 bg-paper p-7 sm:p-10">
          {!loading && session ? (
            <div>
              <Eyebrow>Signed in</Eyebrow>
              <p className="mt-4 font-display text-3xl text-navy">
                {profile?.full_name || 'Welcome back'}
              </p>
              <p className="mt-2 text-sm text-charcoal/60">{profile?.email || 'Your reader account'}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/saved" className="editorial-btn">
                  <span>Saved stories</span>
                  <Icon name="arrowRight" size={14} className="arrow" />
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center border border-navy/30 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
                  >
                    Content studio
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center border border-ink/15 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink/60 transition-colors hover:border-ink hover:text-ink"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex border-b border-navy/15">
                {[
                  { key: 'signin', label: 'Sign in' },
                  { key: 'signup', label: 'Create account' },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => {
                      setMode(t.key)
                      setError('')
                      setNotice('')
                    }}
                    className={`flex-1 border-b-2 px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                      mode === t.key ? 'border-royal text-navy' : 'border-transparent text-charcoal/45 hover:text-navy'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <form onSubmit={submit} className="mt-7 space-y-5">
                {mode === 'signup' && (
                  <label className="block">
                    <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-navy/70">
                      Name (optional)
                    </span>
                    <input
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      className="w-full border border-navy/20 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-charcoal/35 focus:border-royal"
                    />
                  </label>
                )}
                <label className="block">
                  <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-navy/70">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full border border-navy/20 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-charcoal/35 focus:border-royal"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.2em] text-navy/70">
                    Password
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full border border-navy/20 bg-paper px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-charcoal/35 focus:border-royal"
                  />
                </label>

                {error && (
                  <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
                )}
                {notice && (
                  <p className="border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {notice}
                  </p>
                )}

                <button type="submit" disabled={busy} className="editorial-btn w-full !justify-center disabled:opacity-50">
                  <span>{busy ? 'Please wait…' : mode === 'signup' ? 'Create reader account' : 'Sign in'}</span>
                  <Icon name="arrowRight" size={14} className="arrow" />
                </button>
              </form>

              <p className="mt-7 border-t border-navy/10 pt-5 text-xs leading-relaxed text-charcoal/50">
                Just reading? No account needed —{' '}
                <Link to="/" className="border-b border-royal/50 pb-0.5 text-royal hover:border-royal">
                  return to the edition
                </Link>
                . Writers and editors use the separate{' '}
                <Link to="/admin/login" className="border-b border-navy/30 pb-0.5 text-navy hover:border-navy">
                  content studio login
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
