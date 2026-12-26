import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { inputClass, labelClass, Button } from '../../components/admin/AdminUI'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setBusy(true)
    setError('')
    const { error: err } = await supabase.auth.updateUser({ password })
    setBusy(false)
    if (err) {
      setError(
        /session|jwt|expired/i.test(err.message)
          ? 'This reset link is invalid or has expired. Please request a new one.'
          : err.message
      )
      return
    }
    setDone(true)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-6 py-16">
      <div className="w-full max-w-md rounded-md bg-paper p-8 shadow-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Account security</p>
        <h1 className="mt-2 font-display text-4xl leading-tight">Choose a new password</h1>

        {done ? (
          <div className="mt-6">
            <p className="rounded-sm border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Your password has been updated successfully.
            </p>
            <Button className="mt-6 w-full" onClick={() => navigate('/admin', { replace: true })}>
              Go to dashboard
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className={labelClass}>New password</span>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className={labelClass}>Confirm new password</span>
              <input
                type="password"
                required
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="Repeat password"
                className={inputClass}
              />
            </label>
            {error && <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? 'Updating…' : 'Update password'}
            </Button>
            <Link to="/admin/forgot-password" className="block text-center text-xs text-ink/55 hover:text-accent">
              Request a new reset link
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
