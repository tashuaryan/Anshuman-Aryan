import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { inputClass, labelClass, Button } from '../../components/admin/AdminUI'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const redirectTo = `${window.location.origin}/admin/reset-password`
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
    setBusy(false)
    if (err) {
      setError(err.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-6 py-16">
      <div className="w-full max-w-md rounded-md bg-paper p-8 shadow-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Password help</p>
        <h1 className="mt-2 font-display text-4xl leading-tight">Reset your password</h1>

        {sent ? (
          <div className="mt-6">
            <p className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              If an account exists for <strong>{email}</strong>, we have sent a password reset link.
              Open the link in your email to choose a new password.
            </p>
            <Link to="/admin/login" className="mt-6 inline-block text-sm text-accent hover:underline">
              ← Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <p className="text-sm text-ink/60">
              Enter the email address linked to your admin account and we will send you a secure reset link.
            </p>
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
            {error && <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Sending…' : 'Send reset link'}
            </Button>
            <Link to="/admin/login" className="block text-center text-xs text-ink/55 hover:text-accent">
              ← Back to sign in
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
