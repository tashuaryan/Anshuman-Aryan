import { Link } from 'react-router-dom'
import Icon from '../Icons'

export function Eyebrow({ children, className = '' }) {
  return <p className={`eyebrow text-slate-blue ${className}`}>{children}</p>
}

export function SectionHead({ eyebrow, title, align = 'left', light = false, className = '' }) {
  const centered = align === 'center'
  return (
    <div className={`${centered ? 'text-center' : 'text-left'} ${className}`}>
      {eyebrow && (
        <Eyebrow className={light ? 'text-mist/80' : ''}>{eyebrow}</Eyebrow>
      )}
      <h2
        className={`mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem] ${
          light ? 'text-paper' : 'text-navy'
        }`}
      >
        {title}
      </h2>
      <div
        className={`mt-6 h-px w-14 bg-royal/60 ${centered ? 'mx-auto' : ''}`}
        aria-hidden="true"
      />
    </div>
  )
}

export function ArrowButton({ to, href, children, variant = 'solid', className = '', onClick, type }) {
  const cls = `editorial-btn ${variant === 'outline' ? 'editorial-btn-outline' : ''} ${className}`
  const inner = (
    <>
      <span>{children}</span>
      <Icon name="arrowRight" size={16} className="arrow" />
    </>
  )

  if (onClick || type) {
    return (
      <button type={type || 'button'} onClick={onClick} className={cls}>
        {inner}
      </button>
    )
  }
  if (href) {
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    )
  }
  return (
    <Link to={to || '/'} className={cls}>
      {inner}
    </Link>
  )
}

export function TextLink({ to, href, children, className = '' }) {
  const cls = `group inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:text-royal ${className}`
  const inner = (
    <>
      <span className="border-b border-navy/30 pb-0.5 transition-colors group-hover:border-royal">
        {children}
      </span>
      <Icon name="arrowRight" size={15} className="arrow" />
    </>
  )
  return to ? <Link to={to} className={cls}>{inner}</Link> : <a href={href} className={cls}>{inner}</a>
}

export function Monogram({ name = 'Anshuman Aryan', className = '' }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')
  return (
    <div
      className={`flex items-center justify-center rounded-full border border-navy/25 font-display text-3xl tracking-wide text-navy ${className}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  )
}
