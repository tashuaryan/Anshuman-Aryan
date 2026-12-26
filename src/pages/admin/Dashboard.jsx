import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { useSEO } from '../../hooks/useSEO'
import { articleStatus, formatDate } from '../../lib/utils'
import { Card, Badge, Button, EmptyState } from '../../components/admin/AdminUI'
import Icon from '../../components/Icons'
import { PageLoader } from '../../components/Loading'

const quickActions = [
  {
    to: '/admin/new',
    icon: 'edit',
    title: 'Write an article',
    copy: 'Rich text, fonts, images, connectors & SEO.',
  },
  {
    to: '/admin/site',
    icon: 'layout',
    title: 'Site content',
    copy: 'Hero, about page, footer, contact & social links.',
  },
  {
    to: '/admin/portfolio',
    icon: 'briefcase',
    title: 'Portfolio & life',
    copy: 'Clips, travel dump, song of the week & CV.',
  },
  {
    to: '/admin/categories',
    icon: 'folder',
    title: 'Categories & sections',
    copy: 'Organise Weekly Newspaper tabs & sub-topics.',
  },
  {
    to: '/admin/readers',
    icon: 'users',
    title: 'Readers & newsletter',
    copy: 'Accounts, subscribers, saved stories & dispatches.',
  },
  {
    to: '/admin/media',
    icon: 'image',
    title: 'Media library',
    copy: 'Upload, search, copy URLs & manage images.',
  },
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

  const recent = articles.slice(0, 6)
  const firstName = (profile?.full_name || '').split(' ')[0]

  const statCards = [
    { label: 'Total articles', value: stats.total, to: '/admin/articles', icon: 'fileText' },
    { label: 'Published', value: stats.published, to: '/admin/articles?status=published', icon: 'check' },
    { label: 'Drafts', value: stats.draft, to: '/admin/articles?status=draft', icon: 'edit' },
    { label: 'Scheduled', value: stats.scheduled, to: '/admin/articles?status=scheduled', icon: 'clock' },
    { label: 'Total views', value: stats.views.toLocaleString('en-IN'), to: '/admin/articles', icon: 'eye' },
    { label: 'Readers', value: audience.readers, to: '/admin/readers', icon: 'users' },
    { label: 'Subscribers', value: audience.subscribers, to: '/admin/readers?tab=newsletter', icon: 'mail' },
    { label: 'Saved stories', value: audience.bookmarks, to: '/admin/readers?tab=bookmarks', icon: 'bookmark' },
  ]

  return (
    <>
      {/* Editorial Navy Welcome Banner */}
      <section className="admin-sidebar-ombre mb-8 overflow-hidden rounded-md p-6 text-paper shadow-[0_14px_40px_-24px_rgba(9,20,40,0.6)] sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-mist/75">
              Content Studio
            </p>
            <h1 className="mt-2 font-display text-4xl font-medium leading-tight text-paper sm:text-5xl">
              {firstName ? `Welcome back, ${firstName}` : 'Welcome to your studio'}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/75">
              Write stories, publish the weekly edition, link Reddit &amp; Instagram posts, and
              manage your travel dump and song of the week.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
              to="/admin/articles"
              className="inline-flex items-center gap-2 border border-paper/35 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-paper transition-colors hover:border-paper hover:bg-paper/10"
            >
              All articles
            </Link>
            <Link
              to="/admin/new"
              className="inline-flex items-center gap-2 border border-paper bg-paper px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy transition-colors hover:bg-transparent hover:text-paper"
            >
              <Icon name="edit" size={14} strokeWidth={1.6} /> Write article
            </Link>
          </div>
        </div>
      </section>

      {error && (
        <p className="mb-6 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <PageLoader label="Loading dashboard…" />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            {statCards.map((s) => (
              <Link
                key={s.label}
                to={s.to}
                className="group rounded-md border border-navy/10 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(14,30,61,0.03)] transition-all hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-[0_10px_28px_-18px_rgba(14,30,61,0.35)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-blue">
                    {s.label}
                  </p>
                  <Icon
                    name={s.icon}
                    size={15}
                    strokeWidth={1.5}
                    className="text-navy/35 transition-colors group-hover:text-navy"
                  />
                </div>
                <p className="mt-2.5 font-display text-3xl font-medium leading-none text-navy sm:text-4xl">
                  {s.value}
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <Card
              title="Recent articles"
              description="Jump straight back into editing or previewing."
              className="lg:col-span-2"
              actions={
                <Link
                  to="/admin/articles"
                  className="text-[11px] font-semibold uppercase tracking-[0.16em] text-navy hover:underline"
                >
                  View all →
                </Link>
              }
              padded={false}
            >
              {recent.length === 0 ? (
                <div className="p-6">
                  <EmptyState
                    title="No articles yet"
                    description="Start with your first story — the writing studio handles formatting, images, connectors, SEO and scheduling."
                    action={
                      <Link to="/admin/new">
                        <Button>Write first article</Button>
                      </Link>
                    }
                  />
                </div>
              ) : (
                <ul className="divide-y divide-navy/10">
                  {recent.map((a) => {
                    const status = articleStatus(a)
                    return (
                      <li
                        key={a.id}
                        className="flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-mist/30 sm:px-6"
                      >
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-sm border border-navy/10 bg-mist/60">
                          {a.image_url ? (
                            <img src={a.image_url} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-xl text-navy/25">
                              Aa
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/admin/edit/${a.id}`}
                            className="block truncate font-display text-xl font-medium leading-tight text-navy hover:text-royal hover:underline"
                          >
                            {a.title}
                          </Link>
                          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-blue">
                            {a.category}
                            {a.subcategory ? ` · ${a.subcategory}` : ''}
                            {a.updated_at ? ` · ${formatDate(a.updated_at)}` : ''}
                          </p>
                        </div>
                        <Badge tone={statusTone(status)}>{status}</Badge>
                        <div className="flex items-center gap-2">
                          <a
                            href={`/article/${a.slug}${status === 'published' ? '' : '?preview=1'}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-semibold uppercase tracking-[0.16em] text-charcoal/55 hover:text-navy"
                          >
                            {status === 'published' ? 'View' : 'Preview'}
                          </a>
                          <Link
                            to={`/admin/edit/${a.id}`}
                            className="border border-navy/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
                          >
                            Edit
                          </Link>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>

            <div className="space-y-6">
              <Card title="Signed in" description="Active admin session">
                <p className="text-sm font-semibold text-navy">
                  {profile?.full_name || 'Administrator'}
                </p>
                <p className="mt-0.5 text-sm text-charcoal/60">
                  {profile?.email || user?.email || 'No email'}
                </p>
                {profile?.phone && <p className="mt-0.5 text-sm text-charcoal/60">{profile.phone}</p>}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-navy/10 pt-3">
                  <Badge tone="accent">{profile?.role || 'admin'}</Badge>
                  <Link
                    to="/admin/settings"
                    className="text-[11px] font-semibold uppercase tracking-[0.14em] text-navy hover:underline"
                  >
                    Account settings →
                  </Link>
                </div>
              </Card>

              <Card title="Publishing notes" description="How live updates behave">
                <ul className="space-y-2.5 text-sm text-charcoal/70">
                  <li className="flex items-start gap-2.5">
                    <Icon name="check" size={14} className="mt-1 shrink-0 text-emerald-600" />
                    <span>Published stories appear immediately in the Weekly Edition.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Icon name="clock" size={14} className="mt-1 shrink-0 text-amber-600" />
                    <span>Future publish dates stay scheduled until that time.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Icon name="link" size={14} className="mt-1 shrink-0 text-navy/60" />
                    <span>Reddit, Instagram &amp; source links attach inside each article editor.</span>
                  </li>
                </ul>
              </Card>
            </div>
          </div>

          <h2 className="mt-10 mb-4 font-display text-3xl font-medium text-navy">Quick actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {quickActions.map((q) => (
              <Link
                key={q.to}
                to={q.to}
                className="group flex items-start gap-4 rounded-md border border-navy/10 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-[0_14px_34px_-22px_rgba(14,30,61,0.45)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-navy/15 bg-mist/50 text-navy transition-colors group-hover:border-navy group-hover:bg-navy group-hover:text-paper">
                  <Icon name={q.icon} size={18} strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <p className="font-display text-xl font-medium leading-tight text-navy">
                    {q.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-charcoal/60">{q.copy}</p>
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  )
}
