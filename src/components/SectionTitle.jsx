export default function SectionTitle({ kicker, title, align = 'center' }) {
  const alignClass = align === 'left' ? 'text-left' : 'text-center'
  const ruleClass = align === 'left' ? '' : 'mx-auto'
  return (
    <div className={`mb-12 ${alignClass}`}>
      {kicker && <p className="font-display text-lg italic text-accent">{kicker}</p>}
      <h2 className="mt-1 font-display text-4xl uppercase tracking-wide md:text-5xl">{title}</h2>
      <div className={`mt-4 h-px w-12 bg-ink/40 ${ruleClass}`} />
    </div>
  )
}
