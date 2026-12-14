import type { GwTransferVerdict } from 'api/league'
import { CHIP_LABEL } from 'types/fpl/chips'

/** The move itself for a single transfer ("Calvert-Lewin (9) → N.Jackson (2)"), the count for several, the chip for a Wildcard / Free Hit. */
export const verdictSubtitle = (verdict: GwTransferVerdict, best: boolean): string => {
  if (verdict.chip) return CHIP_LABEL[verdict.chip]
  const { moves } = verdict
  if (!moves.length) return best ? 'Best transfers this GW' : 'Worst transfers this GW'
  const parts = [moves.length === 1 ? `${moves[0].out} (${moves[0].out_points}) → ${moves[0].in} (${moves[0].in_points})` : `${moves.length} moves`]
  if (verdict.hit) parts.push(`−${verdict.hit} hit`)
  return parts.join(' · ')
}

export const signedPoints = (points: number) => (points > 0 ? `+${points}` : String(points))
