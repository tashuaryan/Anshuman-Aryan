export const inputClass =
  'mt-1.5 w-full rounded-sm border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-accent'

export const labelClass = 'block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink/55'

export function Card({ title, description, actions, children, className = '', padded = true }) {
  return (
    <section className={`rounded-md border border-ink/10 bg-white shadow-[0_1px_2px_rgba(10,31,68,0.04)] ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/10 px-5 py-4">
          <div>
            {title && <h2 className="font-display text-2xl leading-tight">{title}</h2>}
            {description && <p className="mt-1 text-sm text-ink/55">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={padded ? 'p-5' : ''}>{children}</div>
    </section>
  )
}

export function PageHeader({ kicker, title, description, actions }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {kicker && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">{kicker}</p>
        )}
        <h1 className="mt-1 font-display text-4xl leading-tight md:text-5xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-ink/60">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

const variantClasses = {
  primary: 'bg-ink text-paper hover:bg-accent',
  accent: 'bg-accent text-paper hover:bg-ink',
  outline: 'border border-ink/20 bg-white text-ink hover:border-accent hover:text-accent',
  ghost: 'text-ink/70 hover:bg-sand hover:text-ink',
  danger: 'border border-red-200 bg-white text-red-700 hover:bg-red-50',
}

export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...props }) {
  const sizeClass = size === 'sm' ? 'px-3 py-1.5 text-[11px]' : 'px-4 py-2.5 text-xs'
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-sm font-semibold uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${sizeClass} ${variantClasses[variant]} ${className}`}
      {...props}
    />
  )
}

const toneClasses = {
  neutral: 'bg-sand text-ink/65',
  accent: 'bg-accent/10 text-accent',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
}

export function Badge({ tone = 'neutral', children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] ${toneClasses[tone] || toneClasses.neutral}`}
    >
      {children}
    </span>
  )
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className={labelClass}>{label}</span>}
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink/45">{hint}</span>}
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
          checked ? 'bg-accent' : 'bg-ink/20'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink/50">{description}</span>}
      </span>
    </label>
  )
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-ink/20 px-6 py-14 text-center">
      <p className="font-display text-2xl">{title}</p>
      {description && <p className="mt-2 max-w-md text-sm text-ink/55">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
