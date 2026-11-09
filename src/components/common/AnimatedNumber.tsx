import { useState, useEffect, useRef, memo } from 'react'

interface AnimatedNumberProps {
  value: number
  duration?: number
  decimals?: number
  unit?: string
}

function AnimatedNumberComponent({
  value,
  duration = 380,
  decimals = 0,
  unit = '',
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value)
  const prevValue = useRef(value)
  const frameRef = useRef<number>(0)

  useEffect(() => {
    const start = prevValue.current
    const end = value
    prevValue.current = value
    if (start === end) return

    const startTime = performance.now()

    const tick = (now: number) => {
      const elapsed = now - startTime
      const progress = Math.min(1, elapsed / duration)
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      const current = start + (end - start) * eased
      setDisplay(decimals > 0 ? +current.toFixed(decimals) : Math.round(current))
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick)
      }
    }

    frameRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameRef.current)
  }, [value, duration, decimals])

  return (
    <>
      {decimals > 0 ? display.toFixed(decimals) : display}
      {unit}
    </>
  )
}

export const AnimatedNumber = memo(AnimatedNumberComponent)

