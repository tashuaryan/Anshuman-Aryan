import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { formatDate } from '../lib/utils'

const spring = { type: 'spring', stiffness: 260, damping: 22 }

export default function ArticleCard({ article, showSummary = true }) {
  const date = formatDate(article.published_at)
  const label = article.subcategory || article.category

  return (
    <Link to={'/article/' + article.slug} className="group block h-full">
      <motion.article
        whileHover={{ y: -4 }}
        transition={spring}
        className="flex h-full flex-col bg-paper transition-shadow duration-300 group-hover:shadow-[0_18px_50px_-24px_rgba(10,31,68,0.35)]"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-sand">
          {article.image_url ? (
            <img
              src={article.image_url}
              alt={article.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-4xl text-ink/20">
              Aa
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest text-accent">
            <span>{label}</span>
            {date && <span className="text-ink/40">·</span>}
            {date && <span className="text-ink/50">{date}</span>}
          </div>
          <h3 className="mt-2 font-display text-2xl leading-tight transition-colors group-hover:text-accent">
            {article.title}
          </h3>
          {showSummary && article.summary && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink/65">{article.summary}</p>
          )}
          <div className="mt-auto flex items-center justify-between border-t border-ink/10 pt-4 text-[11px] uppercase tracking-widest text-ink/50">
            <span>Read story →</span>
            {article.reading_minutes ? <span>{article.reading_minutes} min read</span> : null}
          </div>
        </div>
      </motion.article>
    </Link>
  )
}
