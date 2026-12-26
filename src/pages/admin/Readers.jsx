import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSEO } from '../../hooks/useSEO'
import { formatDate } from '../../lib/utils'
import { PageHeader, Card, Badge, Button, EmptyState, Field, inputClass } from '../../components/admin/AdminUI'
import { useToast } from '../../context/ToastContext'
import { PageLoader } from '../../components/Loading'

const TABS = [
  { key: 'accounts', label: 'Reader accounts' },
  { key: 'newsletter', label: 'Newsletter subscribers' },
  { key: 'bookmarks', label: 'Saved stories' },
]

export default function Readers() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = TABS.some((t) => t.key === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'accounts'
  const [profiles, setProfiles] = useState([])
  const [subscribers, setSubscribers] = useState([])
  const [bookmarks, setBookmarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState({
    subject: '',
    intro: 'A quiet note from Anshuman Aryan — sports, screen and stories worth keeping.',
    body: '',
  })
  const [sending, setSending] = useState(false)
  const toast = useToast()

  useSEO({ title: 'Readers — Content Studio' })

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [p, n, b] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, email, phone, full_name, role, created_at')
          .order('created_at', { ascending: false }),
        supabase
          .from('newsletter_subscribers')
          .select('*')
          .order('created_at', { ascending: false }),
        supabase
          .from('bookmarks')
          .select('id, user_id, article_id, created_at, articles(title, slug)')
          .order('created_at', { ascending: false }),
      ])
      if (cancelled) return
      const errors = [p.error?.message, n.error?.message, b.error?.message].filter(Boolean)
      setError(errors.length > 0 ? errors.join(' · ') : '')

      const profileRows = p.error ? [] : p.data || []
      const byId = new Map(profileRows.map((row) => [row.id, row]))
      setProfiles(profileRows)
      setSubscribers(n.error ? [] : n.data || [])
      setBookmarks(
        b.error
          ? []
          : (b.data || []).map((row) => ({
              ...row,
              profile: byId.get(row.user_id) || null,
            }))
      )
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const readers = useMemo(() => profiles.filter((p) => p.role !== 'admin'), [profiles])
  const q = query.trim().toLowerCase()
  const matches = (value) => !q || String(value || '').toLowerCase().includes(q)

  const accounts = readers.filter((p) => matches(p.email) || matches(p.full_name))
  const news = subscribers.filter((s) => matches(s.email))
  const saved = bookmarks.filter(
    (b) =>
      matches(b.profile?.email) ||
      matches(b.profile?.full_name) ||
      matches(b.articles?.title)
  )

  async function sendNewsletter(e) {
    e.preventDefault()
    if (!letter.subject.trim() || !letter.body.trim()) {
      toast.error('Add a subject and message before sending.')
      return
    }
    if (
      !window.confirm(
        `Send "${letter.subject.trim()}" to ${subscribers.filter((s) => !s.unsubscribed_at).length} active subscriber(s)?`
      )
    ) {
      return
    }
    setSending(true)
    const { data, error: fnErr } = await supabase.functions.invoke('send-newsletter', {
      body: {
        subject: letter.subject.trim(),
        intro: letter.intro.trim(),
        body: letter.body.trim(),
      },
    })
    setSending(false)
    if (fnErr || data?.error) {
      toast.error(
        data?.error ||
          'Newsletter sending is not configured yet. Deploy the send-newsletter Edge Function with RESEND_API_KEY and NEWSLETTER_FROM.'
      )
      return
    }
    toast.success(`Sent to ${data?.sent ?? 0} subscriber(s).`)
    setLetter((prev) => ({ ...prev, subject: '', body: '' }))
  }

  function exportCsv() {
    const safeCell = (v) => {
      const str = String(v ?? '')
      const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str
      return `"${neutralized.replace(/"/g, '""')}"`
    }
    const rows = [
      ['email', 'subscribed_at', 'unsubscribed_at'],
      ...subscribers.map((s) => [s.email, s.created_at, s.unsubscribed_at || '']),
    ]
    const csv = rows.map((r) => r.map(safeCell).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'newsletter-subscribers.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <PageHeader
        kicker="Audience"
        title="Readers & subscribers"
        description="Optional reader accounts, newsletter signups and saved reading lists."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Reader accounts', value: readers.length, tab: 'accounts' },
          { label: 'Newsletter subscribers', value: subscribers.length, tab: 'newsletter' },
          { label: 'Saved stories', value: bookmarks.length, tab: 'bookmarks' },
        ].map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => setSearchParams({ tab: stat.tab })}
            className={`border bg-white px-5 py-4 text-left transition-colors ${
              tab === stat.tab ? 'border-accent' : 'border-ink/10 hover:border-accent/40'
            }`}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">{stat.label}</p>
            <p className="mt-2 font-display text-4xl leading-none">{stat.value}</p>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-ink/10">
        <div className="flex flex-wrap gap-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setSearchParams({ tab: t.key })}
              className={`border-b-2 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                tab === t.key ? 'border-accent text-accent' : 'border-transparent text-ink/50 hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Search…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={inputClass + ' !mt-0 max-w-xs'}
          aria-label="Search audience"
        />
      </div>

      {error && (
        <p className="mb-5 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <PageLoader label="Loading audience…" />
      ) : tab === 'accounts' ? (
        accounts.length === 0 ? (
          <EmptyState
            title="No reader accounts yet"
            description="Signing in is optional. Readers who create an account appear here and can save stories for later."
          />
        ) : (
          <Card padded={false}>
            <ul className="divide-y divide-ink/10">
              {accounts.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 text-xs font-semibold text-accent">
                    {(p.full_name || p.email || 'R').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.full_name || 'Reader'}</p>
                    <p className="truncate text-xs text-ink/55">{p.email || p.phone || '—'}</p>
                  </div>
                  <Badge tone={p.role === 'admin' ? 'accent' : 'neutral'}>{p.role}</Badge>
                  <span className="text-xs text-ink/45">Joined {formatDate(p.created_at)}</span>
                </li>
              ))}
            </ul>
          </Card>
        )
      ) : tab === 'newsletter' ? (
        <div className="space-y-6">
          <Card
            title="Send The Sunday Letter"
            description="Write a calm, plain-letter dispatch with an automatic one-click unsubscribe link. Requires the send-newsletter Edge Function + RESEND_API_KEY."
          >
            <form onSubmit={sendNewsletter} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Subject">
                  <input
                    value={letter.subject}
                    onChange={(e) => setLetter((prev) => ({ ...prev, subject: e.target.value }))}
                    placeholder="Notes from the weekend"
                    className={inputClass}
                  />
                </Field>
                <Field label="Opening line (Who are you?)" hint="Reminds readers why they subscribed.">
                  <input
                    value={letter.intro}
                    onChange={(e) => setLetter((prev) => ({ ...prev, intro: e.target.value }))}
                    className={inputClass}
                  />
                </Field>
              </div>
              <Field label="Message" hint="Separate paragraphs with a blank line.">
                <textarea
                  rows={5}
                  value={letter.body}
                  onChange={(e) => setLetter((prev) => ({ ...prev, body: e.target.value }))}
                  placeholder="Write your note here…"
                  className={inputClass + ' resize-y'}
                />
              </Field>
              <div className="flex flex-wrap items-center justify-end gap-3">
                <Button
                  type="submit"
                  disabled={sending || subscribers.filter((s) => !s.unsubscribed_at).length === 0}
                >
                  {sending ? 'Sending…' : 'Send letter'}
                </Button>
              </div>
            </form>
          </Card>

          <Card
            title="Newsletter subscribers"
            description="Every address submitted through the Sunday Letter form."
            actions={
              subscribers.length > 0 && (
                <Button size="sm" variant="outline" onClick={exportCsv}>
                  Export CSV
                </Button>
              )
            }
            padded={false}
          >
            {news.length === 0 ? (
              <div className="p-5">
                <EmptyState title="No subscribers yet" description="Newsletter signups will appear here." />
              </div>
            ) : (
              <ul className="divide-y divide-ink/10">
                {news.map((s) => (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span className="truncate font-medium">{s.email}</span>
                    <div className="flex items-center gap-3">
                      {s.unsubscribed_at && <Badge tone="neutral">Unsubscribed</Badge>}
                      <span className="text-xs text-ink/45">{formatDate(s.created_at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      ) : saved.length === 0 ? (
        <EmptyState
          title="No saved stories yet"
          description="When signed-in readers bookmark an article, it appears here."
        />
      ) : (
        <Card padded={false}>
          <ul className="divide-y divide-ink/10">
            {saved.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 text-sm">
                <div className="min-w-0 flex-1">
                  {b.articles ? (
                    <Link to={`/article/${b.articles.slug}`} className="font-display text-lg hover:text-accent">
                      {b.articles.title}
                    </Link>
                  ) : (
                    <span className="text-ink/45">Deleted article</span>
                  )}
                  <p className="text-xs text-ink/50">
                    Saved by {b.profile?.full_name || b.profile?.email || 'a reader'} · {formatDate(b.created_at)}
                  </p>
                </div>
                <Badge tone="accent">Saved</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}
