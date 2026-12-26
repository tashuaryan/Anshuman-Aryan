export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 py-24">
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-ink/15 border-t-accent"
        aria-hidden="true"
      />
      <p className="text-sm text-ink/60">{label}</p>
    </div>
  )
}

export function InlineLoader({ label = 'Loading…' }) {
  return <p className="text-sm text-ink/55">{label}</p>
}

export function ErrorNote({ children }) {
  if (!children) return null
  return (
    <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </div>
  )
}
