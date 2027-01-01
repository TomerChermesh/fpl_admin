import type { Captain } from 'types/fpl/elements'
import { formatDecimal } from 'utils/numbers'
import { captainPct } from 'utils/leagueTeamCount'

export interface CaptainDetailContext {
  captains: Captain[]
  totalTeams: number
  multTotal: number
  userPickMultipliers: Record<number, number>
  viewerInLeague: boolean
}

/** Total captain multipliers in the league: backend value, else from the rows */
export const captainMultiplierTotalOf = (captains: Captain[], fromBackend = 0): number => {
  if (fromBackend > 0) return fromBackend
  const fromRows = captains.reduce((a, c) => a + (c.multiplier_sum ?? 0), 0)
  if (fromRows > 0) return fromRows
  return captains.reduce((a, c) => a + c.count, 0) * 2
}

/** The numbers shown when a captain row is opened (same maths as the desktop table) */
export const captainDetails = (c: Captain, ctx: CaptainDetailContext, gwLabel: string) => {
  const { captains, totalTeams, multTotal, userPickMultipliers, viewerInLeague } = ctx
  const id = c.player.id
  const leaguePctNum = captainPct(c.count, totalTeams, captains)
  const leaguePct = formatDecimal(leaguePctNum)
  const startsCount = typeof c.starts_league_count === 'number' ? c.starts_league_count : null
  const startsPctBackend =
    typeof c.starts_league_pct === 'number' ? c.starts_league_pct : null
  const startsPctNum =
    startsPctBackend !== null
      ? startsPctBackend
      : startsCount !== null && totalTeams > 0
        ? (startsCount / totalTeams) * 100
        : 0
  const startsPct = formatDecimal(startsPctNum)
  const startsLeagueValue =
    startsCount !== null && totalTeams > 0
      ? `${startsPct}% (${startsCount}/${totalTeams})`
      : startsPctBackend !== null
        ? `${startsPct}%`
        : '—'
  const multSum = c.multiplier_sum ?? c.count * 2
  const startsWeightSum = c.starts_league_weight_sum
  const useStartsEffective = totalTeams > 0 && typeof startsWeightSum === 'number'
  const startsEffectiveBackend =
    typeof c.starts_league_effective_pct === 'number' ? c.starts_league_effective_pct : null
  const startsEffectiveNum =
    startsEffectiveBackend !== null
      ? startsEffectiveBackend
      : useStartsEffective
        ? (startsWeightSum / totalTeams) * 100
        : multTotal > 0
          ? (multSum / multTotal) * 100
          : 0
  const startsEffectivePct = formatDecimal(startsEffectiveNum)
  const myMult = id > 0 ? userPickMultipliers[id] ?? 0 : 0
  const userStakePct = myMult > 0 ? 100 * myMult : 0
  const peerBackend =
    typeof c.importance_peer_effective_pct === 'number' ? c.importance_peer_effective_pct : null
  let peerLeagueAvg = peerBackend !== null ? peerBackend : startsEffectiveNum
  if (peerBackend === null && useStartsEffective) {
    const sw = startsWeightSum as number
    if (viewerInLeague && totalTeams > 1) {
      if (myMult > 0) {
        peerLeagueAvg = (Math.max(0, sw - myMult) / (totalTeams - 1)) * 100
      } else {
        peerLeagueAvg = (sw / totalTeams) * 100
      }
    } else if (viewerInLeague && totalTeams === 1) {
      peerLeagueAvg = 0
    } else {
      peerLeagueAvg = (sw / totalTeams) * 100
    }
  }
  const importance =
    typeof c.importance_pct === 'number'
      ? formatDecimal(c.importance_pct)
      : formatDecimal(userStakePct - peerLeagueAvg)
  const price = formatDecimal((c.player?.now_cost ?? 0) / 10)
  const tsbGlobal = parseFloat(c.player.selected_by_percent ?? '0')
  const gwPts = c.player.event_points ?? 0

  return {
    leaguePct,
    rows: [
      { label: 'Triple captains', value: String(c.triple) },
      { label: 'Current Price', value: `£${price}m` },
      { label: 'Starts in league', value: startsLeagueValue },
      { label: `GW ${gwLabel} pts`, value: String(gwPts) },
      { label: 'Total selected by', value: `${tsbGlobal.toFixed(1)}%` },
      { label: 'Starts in league effective', value: `${startsEffectivePct}%` },
      { label: 'Importance for you', value: `${importance}%` },
    ],
  }
}
