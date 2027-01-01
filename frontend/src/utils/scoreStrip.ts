/** Keeps a centred label inside the strip near either edge. */
export const labelShift = (t: number) => (t < 0.12 ? '0%' : t > 0.88 ? '-100%' : '-50%')

export interface ScoreBucket {
  /** Lowest score in the bucket, e.g. 60 for 60–69 */
  from: number
  count: number
}

/** Teams per 10-point band, from the lowest band to the highest, empty bands included. */
export const scoreBuckets = (scores: number[], size = 10): ScoreBucket[] => {
  if (!scores.length) return []
  const lo = Math.floor(Math.min(...scores) / size) * size
  const hi = Math.floor(Math.max(...scores) / size) * size
  const buckets: ScoreBucket[] = []
  for (let from = lo; from <= hi; from += size) buckets.push({ from, count: 0 })
  scores.forEach((s) => {
    buckets[Math.floor((Math.floor(s / size) * size - lo) / size)].count += 1
  })
  return buckets
}
