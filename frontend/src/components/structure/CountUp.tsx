import * as React from 'react'
import { useCountUp } from 'utils/useCountUp'
import { formatDecimal } from 'utils/numbers'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'

interface Props {
  value: number
  /** Show one decimal (averages); whole numbers otherwise */
  decimal?: boolean
  delayMs?: number
  durationMs?: number
  /** Group thousands: 853,120 */
  thousands?: boolean
}

/** A number that runs up from 0 when it appears (instant with reduced motion). */
const CountUp: React.FC<Props> = ({ value, decimal = false, delayMs = 0, durationMs = 900, thousands = false }) => {
  const [started, setStarted] = React.useState(delayMs === 0)
  React.useEffect(() => {
    if (delayMs === 0) return
    const id = window.setTimeout(() => setStarted(true), delayMs)
    return () => window.clearTimeout(id)
  }, [delayMs])
  const still = useBroadcastStatic()
  const running = useCountUp(started ? value : 0, true, durationMs)
  // The export image draws the final number
  const shown = still ? value : running
  const sign = value < 0 ? '-' : ''
  const abs = Math.abs(shown)
  return <>{sign}{decimal ? formatDecimal(abs) : thousands ? Math.round(abs).toLocaleString('en-US') : Math.round(abs)}</>
}

export default CountUp
