import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useSEO } from '../../hooks/useSEO'
import { normalizePhone, formatDate } from '../../lib/utils'
import { PageHeader, Card, Button, Field, Badge, inputClass } from '../../components/admin/AdminUI'

function friendlyPhoneError(message) {
  const m = String(message || '')
  if (/sms|twilio|provider/i.test(m)) {
    return 'Could not send an SMS. An SMS provider (e.g. Twilio) must be configured in Supabase Auth → Providers → Phone before phone numbers can be verified.'
  }
  return m || 'Something went wrong.'
}

export default function Settings() {
  const { profile, user, refreshProfile, signOut } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [name, setName] = useState(profile?.full_name || '')
  const [savingName, setSavingName] = useState(false)

  const [newEmail, setNewEmail] = useState('')
  const [emailBusy, setEmailBusy] = useState(false)
  const [emailNotice, setEmailNotice] = useState('')

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)

  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [phoneStep, setPhoneStep] = useState('idle')
  const [phoneBusy, setPhoneBusy] = useState(false)
  const [phoneNotice, setPhoneNotice] = useState('')
  const [phoneError, setPhoneError] = useState('')

  useSEO({ title: 'Account & settings — Content Studio' })

  const currentEmail = profile?.email || user?.email || ''
  const currentPhone = profile?.phone || user?.phone || ''

  async function saveName(e) {
    e.preventDefault()
    if (!name.trim()) return toast.error('Name cannot be empty')
    setSavingName(true)
    const { error: err } = await supabase
      .from('profiles')
      .update({ full_name: name.trim() })
      .eq('id', user.id)
    if (!err) {
      await supabase.auth.updateUser({ data: { full_name: name.trim() } })
      await refreshProfile()
    }
    setSavingName(false)
    if (err) return toast.error(err.message)
    toast.success('Profile updated')
  }

  async function changeEmail(e) {
    e.preventDefault()
    const email = newEmail.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Enter a valid email address')
    if (email.toLowerCase() === currentEmail.toLowerCase()) return toast.error('That is already your email address')
    setEmailBusy(true)
    setEmailNotice('')
    const { error: err } = await supabase.auth.updateUser(
      { email },
      { emailRedirectTo: `${window.location.origin}/admin/settings` }
    )
    setEmailBusy(false)
    if (err) return toast.error(err.message)
    setNewEmail('')
    setEmailNotice('A confirmation link has been sent to your new email address. Your email will change once confirmed.')
    toast.success('Confirmation email sent')
  }

  async function changePassword(e) {
    e.preventDefault()
    if (password.length < 8) return toast.error('Password must be at least 8 characters')
    if (password !== confirm) return toast.error('Passwords do not match')
    setPasswordBusy(true)
    const { error: err } = await supabase.auth.updateUser({ password })
    setPasswordBusy(false)
    if (err) return toast.error(err.message)
    setPassword('')
    setConfirm('')
    toast.success('Password updated successfully')
  }

  async function sendPhoneCode(e) {
    e.preventDefault()
    const normalized = normalizePhone(phone)
    if (!/^\+\d{8,15}$/.test(normalized)) {
      return setPhoneError('Enter a valid phone number, e.g. +919876543210.')
    }
    setPhoneBusy(true)
    setPhoneError('')
    setPhoneNotice('')
    const { error: err } = await supabase.auth.updateUser({ phone: normalized })
    setPhoneBusy(false)
    if (err) {
      setPhoneError(friendlyPhoneError(err.message))
      return
    }
    setPhoneStep('verify')
    setPhoneNotice(`Verification code sent to ${normalized}. Enter it below to confirm.`)
  }

  async function verifyPhoneCode(e) {
    e.preventDefault()
    const normalized = normalizePhone(phone)
    if (!/^\d{4,8}$/.test(otp.trim())) return setPhoneError('Enter the verification code you received.')
    setPhoneBusy(true)
    setPhoneError('')
    const { error: err } = await supabase.auth.verifyOtp({
      phone: normalized,
      token: otp.trim(),
      type: 'phone_change',
    })
    if (!err) {
      await supabase.from('profiles').update({ phone: normalized }).eq('id', user.id)
      await refreshProfile()
    }
    setPhoneBusy(false)
    if (err) {
      setPhoneError(friendlyPhoneError(err.message))
      return
    }
    setPhoneStep('idle')
    setOtp('')
    setPhone('')
    setPhoneNotice('')
    toast.success('Phone number verified and saved')
  }

  async function handleSignOut() {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <>
      <PageHeader
        kicker="Account"
        title="Account & settings"
        description="Manage how you sign in — email, password and phone number — and your profile details."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Profile" description="Your display name inside the admin.">
          <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-ink/60">
            <Badge tone="accent">{profile?.role || 'admin'}</Badge>
            <span>Member since {formatDate(profile?.created_at, { long: true }) || '—'}</span>
          </div>
          <form onSubmit={saveName} className="space-y-4">
            <Field label="Full name">
              <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="Your name" />
            </Field>
            <Field label="Username / account ID">
              <input value={user?.id || ''} readOnly className={inputClass + ' bg-sand/60 text-ink/50'} />
            </Field>
            <Button type="submit" disabled={savingName}>
              {savingName ? 'Saving…' : 'Save profile'}
            </Button>
          </form>
        </Card>

        <Card title="Email sign-in" description="This is the email used to sign in and receive password resets.">
          <div className="rounded-sm bg-sand/60 px-4 py-3 text-sm">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ink/45">Current email</p>
            <p className="mt-0.5 font-medium">{currentEmail || 'Not set'}</p>
          </div>
          <form onSubmit={changeEmail} className="mt-5 space-y-4">
            <Field label="New email address" hint="You will receive a confirmation link before the change takes effect.">
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className={inputClass}
                placeholder="new@example.com"
              />
            </Field>
            {emailNotice && (
              <p className="rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {emailNotice}
              </p>
            )}
            <Button type="submit" variant="outline" disabled={emailBusy || !newEmail.trim()}>
              {emailBusy ? 'Sending…' : 'Change email'}
            </Button>
          </form>
        </Card>

        <Card title="Password" description="Use at least 8 characters.">
          <form onSubmit={changePassword} className="space-y-4">
            <Field label="New password">
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </Field>
            <Field label="Confirm new password">
              <input
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
                placeholder="••••••••"
              />
            </Field>
            <Button type="submit" disabled={passwordBusy || !password || !confirm}>
              {passwordBusy ? 'Updating…' : 'Update password'}
            </Button>
          </form>
        </Card>

        <Card
          title="Phone sign-in"
          description="Link a mobile number to sign in with phone + password or an SMS code."
        >
          <div className="rounded-sm bg-sand/60 px-4 py-3 text-sm">
            <p className="text-[11px] uppercase tracking-[0.16em] text-ink/45">Current phone</p>
            <p className="mt-0.5 font-medium">{currentPhone || 'No phone number linked'}</p>
          </div>

          <form onSubmit={phoneStep === 'verify' ? verifyPhoneCode : sendPhoneCode} className="mt-5 space-y-4">
            <Field
              label={phoneStep === 'verify' ? 'Phone number being verified' : 'Add / update phone number'}
              hint="International format with country code, e.g. +919876543210."
            >
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={phoneStep === 'verify'}
                className={inputClass + (phoneStep === 'verify' ? ' bg-sand/60' : '')}
                placeholder="+91 98765 43210"
              />
            </Field>

            {phoneStep === 'verify' && (
              <Field label="Verification code">
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className={inputClass}
                  placeholder="6-digit code"
                />
              </Field>
            )}

            {phoneNotice && (
              <p className="rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {phoneNotice}
              </p>
            )}
            {phoneError && (
              <p className="rounded-sm border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{phoneError}</p>
            )}

            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="outline" disabled={phoneBusy || !phone.trim() || (phoneStep === 'verify' && !otp.trim())}>
                {phoneBusy ? 'Please wait…' : phoneStep === 'verify' ? 'Verify & save phone' : 'Send verification code'}
              </Button>
              {phoneStep === 'verify' && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={phoneBusy}
                  onClick={() => {
                    setPhoneStep('idle')
                    setOtp('')
                    setPhoneError('')
                    setPhoneNotice('')
                  }}
                >
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Card>
      </div>

      <div className="mt-6 rounded-md border border-ink/10 bg-white p-5">
        <h2 className="font-display text-2xl">Session</h2>
        <p className="mt-1 text-sm text-ink/55">
          Signing out ends this session on this device. You can sign back in with your email or phone.
        </p>
        <Button variant="danger" className="mt-4" onClick={handleSignOut}>
          Sign out
        </Button>
      </div>
    </>
  )
}
