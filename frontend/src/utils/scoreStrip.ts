export interface StripDot {
  score: number
  /** 0 = worst score, 1 = best score */
  t: number
  /** Stack level among teams on the same score */
  level: number
}

/** Dot-plot layout for the GW scores strip: one dot per team, equal scores stacked. */
export const scoreStrip = (scores: number[], worst: number, best: number) => {
  const span = best - worst || 1
  const pos = (value: number) => Math.min(1, Math.max(0, (value - worst) / span))
  const counts = new Map<number, number>()
  scores.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1))
  const dots: StripDot[] = Array.from(counts).flatMap(([score, count]) =>
    Array.from({ length: count }, (_, level) => ({ score, t: pos(score), level })),
  )
  const maxStack = Math.max(1, ...Array.from(counts.values()))
  return { dots, maxStack, pos }
}

export const scoreHue = (t: number) => `hsl(${Math.round(t * 120)}, 60%, 45%)`

/** Keeps a centred label inside the strip near either edge. */
export const labelShift = (t: number) => (t < 0.12 ? '0%' : t > 0.88 ? '-100%' : '-50%')
