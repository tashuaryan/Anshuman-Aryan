import { useEffect, useState } from 'react'

// A clock value that refreshes periodically, so date comparisons stay fresh
// without calling impure functions during render.
export function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])

  return now
}
