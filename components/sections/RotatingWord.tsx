'use client'

import { useEffect, useState } from 'react'

/**
 * Cycles through words in place (the hero's "Echoey ___?"). The first word is what the server
 * renders, so search engines and no-JS visitors read a complete sentence. Stays on the first word
 * for visitors who prefer reduced motion, and pauses while the tab is hidden.
 */
export default function RotatingWord({ words, interval = 2600 }: { words: readonly string[]; interval?: number }) {
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (words.length < 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      if (document.hidden) return
      setTick((current) => current + 1)
    }, interval)
    return () => window.clearInterval(timer)
  }, [words.length, interval])

  // No entrance animation on first paint, so the headline is readable immediately.
  return (
    <span key={tick} className={tick > 0 ? 'hero-word-in inline-block' : 'inline-block'}>
      {words[tick % words.length]}
    </span>
  )
}
