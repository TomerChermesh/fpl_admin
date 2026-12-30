import * as React from 'react'

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Counts from 0 up to `target` once, with an ease-out curve.
 * Jumps straight to the value when the person asks for reduced motion.
 */
export const useCountUp = (target: number, enabled = true, durationMs = 900): number => {
  const [value, setValue] = React.useState(enabled && !prefersReducedMotion() ? 0 : target)

  React.useEffect(() => {
    if (!enabled || prefersReducedMotion()) {
      setValue(target)
      return
    }
    let frame = 0
    // Start from the first frame's own timestamp: it can be earlier than performance.now()
    let start: number | null = null
    const tick = (now: number) => {
      if (start === null) start = now
      const t = Math.min(1, Math.max(0, (now - start) / durationMs))
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(target * eased)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, enabled, durationMs])

  return value
}

/** Starts at 0 and switches to `target` right after mount, so CSS transitions (bars) animate. */
export const useGrowFromZero = (target: number, enabled = true): number => {
  const [value, setValue] = React.useState(enabled && !prefersReducedMotion() ? 0 : target)
  React.useEffect(() => {
    if (!enabled || prefersReducedMotion()) {
      setValue(target)
      return
    }
    const id = requestAnimationFrame(() => setValue(target))
    return () => cancelAnimationFrame(id)
  }, [target, enabled])
  return value
}
