import Icon from './Icons'

const CONNECTORS = [
  { key: 'reddit', label: 'Reddit discussion', shortLabel: 'Reddit' },
  { key: 'instagram', label: 'Instagram post', shortLabel: 'Instagram' },
  { key: 'twitter', label: 'X / Twitter thread', shortLabel: 'X / Twitter' },
  { key: 'youtube', label: 'YouTube video', shortLabel: 'YouTube' },
  { key: 'linkedin', label: 'LinkedIn post', shortLabel: 'LinkedIn' },
  { key: 'source', label: 'Original source', shortLabel: 'Source' },
]

function safeHttpUrl(value) {
  const trimmed = String(value || '').trim()
  if (!trimmed) return ''
  return /^https?:\/\//i.test(trimmed) ? trimmed : ''
}

export default function ArticleConnectors({ links, variant = 'editorial', className = '' }) {
  if (!links || typeof links !== 'object') return null

  const active = CONNECTORS.map((c) => ({ ...c, href: safeHttpUrl(links[c.key]) })).filter(
    (c) => Boolean(c.href)
  )

  if (active.length === 0) return null

  if (variant === 'newsprint') {
    return (
      <div className={`np-rule-light mt-8 pt-4 ${className}`}>
        <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.22em]">
          Elsewhere on this story
        </p>
        <div className="flex flex-wrap gap-2.5">
          {active.map((c) => (
            <a
              key={c.key}
              href={c.href}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 border border-[#141414]/45 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] transition-colors hover:bg-[#141414] hover:text-[#f1eee6]"
            >
              <span>{c.shortLabel}</span>
              <Icon name="arrowUpRight" size={12} strokeWidth={1.8} />
            </a>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={`border-t border-navy/15 pt-6 ${className}`}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-blue">
        Also featured &amp; connected on
      </p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        {active.map((c) => (
          <a
            key={c.key}
            href={c.href}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center gap-2 border border-navy/25 bg-paper px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
          >
            <Icon name="link" size={13} strokeWidth={1.6} />
            <span>{c.label}</span>
            <Icon name="arrowUpRight" size={13} strokeWidth={1.6} />
          </a>
        ))}
      </div>
    </div>
  )
}
