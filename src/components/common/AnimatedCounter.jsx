import { useEffect, useRef, useState } from 'react'

export default function AnimatedCounter({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 700,
}) {
  const target = Number(value) || 0
  const [display, setDisplay] = useState(target)
  const prevRef = useRef(0)

  useEffect(() => {
    const startVal = prevRef.current
    const startTime = performance.now()
    let rafId

    const step = (now) => {
      const elapsed = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = startVal + (target - startVal) * eased
      setDisplay(current)
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        prevRef.current = target
      }
    }

    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [target, duration])

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-IN')

  return (
    <span className="font-mono-num">
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}
