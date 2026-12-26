import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { formatDate } from '../lib/utils'

const variants = {
  enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
}

export default function Slider({ slides }) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const reduceMotion = useReducedMotion()

  const count = slides.length
  const safeIndex = count === 0 ? 0 : Math.min(index, count - 1)

  const go = useCallback(
    (step) => {
      setDirection(step)
      setIndex((safeIndex + step + count) % count)
    },
    [count, safeIndex]
  )

  useEffect(() => {
    if (paused || count < 2 || reduceMotion) return
    const timer = setInterval(() => go(1), 6000)
    return () => clearInterval(timer)
  }, [paused, count, reduceMotion, go])

  if (count === 0) return null

  const slide = slides[safeIndex]
  const date = formatDate(slide.published_at)

  return (
    <div
      className="relative h-[440px] overflow-hidden bg-ink md:h-[540px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured stories"
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={slide.id}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduceMotion ? 0 : 0.55, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <Link to={'/article/' + slide.slug} className="group block h-full w-full">
            {slide.image_url ? (
              <img
                src={slide.image_url}
                alt={slide.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink to-accent/60" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/55 to-ink/10" />

            <div className="absolute bottom-0 left-0 max-w-3xl p-8 pb-14 text-paper md:p-14 md:pb-16">
              <div className="flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.25em] text-paper/70">
                <span className="text-accent">{slide.subcategory || slide.category}</span>
                {date && <span>·</span>}
                {date && <span>{date}</span>}
              </div>
              <h2 className="mt-3 font-display text-4xl leading-tight md:text-6xl">{slide.title}</h2>
              {slide.summary && (
                <p className="mt-4 line-clamp-2 max-w-xl text-paper/80">{slide.summary}</p>
              )}
              <p className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-paper">
                Read article
                <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
              </p>
            </div>
          </Link>
        </motion.div>
      </AnimatePresence>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2 bg-ink/40 px-4 py-3 text-2xl text-paper backdrop-blur transition-colors hover:bg-accent"
            aria-label="Previous slide"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            className="absolute right-4 top-1/2 z-10 -translate-y-1/2 bg-ink/40 px-4 py-3 text-2xl text-paper backdrop-blur transition-colors hover:bg-accent"
            aria-label="Next slide"
          >
            ›
          </button>

          <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setDirection(i > safeIndex ? 1 : -1)
                  setIndex(i)
                }}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === safeIndex}
                className="flex h-6 items-center px-1"
              >
                <span
                  className={
                    'block h-1.5 transition-all ' +
                    (i === safeIndex ? 'w-8 bg-paper' : 'w-2 bg-paper/50 hover:bg-paper')
                  }
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
