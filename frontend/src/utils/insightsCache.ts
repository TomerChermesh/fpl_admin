import type { GwPickRow, LeagueAllResult, LeagueSummaryResult } from 'api/league'

const CACHE_KEY_PREFIX = 'fpl_insights'

export interface CachedInsights extends LeagueAllResult {
  timestamp: number
  /** User squad picks for this GW (element + FPL multiplier: 1 bench, 2 captain, 3 triple captain) */
  userGwPicks?: GwPickRow[]
  /** @deprecated use userGwPicks */
  userPickElementIds?: number[]
  viewer_in_league?: boolean
}

export function buildCacheKey(
  userId: number,
  leagueId: number,
  gw: number,
  excludedPlayerIds: number[],
  excludedTeamIds: number[],
): string {
  const players = [...excludedPlayerIds].sort((a, b) => a - b).join(',')
  const teams = [...excludedTeamIds].sort((a, b) => a - b).join(',')
  return `${CACHE_KEY_PREFIX}_${userId}_${leagueId}_${gw}_${players}_${teams}`
}

export function getCachedInsights(key: string): CachedInsights | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as CachedInsights
  } catch {
    return null
  }
}

export function setCachedInsights(
  key: string,
  data: LeagueAllResult & { userGwPicks?: GwPickRow[]; userPickElementIds?: number[] },
): void {
  try {
    const entry: CachedInsights = { ...data, timestamp: Date.now() }
    localStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // storage quota exceeded or unavailable — fail silently
  }
}

export interface CachedSummary extends LeagueSummaryResult {
  timestamp: number
}

export function buildSummaryCacheKey(...args: Parameters<typeof buildCacheKey>): string {
  return `${buildCacheKey(...args)}_summary_v5`
}

/** GW scores keep moving while matches are played, so summaries go stale quickly */
const SUMMARY_CACHE_TTL_MS = 10 * 60 * 1000

export function getCachedSummary(key: string): CachedSummary | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const cached = JSON.parse(raw) as CachedSummary
    if (Date.now() - cached.timestamp > SUMMARY_CACHE_TTL_MS) {
      localStorage.removeItem(key)
      return null
    }
    return cached
  } catch {
    return null
  }
}

export function setCachedSummary(key: string, data: LeagueSummaryResult): void {
  try {
    const entry: CachedSummary = { ...data, timestamp: Date.now() }
    localStorage.setItem(key, JSON.stringify(entry))
  } catch {
    // storage quota exceeded or unavailable — fail silently
  }
}

export function clearUserInsightsCache(userId: number): void {
  const prefix = `${CACHE_KEY_PREFIX}_${userId}_`
  const keysToRemove: string[] = []
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i)
    if (key && key.startsWith(prefix)) {
      keysToRemove.push(key)
    }
  }
  keysToRemove.forEach(k => localStorage.removeItem(k))
}
