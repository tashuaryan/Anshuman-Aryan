export const inputClass =
  'mt-1.5 w-full rounded-sm border border-navy/15 bg-white px-3.5 py-2.5 text-sm text-charcoal outline-none transition-all placeholder:text-navy/35 focus:border-navy focus:ring-2 focus:ring-navy/10'

export const labelClass =
  'block text-[10px] font-semibold uppercase tracking-[0.2em] text-navy/60'

export function Card({ title, description, actions, children, className = '', padded = true }) {
  return (
    <section
      className={`rounded-md border border-navy/10 bg-white shadow-[0_1px_3px_rgba(14,30,61,0.04)] ${className}`}
    >
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-navy/10 px-5 py-4 sm:px-6">
          <div>
            {title && (
              <h2 className="font-display text-2xl font-medium leading-tight text-navy">{title}</h2>
            )}
            {description && <p className="mt-1 text-sm text-charcoal/60">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={padded ? 'p-5 sm:p-6' : ''}>{children}</div>
    </section>
  )
}

export function PageHeader({ kicker, title, description, actions }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-navy/10 pb-6">
      <div>
        {kicker && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-blue">
            {kicker}
          </p>
        )}
        <h1 className="mt-1.5 font-display text-4xl font-medium leading-tight text-navy md:text-5xl">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-charcoal/65">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  )
}

const variantClasses = {
  primary:
    'border border-navy bg-navy text-paper shadow-[0_1px_2px_rgba(14,30,61,0.12)] hover:bg-royal hover:border-royal',
  accent: 'border border-navy bg-royal text-paper hover:bg-navy',
  outline:
    'border border-navy/20 bg-white text-navy hover:border-navy hover:bg-mist/50',
  ghost: 'text-navy/70 hover:bg-mist/70 hover:text-navy',
  danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50 hover:border-red-300',
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  const sizeClass =
    size === 'sm' ? 'px-3 py-1.5 text-[10px]' : 'px-4 py-2.5 text-[11px]'
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-semibold uppercase tracking-[0.16em] transition-all disabled:cursor-not-allowed disabled:opacity-50 ${sizeClass} ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}

const toneClasses = {
  neutral: 'bg-mist/80 text-navy/70 border-navy/10',
  accent: 'bg-navy/10 text-navy border-navy/15',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  warning: 'bg-amber-50 text-amber-800 border-amber-200/80',
  danger: 'bg-red-50 text-red-700 border-red-200/80',
}

const dotClasses = {
  neutral: 'bg-navy/40',
  accent: 'bg-navy',
  success: 'bg-emerald-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
}

export function Badge({ tone = 'neutral', dot = true, children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${toneClasses[tone] || toneClasses.neutral}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotClasses[tone] || dotClasses.neutral}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className={labelClass}>{label}</span>}
      {children}
      {hint && <span className="mt-1.5 block text-xs text-charcoal/50">{hint}</span>}
    </label>
  )
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-navy' : 'bg-navy/20'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
      <span>
        <span className="block text-sm font-medium text-navy">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-charcoal/55">{description}</span>}
      </span>
    </label>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-navy/20 bg-paper/40 px-6 py-14 text-center">
      <p className="font-display text-2xl text-navy">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm text-charcoal/60">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
