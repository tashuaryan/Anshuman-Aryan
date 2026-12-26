export default function SectionTitle({ kicker, title, align = 'center' }) {
  const centered = align === 'center'
  return (
    <div className={`mb-12 ${centered ? 'text-center' : 'text-left'}`}>
      {kicker && (
        <p className={`eyebrow text-slate-blue ${centered ? '' : ''}`}>{kicker}</p>
      )}
      <h2 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-navy md:text-5xl">
        {title}
      </h2>
      <div className={`mt-5 h-px w-12 bg-royal/60 ${centered ? 'mx-auto' : ''}`} />
    </div>
  )
}
