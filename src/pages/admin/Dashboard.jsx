import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useSEO } from '../../hooks/useSEO'
import { articleStatus, formatDate } from '../../lib/utils'
import { PageHeader, Card, Badge, Button, EmptyState } from '../../components/admin/AdminUI'
import { PageLoader } from '../../components/Loading'

const quickActions = [
  { to: '/admin/new', title: 'Write an article', copy: 'Open the writing studio and publish a new story.' },
  { to: '/admin/site', title: 'Edit site content', copy: 'Hero, about page, footer, contact and SEO defaults.' },
  { to: '/admin/portfolio', title: 'Manage portfolio', copy: 'Experience, skills, education, travel and song of the day.' },
  { to: '/admin/categories', title: 'Categories', copy: 'Add sections and sub-topics shown across the site.' },
  { to: '/admin/readers', title: 'Readers & subscribers', copy: 'Optional accounts, newsletter signups and saved stories.' },
  { to: '/admin/media', title: 'Media library', copy: 'Upload, reuse and organise images.' },
  { to: '/admin/settings', title: 'Account & security', copy: 'Profile, password, email and phone sign-in.' },
]

function statusTone(status) {
  if (status === 'published') return 'success'
  if (status === 'scheduled') return 'warning'
  return 'neutral'
}

export default function Dashboard() {
  const { profile, user } = useAuth()
  const [articles, setArticles] = useState([])
  const [audience, setAudience] = useState({ readers: 0, subscribers: 0, bookmarks: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useSEO({ title: 'Dashboard — Content Studio' })

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [artRes, profilesRes, subsRes, bookmarksRes] = await Promise.all([
        supabase
          .from('articles')
          .select('id, title, slug, category, subcategory, published, published_at, updated_at, created_at, view_count, image_url')
          .order('updated_at', { ascending: false, nullsFirst: false }),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).neq('role', 'admin'),
        supabase.from('newsletter_subscribers').select('id', { count: 'exact', head: true }),
        supabase.from('bookmarks').select('id', { count: 'exact', head: true }),
      ])
      if (cancelled) return
      if (artRes.error) setError(artRes.error.message)
      else setArticles(artRes.data || [])
      setAudience({
        readers: profilesRes.count || 0,
        subscribers: subsRes.count || 0,
        bookmarks: bookmarksRes.count || 0,
      })
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const counts = { total: articles.length, published: 0, draft: 0, scheduled: 0, views: 0 }
    for (const a of articles) {
      const status = articleStatus(a)
      if (status === 'published') counts.published += 1
      else if (status === 'scheduled') counts.scheduled += 1
      else counts.draft += 1
      counts.views += a.view_count || 0
    }
    return counts
  }, [articles])

  const recent = articles.slice(0, 5)
  const firstName = (profile?.full_name || '').split(' ')[0]

  return (
    <>
      <PageHeader
        kicker="Content Studio"
        title={firstName ? `Welcome back, ${firstName}` : 'Dashboard'}
        description="Everything on the website — articles, pages, portfolio and images — is managed from here."
        actions={
          <>
            <Link to="/admin/articles">
              <Button variant="outline">All articles</Button>
            </Link>
            <Link to="/admin/new">
              <Button>＋ New article</Button>
            </Link>
          </>
        }
      />

      {error && (
        <p className="mb-6 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <PageLoader label="Loading dashboard…" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total articles', value: stats.total },
              { label: 'Published', value: stats.published },
              { label: 'Drafts', value: stats.draft },
              { label: 'Scheduled', value: stats.scheduled },
              { label: 'Total views', value: stats.views.toLocaleString('en-IN') },
              { label: 'Readers', value: audience.readers },
              { label: 'Subscribers', value: audience.subscribers },
              { label: 'Saved stories', value: audience.bookmarks },
            ].map((s) => (
              <div key={s.label} className="rounded-md border border-ink/10 bg-white px-5 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/45">{s.label}</p>
                <p className="mt-2 font-display text-4xl leading-none">{s.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <Card
              title="Recent articles"
              className="lg:col-span-2"
              actions={
                <Link to="/admin/articles" className="text-xs font-semibold uppercase tracking-[0.16em] text-accent hover:underline">
                  View all →
                </Link>
              }
              padded={false}
            >
              {recent.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    title="No articles yet"
                    description="Start with your first story — the writing studio handles formatting, images, SEO and scheduling."
                    action={
                      <Link to="/admin/new">
                        <Button>Write first article</Button>
                      </Link>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-ink/10">
                  {recent.map((a) => {
                    const status = articleStatus(a)
                    return (
                      <li key={a.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-sm bg-sand">
                          {a.image_url ? (
                            <img src={a.image_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-xl text-ink/20">
                              Aa
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/admin/edit/${a.id}`}
                            className="block truncate font-display text-xl leading-tight hover:text-accent"
                          >
                            {a.title}
                          </Link>
                          <p className="mt-0.5 text-[11px] uppercase tracking-widest text-ink/45">
                            {a.category}
                            {a.subcategory ? ` · ${a.subcategory}` : ''}
                            {a.updated_at ? ` · ${formatDate(a.updated_at)}` : ''}
                          </p>
                        </div>
                        <Badge tone={statusTone(status)}>{status}</Badge>
                        <Link
                          to={`/admin/edit/${a.id}`}
                          className="text-xs font-semibold uppercase tracking-[0.16em] text-accent hover:underline"
                        >
                          Edit
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>

            <div className="space-y-6">
              <Card title="Signed in" description="Your admin account">
                <p className="text-sm font-medium">{profile?.full_name || 'Administrator'}</p>
                <p className="mt-0.5 text-sm text-ink/55">{profile?.email || user?.email || 'No email'}</p>
                {profile?.phone && <p className="mt-0.5 text-sm text-ink/55">{profile.phone}</p>}
                <div className="mt-3 flex items-center gap-2">
                  <Badge tone="accent">{profile?.role || 'admin'}</Badge>
                  <Link to="/admin/settings" className="text-xs text-accent hover:underline">
                    Account settings →
                  </Link>
                </div>
              </Card>

              <Card title="At a glance" description="What visitors see">
                <ul className="space-y-2 text-sm text-ink/65">
                  <li>• Published articles go live immediately.</li>
                  <li>• Future-dated articles stay scheduled.</li>
                  <li>• Featured articles appear in the hero slider.</li>
                  <li>• Portfolio & site text update instantly.</li>
                </ul>
              </Card>
            </div>
          </div>

          <h2 className="mt-10 mb-4 font-display text-3xl">Quick actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="group rounded-md border border-ink/10 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-[0_16px_40px_-28px_rgba(10,31,68,0.45)]"
              >
                <p className="font-display text-2xl leading-tight group-hover:text-accent">{q.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/55">{q.copy}</p>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
