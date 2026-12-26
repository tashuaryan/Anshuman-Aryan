import { motion, useReducedMotion } from 'motion/react'

export default function PageTransition({ children }) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <div>{children}</div>

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
