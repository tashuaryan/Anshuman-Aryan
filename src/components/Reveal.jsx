import { motion, useReducedMotion } from 'motion/react'

export default function Reveal({ children, delay = 0 }) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) return <div>{children}</div>

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay }}
    >
      {children}
    </motion.div>
  )
}
