export const getScoreColor = (v: number, max = 100): string => {
  const pct = (v / max) * 100
  if (pct >= 80) return '#f05a22'
  if (pct >= 60) return '#31afb4'
  if (pct >= 40) return '#e8a020'
  return '#8a8a8a'
}
