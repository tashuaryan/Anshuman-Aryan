import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { formatDate } from '../lib/utils'
import Icon from './Icons'

const spring = { type: 'spring', stiffness: 260, damping: 22 }
const FALLBACKS = ['/images/work-manuscript.jpg', '/images/work-sports.jpg', '/images/work-screen.jpg']

export default function ArticleCard({ article, showSummary = true, index = 0 }) {
  const date = formatDate(article.published_at)
  const label = article.subcategory || article.category

  return (
    <Link to={'/article/' + article.slug} className="group block h-full">
      <motion.article
        whileHover={{ y: -4 }}
        transition={spring}
        className="flex h-full flex-col border border-navy/15 bg-paper transition-colors duration-300 group-hover:border-royal/50"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-mist">
          <img
            src={article.image_url || FALLBACKS[index % FALLBACKS.length]}
            alt={article.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-blue">
            <span>{label}</span>
            {date && <span className="text-navy/35">·</span>}
            {date && <span className="text-navy/50">{date}</span>}
          </div>
          <h3 className="mt-3 font-display text-2xl leading-[1.15] text-navy transition-colors group-hover:text-royal">
            {article.title}
          </h3>
          {showSummary && article.summary && (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-charcoal/70">
              {article.summary}
            </p>
          )}
          <div className="mt-auto flex items-center justify-between border-t border-navy/10 pt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-navy/60">
            <span className="inline-flex items-center gap-2 transition-colors group-hover:text-royal">
              Read story <Icon name="arrowRight" size={14} />
            </span>
            {article.reading_minutes ? <span>{article.reading_minutes} min read</span> : null}
          </div>
        </div>
      </motion.article>
    </Link>
  )
}
