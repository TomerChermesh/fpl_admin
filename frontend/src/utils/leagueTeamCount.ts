import type { Captain } from 'types/fpl/elements'

/** Denominator for league % columns — prefer API standings count, else sum of captain picks. */
export function resolveLeagueTeamCount(totalTeams: number, captains: Captain[]): number {
  if (totalTeams > 0) return totalTeams
  const fromCaptains = captains.reduce((sum, c) => sum + (c.count ?? 0), 0)
  return fromCaptains > 0 ? fromCaptains : 0
}

export function captainPct(count: number, totalTeams: number, captains: Captain[]): number {
  const n = resolveLeagueTeamCount(totalTeams, captains)
  return n > 0 ? (count / n) * 100 : 0
}

/** Starts-in-league effective ownership: XI weight (1 / 2 captain / 3 TC) ÷ league size. */
export function captainEoPct(captain: Captain, leagueSize: number): number {
  if (typeof captain.starts_league_effective_pct === 'number') return captain.starts_league_effective_pct
  if (leagueSize > 0 && typeof captain.starts_league_weight_sum === 'number') {
    return (captain.starts_league_weight_sum / leagueSize) * 100
  }
  return 0
}

export function captainGwPoints(captain: Captain): number {
  if (typeof captain.gw_points === 'number') return captain.gw_points
  return captain.player?.event_points ?? 0
}
