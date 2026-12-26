import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { normalizePhone } from '../../lib/utils'
import { inputClass, labelClass, Button } from '../../components/admin/AdminUI'

function friendlyAuthError(message) {
  const m = String(message || '')
  if (/invalid login credentials/i.test(m)) return 'Incorrect email/phone or password. Please try again.'
  if (/email not confirmed/i.test(m)) return 'Please confirm your email address before signing in.'
  if (/phone not confirmed/i.test(m)) return 'This phone number is not confirmed yet.'
  if (/signups? not allowed|user not found/i.test(m)) {
    return 'No account is linked to this phone number. Use the phone number linked to the admin account, or sign in with email.'
  }
  if (/sms|twilio|provider|phone.*(disabled|not enabled)/i.test(m)) {
    return 'Could not sign in with this phone number. Use the phone number linked to the admin account, or sign in with email instead.'
  }
  if (/rate limit|too many/i.test(m)) return 'Too many attempts. Please wait a moment and try again.'
  return m || 'Something went wrong. Please try again.'
}

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { session, loading, isAdmin } = useAuth()

  const [tab, setTab] = useState('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [phoneMode, setPhoneMode] = useState('password')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const from = location.state?.from || '/admin'

  if (!loading && session && isAdmin) {
    return <Navigate to={from} replace />
  }

  async function submitEmail(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (err) {
      setError(friendlyAuthError(err.message))
      return
    }
    navigate(from, { replace: true })
  }

  async function submitPhonePassword(e) {
    e.preventDefault()
    const normalized = normalizePhone(phone)
    if (!/^\+\d{8,15}$/.test(normalized)) {
      setError('Enter your phone number in international format, e.g. +919876543210.')
      return
    }
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ phone: normalized, password })
    setBusy(false)
    if (err) {
      setError(friendlyAuthError(err.message))
      return
    }
    navigate(from, { replace: true })
  }

  async function sendOtp() {
    const normalized = normalizePhone(phone)
    if (!/^\+\d{8,15}$/.test(normalized)) {
      setError('Enter your phone number in international format, e.g. +919876543210.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    const { error: err } = await supabase.auth.signInWithOtp({
      phone: normalized,
      options: { shouldCreateUser: false },
    })
    setBusy(false)
    if (err) {
      setError(friendlyAuthError(err.message))
      return
    }
    setOtpSent(true)
    setNotice('We sent a 6-digit code to ' + normalized + '.')
  }

  async function verifyOtp(e) {
    e.preventDefault()
    const normalized = normalizePhone(phone)
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.verifyOtp({
      phone: normalized,
      token: otp.trim(),
      type: 'sms',
    })
    setBusy(false)
    if (err) {
      setError(friendlyAuthError(err.message))
      return
    }
    navigate(from, { replace: true })
  }

  const tabClass = (key) =>
    'flex-1 border-b-2 px-3 py-3 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ' +
    (tab === key ? 'border-accent text-ink' : 'border-transparent text-ink/45 hover:text-ink')

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="admin-sidebar-ombre relative hidden w-1/2 flex-col justify-between overflow-hidden p-12 text-paper lg:flex">
        <div className="relative">
          <Link to="/" className="font-script text-5xl leading-none">
            Anshuman Aryan
          </Link>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-px w-6 bg-paper/45" aria-hidden="true" />
            <p className="text-[10px] uppercase tracking-[0.3em] text-paper/60">Content Studio</p>
          </div>
        </div>
        <div className="relative max-w-md">
          <p className="font-display text-5xl leading-[1.05]">
            Write stories that people remember.
          </p>
          <p className="mt-5 text-sm leading-relaxed text-paper/60">
            Publish articles, manage the portfolio and shape every word on the site — all from one
            calm, focused workspace.
          </p>
        </div>
        <p className="relative text-xs text-paper/40">Protected area · Authorized access only</p>
      </div>

      {/* Form panel */}
      <div className="flex w-full items-center justify-center bg-paper px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link to="/" className="font-script text-4xl leading-none text-navy lg:hidden">
            Anshuman Aryan
          </Link>
          <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent lg:mt-0">
            Writer access
          </p>
          <h1 className="mt-2 font-display text-5xl leading-none">Welcome back</h1>
          <p className="mt-3 text-sm text-ink/55">Sign in to manage articles, portfolio and site content.</p>

          <div className="mt-8 flex border-b border-ink/10">
            <button type="button" className={tabClass('email')} onClick={() => { setTab('email'); setError(''); setNotice('') }}>
              Email
            </button>
            <button type="button" className={tabClass('phone')} onClick={() => { setTab('phone'); setError(''); setNotice('') }}>
              Phone
            </button>
          </div>

          {tab === 'email' && (
            <form onSubmit={submitEmail} className="mt-6 space-y-4">
              <label className="block">
                <span className={labelClass}>Email address</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className={labelClass}>Password</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </label>

              {error && <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

              <Button type="submit" disabled={busy} className="w-full">
                {busy ? 'Signing in…' : 'Sign in with email'}
              </Button>

              <div className="flex items-center justify-between text-xs text-ink/55">
                <Link to="/admin/forgot-password" className="text-accent hover:underline">
                  Forgot password?
                </Link>
                <Link to="/" className="hover:text-accent">
                  ← Back to site
                </Link>
              </div>
            </form>
          )}

          {tab === 'phone' && (
            <div className="mt-6">
              <div className="flex gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => { setPhoneMode('password'); setError(''); setNotice(''); setOtpSent(false) }}
                  className={`flex-1 rounded-sm border px-3 py-2 uppercase tracking-[0.15em] transition-colors ${
                    phoneMode === 'password' ? 'border-accent bg-accent/5 text-accent' : 'border-ink/15 text-ink/55'
                  }`}
                >
                  Phone + password
                </button>
                <button
                  type="button"
                  onClick={() => { setPhoneMode('otp'); setError(''); setNotice(''); setOtpSent(false) }}
                  className={`flex-1 rounded-sm border px-3 py-2 uppercase tracking-[0.15em] transition-colors ${
                    phoneMode === 'otp' ? 'border-accent bg-accent/5 text-accent' : 'border-ink/15 text-ink/55'
                  }`}
                >
                  SMS code
                </button>
              </div>

              <label className="mt-5 block">
                <span className={labelClass}>Phone number</span>
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className={inputClass}
                />
                <span className="mt-1.5 block text-xs text-ink/45">
                  International format with + and country code; a 10-digit Indian number is accepted too.
                </span>
              </label>

              {phoneMode === 'password' && (
                <form onSubmit={submitPhonePassword} className="mt-4 space-y-4">
                  <label className="block">
                    <span className={labelClass}>Password</span>
                    <input
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputClass}
                    />
                  </label>
                  {error && <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                  <Button type="submit" disabled={busy} className="w-full">
                    {busy ? 'Signing in…' : 'Sign in with phone'}
                  </Button>
                </form>
              )}

              {phoneMode === 'otp' && !otpSent && (
                <div className="mt-4 space-y-4">
                  {error && <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                  <Button type="button" onClick={sendOtp} disabled={busy} className="w-full">
                    {busy ? 'Sending code…' : 'Send login code'}
                  </Button>
                </div>
              )}

              {phoneMode === 'otp' && otpSent && (
                <form onSubmit={verifyOtp} className="mt-4 space-y-4">
                  {notice && <p className="rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}
                  <label className="block">
                    <span className={labelClass}>6-digit code</span>
                    <input
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      className={inputClass}
                    />
                  </label>
                  {error && <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
                  <Button type="submit" disabled={busy} className="w-full">
                    {busy ? 'Verifying…' : 'Verify & sign in'}
                  </Button>
                  <button type="button" onClick={sendOtp} disabled={busy} className="text-xs text-accent hover:underline">
                    Resend code
                  </button>
                </form>
              )}

              <div className="mt-4 flex items-center justify-between text-xs text-ink/55">
                <span>Use the phone number linked to your admin account.</span>
                <Link to="/" className="shrink-0 hover:text-accent">
                  ← Back
                </Link>
              </div>
            </div>
          )}

          <p className="mt-8 text-center text-[11px] text-ink/35">
            Protected area. Writer access only —{' '}
            <Link to="/login" className="text-navy/60 underline underline-offset-2 hover:text-navy">
              reader sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
